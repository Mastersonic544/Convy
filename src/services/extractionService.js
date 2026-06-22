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

const OCR_LANG = 'fra'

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
export async function extractText(file, onProgress = () => {}) {
  const kind = describeKind(file)
  switch (kind) {
    case 'text':
      onProgress({ stage: 'Lecture du texte', pct: 50 })
      return stripMarkup(await file.text(), ext(file))
    case 'pdf':
      return extractPdf(file, onProgress)
    case 'docx':
      return extractDocx(file, onProgress)
    case 'excel':
      return extractExcel(file, onProgress)
    case 'image':
      return ocr(file, onProgress)
    case 'doc-legacy':
      throw new Error('Les anciens fichiers .doc ne sont pas supportés — convertissez en .docx ou PDF.')
    default:
      // Last resort: try to read as text.
      onProgress({ stage: 'Lecture brute', pct: 50 })
      return await file.text()
  }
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
    text += content.items.map((it) => it.str).join(' ') + '\n'
    onProgress({ stage: `PDF page ${i}/${pdf.numPages}`, pct: 10 + (i / pdf.numPages) * 40 })
  }

  // Scanned PDF (little/no text layer) → OCR each page render.
  if (text.replace(/\s/g, '').length < 30) {
    onProgress({ stage: 'PDF scanné — OCR en cours', pct: 50 })
    text = await ocrPdfPages(pdf, pdfjs, onProgress)
  }
  return text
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
    const { data } = await worker.recognize(file)
    return data.text || ''
  } finally {
    await worker.terminate()
  }
}
