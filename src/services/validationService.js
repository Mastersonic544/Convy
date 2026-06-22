// ─────────────────────────────────────────────────────────────────────────────
// validationService — matricule fiscal / RNE format checks + required fields.
// Format (Tunisian MF): 7 digits + control letter, then /code/category/establishment
//   e.g. 1337837/P/A/M/000   →   1337837 P A M 000
// Per R2: warn but do not hard-block on odd input. Truly required fields produce
// blocking errors; format issues produce non-blocking warnings.
// ─────────────────────────────────────────────────────────────────────────────

import { gerantsForDoc } from '../data/sineConfig.js'

// 7 digits, control letter, code letter, category letter, 3-char establishment.
const MF_STRICT = /^\d{7}\/[A-Za-z]\/[A-Za-z]\/[A-Za-z]\/[A-Za-z0-9]{3}$/

export function validateMatriculeFiscal(value) {
  const raw = (value || '').trim()
  if (!raw) return { ok: false, level: 'error', message: 'Matricule fiscal / RNE requis.' }
  if (MF_STRICT.test(raw)) return { ok: true, level: 'ok', message: '' }

  // Looser heuristics to produce a helpful warning rather than a hard block.
  const parts = raw.split('/')
  if (parts.length !== 5) {
    return {
      ok: false,
      level: 'warning',
      message:
        'Format inhabituel : attendu « 7 chiffres + lettre de contrôle / code / catégorie / établissement » (ex. 1337837/P/A/M/000).',
    }
  }
  if (!/^\d{7}$/.test(parts[0])) {
    return {
      ok: false,
      level: 'warning',
      message: 'Les 7 premiers caractères doivent être des chiffres (ex. 1337837/P/A/M/000).',
    }
  }
  return {
    ok: false,
    level: 'warning',
    message: 'Format inhabituel — vérifiez la saisie (ex. 1337837/P/A/M/000).',
  }
}

const REQUIRED_FIELDS = [
  ['raisonSociale', 'Raison sociale'],
  ['matriculeFiscal', 'Matricule fiscal / RNE'],
  ['adresse', 'Adresse'],
  ['dateConventionCadre', 'Date de la convention-cadre'],
  ['dateSignature', 'Date de signature'],
]

// Returns { errors:{field:msg}, warnings:{field:msg}, ok:boolean }
// ok === true means no blocking errors (warnings are allowed).
export function validateCompany(company) {
  const errors = {}
  const warnings = {}
  const c = company || {}

  for (const [field, label] of REQUIRED_FIELDS) {
    if (!String(c[field] || '').trim()) errors[field] = `${label} requis.`
  }

  if (gerantsForDoc(c).length === 0) errors.gerants = 'Au moins un gérant (nom) requis.'

  if (String(c.matriculeFiscal || '').trim()) {
    const mf = validateMatriculeFiscal(c.matriculeFiscal)
    if (!mf.ok) {
      if (mf.level === 'error') errors.matriculeFiscal = mf.message
      else warnings.matriculeFiscal = mf.message
    }
  }

  const anyAvenant = c.avenants && (c.avenants.valorisable || c.avenants.nonValorisable)
  // Cadre is always generated, so no avenant is not an error — just a note.
  if (!anyAvenant) {
    warnings.avenants = 'Aucun avenant sélectionné : seule la convention-cadre sera générée.'
  }

  return { errors, warnings, ok: Object.keys(errors).length === 0 }
}

export function isValidCompany(company) {
  return validateCompany(company).ok
}
