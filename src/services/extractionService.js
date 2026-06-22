// ─────────────────────────────────────────────────────────────────────────────
// extractionService — turn any dropped file into plain text, fully in-browser.
//   • PDF            → pdfjs-dist (text layer); OCR fallback for scanned PDFs
//   • images/scans   → tesseract.js OCR (French)
//   • Word .docx     → mammoth
//   • Excel .xlsx/.xls/.ods → xlsx (SheetJS)
//   • csv/txt/rtf/html → read directly
// Heavy libraries are dynamically imported so they only load when actually used.
// No file ever leaves the device (OCR/PDF engines run locally; tesseract fetches
// its WASM/lang assets once and caches them in the browser).
// ─────────────────────────────────────────────────────────────────────────────

// RNE extracts are bilingual: recognise BOTH scripts so Arabic is read as Arabic
// (not mangled into fake Latin), then strip Arabic and keep only the French text.
const OCR_LANG = 'fra+ara'

// Unicode ranges for Arabic script + bidi control marks (built via escapes so the
// source stays pure-ASCII): Arabic, Supplement, Extended-A, Presentation Forms A/B.
const ARABIC_RE = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]', 'g')
const BIDI_RE = new RegExp('[\\u200E\\u200F\\u202A-\\u202E\\u2066-\\u2069]', 'g')

// Keep only the French/Latin content: remove Arabic + bidi marks, drop lines that
// have no Latin letters, collapse whitespace. Latin digits & matricules are kept.
export function frenchOnly(raw) {
  const stripped = (raw || '').replace(ARABIC_RE, ' ').replace(BIDI_RE, '')
  const lines = stripped
    .split(/\r?\n/)
    .map((l) => l.replace(/[ \t]{2,}/g, ' ').replace(/\s+([,;.:])/g, '$1').trim())
    .filter((l) => {
      if (!l) return false
      const latin = (l.match(/[A-Za-zÀ-ÿ]/g) || []).length
      const digits = (l.match(/\d/g) || []).length
      // keep lines with real French words, or numeric lines (matricule, dates…)
      return latin >= 2 || (digits >= 3 && latin >= 1)
    })
  return lines.join('\n')
}

function ext(file) {
  const m = /\.([a-z0-9]+)$/i.exec(file.name || '')
  return m ? m[1].toLowerCase() : ''
}

export function describeKind(file) {
  const e = ext(file)
  const t = (file.type || '').toLowerCase()
  if (t.startsWith('image/') || ['png', 'jpg', 'jpeg', 'jfif', 'webp', 'bmp', 'tif', 'tiff', 'gif'].includes(e)) return 'image'
  if (t === 'application/pdf' || e === 'pdf') return 'pdf'
  if (e === 'docx' || t.includes('officedocument.wordprocessingml')) return 'docx'
  if (['xlsx', 'xls', 'ods'].includes(e) || t.includes('spreadsheetml') || t.includes('ms-excel')) return 'excel'
  if (['csv', 'txt', 'rtf', 'html', 'htm', 'md', 'json'].includes(e) || t.startsWith('text/')) return 'text'
  if (e === 'doc') return 'doc-legacy'
  return 'unknown'
}

// Main entry. onProgress({stage, pct}) is optional.
// `keepFrench` (default true) strips Arabic and keeps only the French text.
export async function extractText(file, onProgress = () => {}, keepFrench = true) {
  const kind = describeKind(file)
  let raw
  switch (kind) {
    case 'text':
      onProgress({ stage: 'Lecture du texte', pct: 50 })
      raw = stripMarkup(await file.text(), ext(file))
      break
    case 'pdf':
      raw = await extractPdf(file, onProgress)
      break
    case 'docx':
      raw = await extractDocx(file, onProgress)
      break
    case 'excel':
      raw = await extractExcel(file, onProgress)
      break
    case 'image':
      raw = await ocr(file, onProgress)
      break
    case 'doc-legacy':
      throw new Error('Les anciens fichiers .doc ne sont pas supportés — convertissez en .docx ou PDF.')
    default:
      onProgress({ stage: 'Lecture brute', pct: 50 })
      raw = await file.text()
  }
  return keepFrench ? frenchOnly(raw) : raw
}

function stripMarkup(text, e) {
  if (e === 'html' || e === 'htm') {
    const doc = new DOMParser().parseFromString(text, 'text/html')
    return doc.body ? doc.body.textContent || '' : text
  }
  if (e === 'rtf') {
    return text.replace(/\\par[d]?/g, '\n').replace(/\{\\[^}]*\}/g, '').replace(/\\[a-z]+\d* ?/gi, '').replace(/[{}]/g, '')
  }
  return text
}

async function extractDocx(file, onProgress) {
  onProgress({ stage: 'Lecture du document Word', pct: 30 })
  const mammoth = await import('mammoth/mammoth.browser.js')
  const arrayBuffer = await file.arrayBuffer()
  const res = await (mammoth.default || mammoth).extractRawText({ arrayBuffer })
  onProgress({ stage: 'Word', pct: 100 })
  return res.value || ''
}

async function extractExcel(file, onProgress) {
  onProgress({ stage: 'Lecture du tableur', pct: 30 })
  const XLSX = await import('xlsx')
  const data = new Uint8Array(await file.arrayBuffer())
  const wb = XLSX.read(data, { type: 'array' })
  const parts = []
  for (const name of wb.SheetNames) {
    parts.push(XLSX.utils.sheet_to_csv(wb.Sheets[name], { blankrows: false }))
  }
  onProgress({ stage: 'Tableur', pct: 100 })
  return parts.join('\n')
}

async function extractPdf(file, onProgress) {
  onProgress({ stage: 'Lecture du PDF', pct: 10 })
  const pdfjs = await import('pdfjs-dist')
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

  const buf = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: buf }).promise
  let text = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    text += rowsFromContent(content) + '\n'
    onProgress({ stage: `PDF page ${i}/${pdf.numPages}`, pct: 10 + (i / pdf.numPages) * 40 })
  }

  // Scanned PDF (little/no text layer) → OCR each page render.
  if (text.replace(/\s/g, '').length < 30) {
    onProgress({ stage: 'PDF scanné — OCR en cours', pct: 50 })
    text = await ocrPdfPages(pdf, pdfjs, onProgress)
  }
  return text
}

// Reconstruct visual rows from pdfjs text items by grouping on the Y coordinate
// and ordering within a row by X. Essential for multi-column form layouts (RNE):
// keeps each "Label: value" pair on one line instead of flattening the page.
function rowsFromContent(content) {
  const items = (content.items || []).filter((it) => it.str && it.str.trim())
  const rows = []
  for (const it of items) {
    const y = it.transform[5]
    const x = it.transform[4]
    let row = rows.find((r) => Math.abs(r.y - y) <= 3)
    if (!row) {
      row = { y, cells: [] }
      rows.push(row)
    }
    row.cells.push({ x, s: it.str })
  }
  rows.sort((a, b) => b.y - a.y) // PDF Y grows upward → top rows first
  return rows
    .map((r) => r.cells.sort((a, b) => a.x - b.x).map((c) => c.s).join(' ').replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

async function ocrPdfPages(pdf, pdfjs, onProgress) {
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker(OCR_LANG)
  let out = ''
  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const viewport = page.getViewport({ scale: 2 })
      const canvas = document.createElement('canvas')
      canvas.width = viewport.width
      canvas.height = viewport.height
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
      const { data } = await worker.recognize(canvas)
      out += data.text + '\n'
      onProgress({ stage: `OCR page ${i}/${pdf.numPages}`, pct: 50 + (i / pdf.numPages) * 45 })
    }
  } finally {
    await worker.terminate()
  }
  return out
}

async function ocr(file, onProgress) {
  onProgress({ stage: 'OCR de l’image (chargement du moteur)', pct: 10 })
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker(OCR_LANG, 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') onProgress({ stage: 'OCR de l’image', pct: 30 + m.progress * 65 })
    },
  })
  try {
    await worker.setParameters({ preserve_interword_spaces: '1' })
    const { data } = await worker.recognize(file)
    return data.text || ''
  } finally {
    await worker.terminate()
  }
}
