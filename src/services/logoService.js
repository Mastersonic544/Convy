// ─────────────────────────────────────────────────────────────────────────────
// logoService — in-browser logo intake (Canvas API only).
// Accepts PNG/JPG/JFIF/WEBP + pasted screenshots → auto-trims surrounding
// whitespace → fits into the template logo box → returns a PNG dataURL.
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_BOX = { w: 320, h: 160 }
const ACCEPTED = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/jfif', 'image/pjpeg']

export function isAcceptedType(file) {
  if (!file) return false
  if (file.type && ACCEPTED.includes(file.type.toLowerCase())) return true
  // JFIF / odd screenshots sometimes carry an empty type — fall back to extension.
  return /\.(png|jpe?g|jfif|webp)$/i.test(file.name || '')
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image illisible.'))
    img.src = dataUrl
  })
}

// Returns {x, y, w, h} bounding box of non-background pixels, or full size.
function contentBounds(ctx, width, height) {
  const { data } = ctx.getImageData(0, 0, width, height)
  let top = height, left = width, right = 0, bottom = 0
  let found = false
  const isBg = (i) => {
    const a = data[i + 3]
    if (a < 12) return true // transparent
    const r = data[i], g = data[i + 1], b = data[i + 2]
    return r > 244 && g > 244 && b > 244 // near-white
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (!isBg(i)) {
        found = true
        if (x < left) left = x
        if (x > right) right = x
        if (y < top) top = y
        if (y > bottom) bottom = y
      }
    }
  }
  if (!found) return { x: 0, y: 0, w: width, h: height }
  const pad = 2
  left = Math.max(0, left - pad)
  top = Math.max(0, top - pad)
  right = Math.min(width - 1, right + pad)
  bottom = Math.min(height - 1, bottom + pad)
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 }
}

// Process an image dataURL: optional crop (in source px), auto-trim, fit-to-box.
export async function processImage(dataUrl, opts = {}) {
  const { box = DEFAULT_BOX, trim = true, crop = null } = opts
  const img = await loadImage(dataUrl)

  // 1) Optional manual crop rectangle (in natural pixels).
  let src = document.createElement('canvas')
  let sctx = src.getContext('2d')
  if (crop) {
    src.width = Math.max(1, Math.round(crop.w))
    src.height = Math.max(1, Math.round(crop.h))
    sctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, src.width, src.height)
  } else {
    src.width = img.naturalWidth || img.width
    src.height = img.naturalHeight || img.height
    sctx.drawImage(img, 0, 0)
  }

  // 2) Auto-trim surrounding whitespace.
  let region = { x: 0, y: 0, w: src.width, h: src.height }
  if (trim) {
    try {
      region = contentBounds(sctx, src.width, src.height)
    } catch {
      // getImageData can throw on tainted canvases — keep full image.
    }
  }

  // 3) Fit (contain) into the target box on a transparent canvas.
  const scale = Math.min(box.w / region.w, box.h / region.h, 4)
  const outW = Math.max(1, Math.round(region.w * scale))
  const outH = Math.max(1, Math.round(region.h * scale))
  const out = document.createElement('canvas')
  out.width = outW
  out.height = outH
  const octx = out.getContext('2d')
  octx.imageSmoothingQuality = 'high'
  octx.drawImage(src, region.x, region.y, region.w, region.h, 0, 0, outW, outH)
  return out.toDataURL('image/png')
}

// Convenience: File → processed PNG dataURL.
export async function processFile(file, opts = {}) {
  if (!isAcceptedType(file)) throw new Error('Format non supporté (PNG, JPG, JFIF, WEBP).')
  const dataUrl = await fileToDataUrl(file)
  return processImage(dataUrl, opts)
}

// Extract an image File from a clipboard paste event, if any.
export function fileFromPaste(event) {
  const items = event.clipboardData?.items || []
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) return item.getAsFile()
  }
  return null
}

export const logoService = {
  isAcceptedType,
  fileToDataUrl,
  processImage,
  processFile,
  fileFromPaste,
  DEFAULT_BOX,
}
