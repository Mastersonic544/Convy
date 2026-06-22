// ─────────────────────────────────────────────────────────────────────────────
// validationService — matricule fiscal / RNE identifier checks + required fields.
// Accepts every legitimate Tunisian identifier form rather than forcing one shape:
//   • classic matricule fiscal      e.g. 1337837/P/A/M/000
//   • RNE « identifiant unique »     e.g. 0003836C
//   • RNE registre number           e.g. B131681997
//   • any other alphanumeric id (with / - . separators)
// Per R2: never hard-block on format; only flag input that can't be an identifier.
// ─────────────────────────────────────────────────────────────────────────────

import { gerantsForDoc } from '../data/sineConfig.js'

// A plausible identifier: starts alphanumeric, ≥4 chars, only alnum + / - . space.
const ID_OK = /^[A-Za-z0-9][A-Za-z0-9/\-. ]{3,}$/

export function validateMatriculeFiscal(value) {
  const raw = (value || '').trim()
  if (!raw) return { ok: false, level: 'error', message: 'Matricule fiscal / RNE requis.' }
  if (ID_OK.test(raw)) return { ok: true, level: 'ok', message: '' }
  // Only flag clearly invalid input (too short, or contains unexpected characters).
  return {
    ok: false,
    level: 'warning',
    message: 'Identifiant inhabituel — vérifiez la saisie (ex. 1337837/P/A/M/000 ou 0003836C).',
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
