// ─────────────────────────────────────────────────────────────────────────────
// fontService — register fonts with pdfmake (browser).
//
// IMPORTANT: pdfmake's *browser* build bundles a fontkit that hangs (infinite
// loop on the main thread) when embedding the Office TTFs (Verdana, Trebuchet MS,
// Calibri, Century Gothic) — even though they're valid fonts and the Node printer
// embeds them fine. A hang there freezes preview AND download. So in the browser
// we render with Roboto (which pdfmake ships and handles reliably) and alias the
// document font families to it. Templates keep referencing 'Verdana' etc.; they
// resolve to Roboto. Layout, colours, sizing and the Article-9 table are
// unaffected — only the typeface differs from the source.
//
// The exact-font output is still produced offline by scripts/render.mjs (Node
// printer). Flip EMBED_OFFICE_FONTS to true only if a future pdfmake build fixes
// the browser fontkit hang.
// ─────────────────────────────────────────────────────────────────────────────
import pdfMake from 'pdfmake/build/pdfmake'
import * as pdfFontsNs from 'pdfmake/build/vfs_fonts'
import { FONT_FAMILIES, ALL_FONT_FILES } from '../data/fontConfig.js'

const EMBED_OFFICE_FONTS = false

const ROBOTO = {
  normal: 'Roboto-Regular.ttf',
  bold: 'Roboto-Medium.ttf',
  italics: 'Roboto-Italic.ttf',
  bolditalics: 'Roboto-MediumItalic.ttf',
}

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
// Returns { vfs, fonts } so the caller can assign them onto its own pdfMake.
export function ensureFonts() {
  if (_ready) return _ready
  _ready = (async () => {
    const vfs = { ...robotoVfs() }
    const desc = { Roboto: ROBOTO }

    if (EMBED_OFFICE_FONTS) {
      await Promise.all(
        ALL_FONT_FILES.map(async (file) => {
          try {
            const res = await fetch(`/fonts/${file}`)
            if (res.ok) vfs[file] = bufToBase64(await res.arrayBuffer())
          } catch { /* ignore → aliased below */ }
        }),
      )
      for (const [family, files] of Object.entries(FONT_FAMILIES)) {
        const complete = Object.values(files).every((fn) => vfs[fn])
        desc[family] = complete ? { ...files } : ROBOTO
      }
    } else {
      // Browser: alias every document family to Roboto (reliable, no hang).
      for (const family of Object.keys(FONT_FAMILIES)) desc[family] = ROBOTO
    }

    pdfMake.vfs = vfs
    pdfMake.fonts = desc
    return { vfs, fonts: desc }
  })()
  return _ready
}
