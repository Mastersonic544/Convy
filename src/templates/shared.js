// ─────────────────────────────────────────────────────────────────────────────
// Shared pdfmake building blocks for the SINE convention templates.
// Layout primitives only — NO legal text lives here. Article text is transcribed
// verbatim inside each template module.
// ─────────────────────────────────────────────────────────────────────────────

export const COLORS = {
  green: '#5b7f2f',
  greenDark: '#41611f',
  band: '#dde8cd', // pale-green article-heading band (cadre)
  ink: '#2b2b2b',
  gray: '#595959',
}

// A4 page in points (pdfmake default unit).
export const PAGE_SIZE = 'A4'

// Justified body paragraph.
export function p(text, opts = {}) {
  return { text, style: 'body', ...opts }
}

// Cadre article heading: bold text on a pale-green full-width band.
export function heading(text) {
  return {
    table: { widths: ['*'], body: [[{ text, bold: true, color: COLORS.ink, border: [false, false, false, false] }]] },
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

// Plain (avenant-style) article heading: bold, no band.
export function headingPlain(text) {
  return { text, bold: true, fontSize: 10.5, color: COLORS.ink, margin: [0, 12, 0, 5] }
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

// Repeating avenant header: client logo (left), centred title block, SINE logo
// (right), then a horizontal rule. `subtitle` is the per-document line.
export function avenantHeader({ sineLogo, clientLogo, subtitle }) {
  return (currentPage, pageCount, pageSize) => {
    const left = clientLogo
      ? { image: clientLogo, fit: [55, 55], width: 60, alignment: 'center' }
      : { text: '', width: 60 }
    const right = sineLogo
      ? { image: sineLogo, fit: [95, 55], width: 100, alignment: 'center' }
      : { text: '', width: 100 }
    return {
      margin: [40, 18, 40, 0],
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
                { text: `Page ${currentPage}/${pageCount}`, fontSize: 9, bold: true, color: COLORS.gray, alignment: 'center', margin: [0, 2, 0, 0] },
              ],
            },
            right,
          ],
          columnGap: 8,
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 6, x2: pageSize.width - 80, y2: 6, lineWidth: 2, lineColor: COLORS.green }],
          margin: [0, 2, 0, 0],
        },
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
      { canvas: [{ type: 'line', x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 2, lineColor: COLORS.green }], margin: [0, 2, 0, 8] },
    ],
    margin: [0, 0, 0, 4],
  }
}

export const baseStyles = {
  body: { fontSize: 10.5, alignment: 'justify', lineHeight: 1.2, color: COLORS.ink, margin: [0, 0, 0, 8] },
}

export const defaultStyle = { font: 'Roboto', fontSize: 10.5, color: COLORS.ink }
