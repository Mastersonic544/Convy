// ─────────────────────────────────────────────────────────────────────────────
// Fonts used to reproduce the source documents exactly (identified via pdffonts
// on /REFS): Cadre → Verdana (body) + Trebuchet MS (titles/headings); Avenants →
// Calibri (body) + Century Gothic (headings). Files live in /public/fonts and are
// registered into pdfmake's vfs at runtime (browser) or by file path (Node harness).
//
// NOTE: these are Microsoft Office fonts. Their redistribution is governed by
// Microsoft's licence — appropriate for SINE's internal/licensed use. If this app
// is distributed publicly, substitute metric-compatible alternatives or obtain a
// licence. Roboto remains the graceful fallback when the fonts can't be loaded.
// ─────────────────────────────────────────────────────────────────────────────

export const FONT_FAMILIES = {
  Verdana: { normal: 'verdana.ttf', bold: 'verdanab.ttf', italics: 'verdanai.ttf', bolditalics: 'verdanaz.ttf' },
  Trebuchet: { normal: 'trebuc.ttf', bold: 'trebucbd.ttf', italics: 'trebucit.ttf', bolditalics: 'trebucbi.ttf' },
  Calibri: { normal: 'calibri.ttf', bold: 'calibrib.ttf', italics: 'calibrii.ttf', bolditalics: 'calibriz.ttf' },
  CenturyGothic: { normal: 'GOTHIC.TTF', bold: 'GOTHICB.TTF', italics: 'GOTHICI.TTF', bolditalics: 'GOTHICBI.TTF' },
}

// Logical font roles → family, per document family.
export const DOC_FONTS = {
  cadre: { body: 'Verdana', heading: 'Trebuchet' },
  avenant: { body: 'Calibri', heading: 'CenturyGothic' },
}

// Build the pdfmake `fonts` descriptor referencing vfs keys (the filenames).
export function pdfFontsDescriptor(includeRoboto = true) {
  const desc = {}
  for (const [family, files] of Object.entries(FONT_FAMILIES)) desc[family] = { ...files }
  if (includeRoboto) {
    desc.Roboto = {
      normal: 'Roboto-Regular.ttf',
      bold: 'Roboto-Medium.ttf',
      italics: 'Roboto-Italic.ttf',
      bolditalics: 'Roboto-MediumItalic.ttf',
    }
  }
  return desc
}

export const ALL_FONT_FILES = [
  ...new Set(Object.values(FONT_FAMILIES).flatMap((f) => Object.values(f))),
]
