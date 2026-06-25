// ─────────────────────────────────────────────────────────────────────────────
// pdfPreview — render a PDF blob to page images (via pdfjs) for on-screen preview.
// Using <img> instead of an <iframe src=blob:pdf> guarantees the preview NEVER
// triggers a download, even in browsers configured to always download PDFs.
// ─────────────────────────────────────────────────────────────────────────────

let _workerSet = false

export async function renderPdfToImages(blob, scale = 1.4) {
  const pdfjs = await import('pdfjs-dist')
  if (!_workerSet) {
    pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
    _workerSet = true
  }
  const buf = await blob.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: buf }).promise
  const images = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
    images.push(canvas.toDataURL('image/jpeg', 0.92))
  }
  return images
}
