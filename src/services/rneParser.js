// ─────────────────────────────────────────────────────────────────────────────
// rneParser — best-effort extraction of company fields from the raw text of an
// RNE extract / patente / any company document. Tolerant to OCR noise and varied
// layouts. Returns only the fields it is reasonably confident about; the user
// always reviews before generating.
// ─────────────────────────────────────────────────────────────────────────────

const FORMES = ['SUARL', 'SARL', 'SAS', 'SA', 'SNC', 'SCS', 'SCA', 'GIE', 'SUARL']

// Known Tunisian legal forms, longest first so "SUARL" wins over "SA".
const FORME_PATTERNS = [
  ['SUARL', /\bS\.?\s?U\.?\s?A\.?\s?R\.?\s?L\.?\b/i],
  ['SARL', /\bS\.?\s?A\.?\s?R\.?\s?L\.?\b/i],
  ['SAS', /\bS\.?\s?A\.?\s?S\.?\b/i],
  ['SNC', /\bS\.?\s?N\.?\s?C\.?\b/i],
  ['SCS', /\bS\.?\s?C\.?\s?S\.?\b/i],
  ['SCA', /\bS\.?\s?C\.?\s?A\.?\b/i],
  ['GIE', /\bG\.?\s?I\.?\s?E\.?\b/i],
  ['SA', /\bS\.?\s?A\.?\b/i],
]

import { frenchOnly } from './extractionService.js'
import { transliterateArabicName, arabicGender } from './arabicTranslit.js'

const clean = (s) => (s || '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim()

const ARABIC_ANY = /[؀-ۿﭐ-﷿ﹰ-﻿]/
const PRESENTATION = /[ﭐ-﷿ﹰ-﻿]/
const NATIONALITY = /تونسي[ةه]?|جنسية|nationalit/i
// Qualité keywords; adjoint/deputy roles are dropped in favour of the PDG/gérant.
const QUALITE_RE = /رئيس|مدير|عام|مساعد|نائب|directeur|président|g[ée]rant|pr[ée]sident/i
const ADJOINT_RE = /مساعد|نائب|adjoint|deputy/i
const PRINCIPAL_RE = /رئيس|مدير\s*عام|directeur\s*g[ée]n[ée]ral|président|g[ée]rant/i

// Rebuild logical Arabic from reversed presentation-form glyphs (some PDFs export
// Arabic as visually-ordered isolated glyphs). Reverse token order, NFKC-fold.
function reconstructPF(line) {
  const toks = line.split(/\s+/).filter((t) => ARABIC_ANY.test(t))
  return toks.reverse().map((t) => t.normalize('NFKC')).join('')
}

function classifyRole(qualite) {
  if (ADJOINT_RE.test(qualite)) return 'adjoint'
  if (PRINCIPAL_RE.test(qualite)) return 'principal'
  return 'other'
}

// Extract director names from the DIRECTION section, transliterate to French, and
// prefer the PDG / gérant (drop adjoint/deputy). Handles both clean Arabic (OCR)
// and reversed presentation-form Arabic (some digital PDFs).
function findArabicDirectors(raw) {
  const lines = (raw || '').split('\n')
  let start = -1
  let end = lines.length
  for (let i = 0; i < lines.length; i++) {
    if (/RELATIVES A LA DIRECTION|الادارة|الإدارة/i.test(lines[i])) { start = i; continue }
    if (start >= 0 && /COMMISSAIRE|مراقب/i.test(lines[i])) { end = i; break }
  }
  if (start < 0) return []

  const directors = []
  const seen = new Set()
  for (let i = start + 1; i < end; i++) {
    const line = lines[i]
    if (!ARABIC_ANY.test(line)) continue
    if (/NOM ET|QUALIT|NATIONALIT|الصفة|الجنسية|الاسم|اللقب/i.test(line)) continue // header

    const logical = PRESENTATION.test(line) ? reconstructPF(line) : line
    const parts = logical.split(NATIONALITY).map((s) => s.replace(/[^؀-ۿ\s]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean)
    if (parts.length < 2) continue // need name + qualité separated by nationality

    // The name is the part that doesn't read like a qualité (rôle) label.
    let nameAr = parts.find((p) => !QUALITE_RE.test(p))
    const qualite = parts.filter((p) => p !== nameAr).join(' ')
    if (!nameAr) { nameAr = parts[0] }
    if (!nameAr) continue

    const nom = transliterateArabicName(nameAr)
    const key = nom.toLowerCase()
    if (!nom || nom.length < 4 || seen.has(key)) continue
    seen.add(key)
    directors.push({ civilite: arabicGender(nameAr), nom, role: classifyRole(qualite) })
  }

  // Prefer the principal director(s) (PDG / gérant); else any non-adjoint; else all.
  const principals = directors.filter((d) => d.role === 'principal')
  const nonAdjoint = directors.filter((d) => d.role !== 'adjoint')
  const chosen = principals.length ? principals : nonAdjoint.length ? nonAdjoint : directors
  return chosen.map(({ civilite, nom }) => ({ civilite, nom }))
}

// Matricule fiscal: 7 digits + 3 letters + 3 digits, tolerant of OCR spacing and
// separators (/ \ | - .). e.g. "1337837 / P / A / M / 000".
function findMatricule(text) {
  const re = /(\d{7})\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*(\d{3})/
  const m = re.exec(text)
  if (m) return `${m[1]}/${m[2].toUpperCase()}/${m[3].toUpperCase()}/${m[4].toUpperCase()}/${m[5]}`
  return null
}

// New RNE format has no classic matricule — capture the "Identifiant unique"
// (e.g. 0003836C). Avoid grabbing the column-header word that follows the label.
function findIdentifiant(text) {
  const re = /identifiant\s+unique\s*[:：]?\s*([0-9][A-Z0-9]{5,11})\b/i
  const m = re.exec(text)
  return m ? m[1].toUpperCase() : null
}

function findForme(text) {
  for (const [name, re] of FORME_PATTERNS) {
    if (re.test(text)) return name
  }
  return null
}

// Value after a label on the same line, else the next non-empty line.
function labelValue(lines, labelRes) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    for (const re of labelRes) {
      const m = re.exec(line)
      if (m) {
        const after = line.slice(m.index + m[0].length).replace(/^[\s:：.\-–]+/, '').trim()
        if (after && after.length > 1) return after
        // value likely on the next non-empty line
        for (let j = i + 1; j < Math.min(i + 3, lines.length); j++) {
          if (lines[j].trim().length > 1) return lines[j].trim()
        }
      }
    }
  }
  return null
}

function findRaisonSociale(lines) {
  return labelValue(lines, [
    /d[ée]nomination(?:\s+sociale)?/i,
    /raison\s+sociale/i,
    /nom\s+(?:commercial|de\s+l['’]entreprise|de\s+la\s+soci[ée]t[ée])/i,
  ])
}

function findAdresse(lines) {
  const v = labelValue(lines, [
    /si[èe]ge\s+social/i,
    /adresse(?:\s+du\s+si[èe]ge)?/i,
  ])
  return v
}

// Title word (longest first), optional trailing dot. Matches "M." / "Mme" / "Monsieur"…
const CIV_RE = /\b(Monsieur|Madame|Mademoiselle|Mlle|Mme|Mr|M)\b\.?/i

function toCivilite(token) {
  return /mme|mme\.|madame|mlle|mademoiselle/i.test(token) ? 'Mme' : 'M.'
}

// Reject candidate "names" that are really address fragments or boilerplate.
const NOT_A_NAME = /\b(zone|rue|avenue|av|immeuble|industrielle|poudri|sfax|tunis|tunisie|soci[ée]t[ée]|matricule|fiscal|adresse|si[èe]ge|boulevard|cit[ée]|route|appartement|bloc|étage|étg|gouvernorat|registre|national|entreprises?)\b/i

// Stop a candidate name at these words (labels / connectors that aren't names).
const NAME_STOP = /^(co|g[ée]rant|g[ée]rante|gerant|gerante|repr[ée]sentant|l[ée]gal|dirigeant|mandataire|social|associ[ée]|unique|statutaire|et|de|la|le|du|des|the)$/i

function findGerants(text, lines) {
  const gerants = []
  const seen = new Set()
  const labelRe = /(?:co-?\s*)?g[ée]rant(?:e)?(?:\s+(?:unique|associ[ée]e?|statutaire))?|repr[ée]sentant(?:\s+l[ée]gal)?|dirigeant|mandataire\s+social/i

  for (let i = 0; i < lines.length; i++) {
    const m = labelRe.exec(lines[i])
    if (!m) continue

    // Prefer the value on the SAME line after the label; fall back to next line.
    let after = lines[i].slice(m.index + m[0].length).replace(/^[\s:：.\-–]+/, '')
    if (!/[A-Za-zÀ-ÿ]{2,}/.test(after) && lines[i + 1]) after = lines[i + 1]

    let civilite = 'M.'
    const civ = CIV_RE.exec(after)
    if (civ && civ.index <= 2) {
      civilite = toCivilite(civ[1])
      after = after.slice(civ.index + civ[0].length)
    } else {
      const anyCiv = CIV_RE.exec(after)
      if (anyCiv) {
        civilite = toCivilite(anyCiv[1])
        after = after.slice(anyCiv.index + anyCiv[0].length)
      }
    }

    // Build the name from leading capitalised tokens; stop at lowercase / labels.
    const nameTokens = []
    for (const raw of after.trim().split(/\s+/)) {
      const word = raw.replace(/[^A-Za-zÀ-ÿ'’\-]/g, '')
      if (!word) { if (nameTokens.length) break; else continue }
      if (!/^[A-ZÀ-Ý]/.test(word)) break // names are capitalised
      if (NAME_STOP.test(word) || NOT_A_NAME.test(word)) break
      nameTokens.push(word)
      if (nameTokens.length >= 4) break
    }

    const nom = nameTokens.join(' ').trim()
    const key = nom.toLowerCase()
    if (nom.length >= 4 && !seen.has(key) && !NOT_A_NAME.test(nom)) {
      seen.add(key)
      gerants.push({ civilite, nom })
    }
  }
  return gerants
}

// Returns { fields: {...}, found: [labels], text } — only confidently found keys.
// `rawText` may contain Arabic (kept for director-name transliteration); French
// fields are parsed from the French-only projection.
export function parseRneText(rawText) {
  const french = frenchOnly(rawText)
  const text = clean(french)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const fields = {}
  const found = []

  const mf = findMatricule(text)
  if (mf) {
    fields.matriculeFiscal = mf
    found.push('Matricule fiscal')
  } else {
    const idu = findIdentifiant(text)
    if (idu) {
      fields.matriculeFiscal = idu
      found.push('Identifiant unique (RNE)')
    }
  }

  const forme = findForme(text)
  if (forme) {
    fields.formeJuridique = forme
    found.push('Forme juridique')
  }

  const rs = findRaisonSociale(lines)
  if (rs) {
    // Strip a trailing legal form from the name if present (kept in formeJuridique).
    fields.raisonSociale = rs.replace(/[\s,;-]*\b(SUARL|SARL|SAS|SNC|SCS|SCA|GIE|SA)\b\.?$/i, '').trim() || rs
    found.push('Raison sociale')
  }

  const adresse = findAdresse(lines)
  if (adresse) {
    fields.adresse = adresse
    found.push('Adresse')
  }

  // Director names are usually Arabic-only → transliterate them. Fall back to any
  // French/Latin names present.
  let gerants = findArabicDirectors(rawText)
  if (!gerants.length) gerants = findGerants(text, lines)
  if (gerants.length) {
    fields.gerants = gerants
    found.push(`Gérant${gerants.length > 1 ? 's' : ''} (${gerants.length})`)
  }

  return { fields, found, text }
}

export { FORMES }
