// ─────────────────────────────────────────────────────────────────────────────
// Shared pdfmake building blocks for the SINE convention templates.
// Layout primitives only — NO legal text lives here. Article text is transcribed
// verbatim inside each template module.
// ─────────────────────────────────────────────────────────────────────────────

// Palette sampled directly from the reference PDFs.
export const COLORS = {
  green: '#385723', // SINE dark green: title text, top bar, footer bar
  greenDark: '#385723',
  slogan: '#538135', // medium green of the slogan line
  band: '#E2F0D9', // pale-green title block + article-heading bands
  ink: '#000000', // body + heading text (true black, as in the source)
  gray: '#595959',
  rule: '#000000', // avenant header rule
}

// A4 page in points (pdfmake default unit).
export const PAGE_SIZE = 'A4'

// Justified body paragraph.
export function p(text, opts = {}) {
  return { text, style: 'body', ...opts }
}

// Cadre article heading: bold text on a pale-green full-width band (Trebuchet MS).
export function heading(text) {
  return {
    table: { widths: ['*'], body: [[{ text, bold: true, font: 'Trebuchet', color: COLORS.ink, border: [false, false, false, false] }]] },
    layout: {
      fillColor: () => COLORS.band,
      defaultBorder: false,
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 4,
      paddingBottom: () => 4,
    },
    margin: [0, 12, 0, 6],
  }
}

// Plain (avenant-style) article heading: bold, no band (Century Gothic).
export function headingPlain(text) {
  return { text, bold: true, font: 'CenturyGothic', fontSize: 10, color: COLORS.ink, margin: [0, 12, 0, 5] }
}

export function bullets(items, opts = {}) {
  return { ul: items, style: 'body', margin: [0, 2, 0, 8], ...opts }
}

// Decorative full-width coloured bar (used at the very top of the cadre cover).
export function colorBar(color = COLORS.green, height = 10) {
  return {
    table: { widths: ['*'], body: [[{ text: ' ', border: [false, false, false, false] }]] },
    layout: { fillColor: () => color, defaultBorder: false, paddingTop: () => height / 2, paddingBottom: () => height / 2 },
    margin: [0, 0, 0, 0],
  }
}

// Footer = green bar with the document title (left) and "page X/Y" (right).
// Matches the cadre footer; reused as a discreet footer everywhere.
export function footerBar(docTitle) {
  return (currentPage, pageCount) => ({
    margin: [40, 8, 40, 0],
    table: {
      widths: ['*', 'auto'],
      body: [
        [
          { text: docTitle, color: '#ffffff', fontSize: 7.5, border: [false, false, false, false] },
          { text: `page ${currentPage}/${pageCount}`, color: '#ffffff', fontSize: 7.5, alignment: 'right', border: [false, false, false, false] },
        ],
      ],
    },
    layout: {
      fillColor: () => COLORS.green,
      defaultBorder: false,
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 4,
      paddingBottom: () => 4,
    },
  })
}

// Repeating avenant header (matches the source): client logo (left), LEFT-aligned
// title block, SINE logo (right); then a right-aligned "Page X/Y" and a full-width
// rule. The avenant has NO bottom footer — the page number lives here.
export function avenantHeader({ sineLogo, clientLogo, subtitle }) {
  return (currentPage, pageCount, pageSize) => {
    const left = clientLogo
      ? { image: clientLogo, fit: [62, 62], width: 72, alignment: 'left' }
      : { text: '', width: 72 }
    const right = sineLogo
      ? { image: sineLogo, fit: [100, 56], width: 100, alignment: 'right' }
      : { text: '', width: 100 }
    return {
      margin: [40, 22, 40, 0],
      stack: [
        {
          columns: [
            left,
            {
              width: '*',
              stack: [
                { text: 'Avenant à la Convention-cadre', font: 'CenturyGothic', bold: true, fontSize: 17, color: COLORS.ink, characterSpacing: 0.4 },
                { text: 'de prestation de services en Gestion des Déchets', font: 'CenturyGothic', fontSize: 9.5, color: COLORS.gray, bold: true, margin: [0, 2, 0, 0] },
                { text: subtitle, font: 'CenturyGothic', fontSize: 9.5, bold: true, decoration: 'underline', color: COLORS.ink, margin: [0, 1, 0, 0] },
              ],
              margin: [10, 2, 0, 0],
            },
            right,
          ],
          columnGap: 6,
        },
        { text: `Page ${currentPage}/${pageCount}`, font: 'CenturyGothic', fontSize: 9.5, bold: true, color: COLORS.gray, alignment: 'right', margin: [0, 2, 0, 3] },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: pageSize.width - 80, y2: 0, lineWidth: 1.3, lineColor: COLORS.rule }] },
      ],
    }
  }
}

// Static (in-flow) version of the avenant header — used when concatenating
// several documents into one merged PDF (no per-page repetition / page number).
export function avenantHeaderBlock({ sineLogo, clientLogo, subtitle }) {
  const left = clientLogo
    ? { image: clientLogo, fit: [55, 55], width: 60, alignment: 'center' }
    : { text: '', width: 60 }
  const right = sineLogo
    ? { image: sineLogo, fit: [95, 55], width: 100, alignment: 'center' }
    : { text: '', width: 100 }
  return {
    stack: [
      {
        columns: [
          left,
          {
            width: '*',
            stack: [
              { text: 'Avenant à la Convention-cadre', bold: true, fontSize: 15, color: COLORS.ink, alignment: 'center' },
              { text: 'de prestation de services en Gestion des Déchets', fontSize: 9, color: COLORS.gray, bold: true, alignment: 'center' },
              { text: subtitle, fontSize: 9, bold: true, decoration: 'underline', color: COLORS.ink, alignment: 'center', margin: [0, 1, 0, 0] },
            ],
          },
          right,
        ],
        columnGap: 8,
      },
      { canvas: [{ type: 'line', x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 2.5, lineColor: COLORS.rule }], margin: [0, 2, 0, 8] },
    ],
    margin: [0, 0, 0, 4],
  }
}

// Cadre body (Verdana 10) and avenant body (Calibri 11) styles.
export const baseStyles = {
  body: { fontSize: 10, alignment: 'justify', lineHeight: 1.18, color: COLORS.ink, margin: [0, 0, 0, 8] },
}
export const avenantStyles = {
  body: { fontSize: 11, alignment: 'justify', lineHeight: 1.3, color: COLORS.ink, margin: [0, 0, 0, 12] },
}

// Per-document defaults matching the source fonts.
export const cadreDefaultStyle = { font: 'Verdana', fontSize: 10, color: COLORS.ink }
export const avenantDefaultStyle = { font: 'Calibri', fontSize: 11, color: COLORS.ink }

// Fallback (kept for safety / generic use).
export const defaultStyle = { font: 'Roboto', fontSize: 10.5, color: COLORS.ink }
