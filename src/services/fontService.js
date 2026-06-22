// ─────────────────────────────────────────────────────────────────────────────
// fontService — load the document fonts (Verdana, Trebuchet, Calibri, Century
// Gothic) from /public/fonts into pdfmake's vfs at runtime, alongside the bundled
// Roboto. Families that fail to load are aliased to Roboto so generation never
// crashes (graceful degradation).
// ─────────────────────────────────────────────────────────────────────────────
import pdfMake from 'pdfmake/build/pdfmake'
import * as pdfFontsNs from 'pdfmake/build/vfs_fonts'
import { FONT_FAMILIES, ALL_FONT_FILES, pdfFontsDescriptor } from '../data/fontConfig.js'

function robotoVfs() {
  const m = pdfFontsNs.default || pdfFontsNs
  return (m.pdfMake && m.pdfMake.vfs) || m.vfs || {}
}

function bufToBase64(buf) {
  let binary = ''
  const bytes = new Uint8Array(buf)
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

let _ready = null

// Ensures pdfMake.vfs + pdfMake.fonts are populated. Idempotent.
export function ensureFonts() {
  if (_ready) return _ready
  _ready = (async () => {
    const vfs = { ...robotoVfs() }

    await Promise.all(
      ALL_FONT_FILES.map(async (file) => {
        try {
          const res = await fetch(`/fonts/${file}`)
          if (!res.ok) throw new Error('fetch ' + file)
          vfs[file] = bufToBase64(await res.arrayBuffer())
        } catch {
          /* leave missing → aliased below */
        }
      }),
    )

    const desc = pdfFontsDescriptor(true)
    // Alias any family with a missing file to Roboto so references still resolve.
    for (const [family, files] of Object.entries(FONT_FAMILIES)) {
      const complete = Object.values(files).every((fn) => vfs[fn])
      if (!complete) desc[family] = desc.Roboto
    }

    pdfMake.vfs = vfs
    pdfMake.fonts = desc
    return desc
  })()
  return _ready
}
