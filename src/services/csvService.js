// ─────────────────────────────────────────────────────────────────────────────
// csvService — papaparse wrapper + row → company mapping for batch mode.
// Columns = §3 fields + `avenants` + optional `logoFilename`.
// ─────────────────────────────────────────────────────────────────────────────
import Papa from 'papaparse'
import { makeDefaultCompany } from '../data/sineConfig.js'

export const CSV_COLUMNS = [
  'raisonSociale',
  'sigle',
  'formeJuridique',
  'matriculeFiscal',
  'adresse',
  'civiliteGerant',
  'nomGerant',
  'dateConventionCadre',
  'dateSignature',
  'avenants',
  'optionChoisie',
  'periodeValidite',
  'tarifVoyage',
  'logoFilename',
]

export function parseFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
      complete: (res) => resolve(res),
      error: (err) => reject(err),
    })
  })
}

// "18/05/2026" or "2026-05-18" → "2026-05-18" (form/template internal format).
function normalizeDate(value) {
  const v = (value || '').trim()
  if (!v) return ''
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  if (m) return v
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return v // leave as-is; templates fall back gracefully
}

// "valorisable", "non-valorisable", "both"/"les deux", or combined ("valorisable;daom").
export function parseAvenants(value) {
  const v = (value || '').toLowerCase().trim()
  const out = { valorisable: false, nonValorisable: false }
  if (!v) return out
  if (/(both|les deux|tous|deux)/.test(v)) return { valorisable: true, nonValorisable: true }
  for (const token of v.split(/[;,/|]+/).map((t) => t.trim()).filter(Boolean)) {
    if (token.includes('non') || token.includes('daom') || token.includes('banal')) out.nonValorisable = true
    else if (token.includes('valoris') || token.includes('recycl')) out.valorisable = true
  }
  return out
}

export function rowToCompany(row) {
  const c = makeDefaultCompany()
  const get = (k) => (row[k] != null ? String(row[k]).trim() : '')

  if (get('raisonSociale')) c.raisonSociale = get('raisonSociale')
  if (get('sigle')) c.sigle = get('sigle')
  if (get('formeJuridique')) c.formeJuridique = get('formeJuridique')
  if (get('matriculeFiscal')) c.matriculeFiscal = get('matriculeFiscal')
  if (get('adresse')) c.adresse = get('adresse')
  if (get('civiliteGerant')) {
    const civ = get('civiliteGerant').toLowerCase()
    c.civiliteGerant = civ.startsWith('mme') ? 'Mme' : 'M.'
  }
  if (get('nomGerant')) c.nomGerant = get('nomGerant')
  if (get('dateConventionCadre')) c.dateConventionCadre = normalizeDate(get('dateConventionCadre'))
  if (get('dateSignature')) c.dateSignature = normalizeDate(get('dateSignature'))
  c.avenants = parseAvenants(get('avenants'))
  if (get('optionChoisie')) {
    const n = parseInt(get('optionChoisie'), 10)
    if (n >= 1 && n <= 4) c.optionChoisie = n
  }
  if (get('periodeValidite')) c.periodeValidite = get('periodeValidite')
  if (get('tarifVoyage')) c.tarifVoyage = get('tarifVoyage')

  const logoFilename = get('logoFilename')
  return { company: c, logoFilename }
}

// Downloadable template (header row + one example matching the MGS sample).
export function buildTemplateCsv() {
  const example = {
    raisonSociale: 'MGS (Menuiserie Générale du Sud)',
    sigle: 'MGS',
    formeJuridique: 'SARL',
    matriculeFiscal: '1337837/P/A/M/000',
    adresse: 'Z.I Poudrière 2, Rue les Eponges P2S3, 3002 Sfax, Tunisie',
    civiliteGerant: 'M.',
    nomGerant: 'Ahmad HADRICH',
    dateConventionCadre: '18/05/2026',
    dateSignature: '18/05/2026',
    avenants: 'both',
    optionChoisie: '1',
    periodeValidite: '12 mois',
    tarifVoyage: '350 DT HTVA/voyage',
    logoFilename: 'mgs.png',
  }
  return Papa.unparse({ fields: CSV_COLUMNS, data: [CSV_COLUMNS.map((k) => example[k] ?? '')] })
}

export const csvService = { CSV_COLUMNS, parseFile, rowToCompany, parseAvenants, buildTemplateCsv }
