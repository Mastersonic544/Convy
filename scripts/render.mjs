// Dev-only harness: render the templates to PDF via pdfmake's Node printer so we
// can rasterise and visually diff against the reference documents in /REFS.
// Run: node scripts/render.mjs
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import vm from 'vm'
import PdfPrinter from 'pdfmake/src/printer.js'

import { FONT_FAMILIES } from '../src/data/fontConfig.js'
import { buildCadre } from '../src/templates/cadreTemplate.js'
import { buildAvenantValorisable } from '../src/templates/avenantValorisableTemplate.js'
import { buildAvenantNonValorisable } from '../src/templates/avenantNonValorisableTemplate.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const work = path.join(__dirname, '_work')
const fontsDir = path.join(work, 'fonts')
fs.mkdirSync(fontsDir, { recursive: true })

// 1) Extract Roboto ttf from pdfmake's vfs_fonts.js
const vfsSrc = fs.readFileSync(path.join(__dirname, '../node_modules/pdfmake/build/vfs_fonts.js'), 'utf8')
const sandbox = {}
vm.runInNewContext(vfsSrc + '\n;globalThis.__vfs = (typeof vfs!=="undefined")?vfs:(this.pdfMake&&this.pdfMake.vfs);', sandbox)
const vfs = sandbox.__vfs
for (const key of ['Roboto-Regular.ttf', 'Roboto-Medium.ttf', 'Roboto-Italic.ttf', 'Roboto-MediumItalic.ttf']) {
  fs.writeFileSync(path.join(fontsDir, key), Buffer.from(vfs[key], 'base64'))
}

const publicFonts = path.join(__dirname, '../public/fonts')
const fonts = {
  Roboto: {
    normal: path.join(fontsDir, 'Roboto-Regular.ttf'),
    bold: path.join(fontsDir, 'Roboto-Medium.ttf'),
    italics: path.join(fontsDir, 'Roboto-Italic.ttf'),
    bolditalics: path.join(fontsDir, 'Roboto-MediumItalic.ttf'),
  },
}
for (const [family, files] of Object.entries(FONT_FAMILIES)) {
  fonts[family] = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, path.join(publicFonts, f)]))
}
const printer = new PdfPrinter(fonts)

// 2) Logos as dataURLs (real logos extracted from the reference).
const toDataUrl = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64')
const sineLogo = toDataUrl(path.join(work, 'cadre_img-001-000.png'))
const clientLogo = toDataUrl(path.join(work, 'cadre_img-001-001.png'))
const assets = { sineLogo, clientLogo }

// 3) MGS sample data, matching the reference documents exactly.
const company = {
  raisonSociale: 'Menuiserie Générale Du Sud',
  sigle: 'MGS',
  formeJuridique: 'SARL',
  matriculeFiscal: '1337837/P/A/M/000',
  adresse: 'Z.I Poudrière 2, Rue les Eponges P2S3, 3002 SFAX, TUNISIE',
  civiliteGerant: 'M.',
  nomGerant: 'Ahmad HADRICH',
  dateConventionCadre: '2026-05-18',
  dateSignature: '2026-05-18',
  logo: clientLogo,
  avenants: { valorisable: true, nonValorisable: true },
  optionChoisie: 1,
  periodeValidite: '12 mois',
  tarifVoyage: '350 DT HTVA/voyage',
}

const docs = {
  cadre: buildCadre(company, assets),
  valorisable: buildAvenantValorisable(company, assets),
  nonvalorisable: buildAvenantNonValorisable(company, assets),
}

for (const [name, def] of Object.entries(docs)) {
  const pdfDoc = printer.createPdfKitDocument(def)
  const out = path.join(work, `out_${name}.pdf`)
  const stream = fs.createWriteStream(out)
  pdfDoc.pipe(stream)
  pdfDoc.end()
  await new Promise((res) => stream.on('finish', res))
  console.log('wrote', out)
}
console.log('RENDER OK')
