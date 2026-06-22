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

const clean = (s) => (s || '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim()

// Matricule fiscal: 7 digits + 3 letters + 3 digits, tolerant of OCR spacing and
// separators (/ \ | - .). e.g. "1337837 / P / A / M / 000".
function findMatricule(text) {
  const re = /(\d{7})\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*([A-Za-z])\s*[\/\\|.\-]\s*(\d{3})/
  const m = re.exec(text)
  if (m) return `${m[1]}/${m[2].toUpperCase()}/${m[3].toUpperCase()}/${m[4].toUpperCase()}/${m[5]}`
  return null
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

function findGerants(text, lines) {
  const gerants = []
  const seen = new Set()
  const labelRe = /(?:co-?)?g[ée]rant(?:e)?(?:\s+(?:unique|associ[ée]e?|statutaire))?|repr[ée]sentant\s+l[ée]gal|dirigeant/i

  for (let i = 0; i < lines.length; i++) {
    if (!labelRe.test(lines[i])) continue
    // Search this line (after the label) and the next two lines for a name.
    const chunk = [lines[i].replace(labelRe, ' '), lines[i + 1] || '', lines[i + 2] || ''].join(' ')
    const civMatch = CIV_RE.exec(chunk)
    let civilite = 'M.'
    let rest = chunk
    if (civMatch) {
      civilite = toCivilite(civMatch[0])
      rest = chunk.slice(civMatch.index + civMatch[0].length)
    }
    // A name = 2–4 capitalised words (letters, accents, hyphens, apostrophes).
    const nameRe = /([A-ZÀ-Ý][A-Za-zÀ-ÿ'’\-]+(?:\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ'’\-]+){1,3})/
    const nm = nameRe.exec(rest)
    if (nm) {
      const nom = nm[1].replace(/\s+/g, ' ').trim()
      const key = nom.toLowerCase()
      if (!seen.has(key) && nom.length >= 4 && !NOT_A_NAME.test(nom)) {
        seen.add(key)
        gerants.push({ civilite, nom })
      }
    }
  }
  return gerants
}

// Returns { fields: {...}, found: [labels], text } — only confidently found keys.
export function parseRneText(rawText) {
  const text = clean(rawText)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const fields = {}
  const found = []

  const mf = findMatricule(text)
  if (mf) {
    fields.matriculeFiscal = mf
    found.push('Matricule fiscal')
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

  const gerants = findGerants(text, lines)
  if (gerants.length) {
    fields.gerants = gerants
    found.push(`Gérant${gerants.length > 1 ? 's' : ''} (${gerants.length})`)
  }

  return { fields, found, text }
}

export { FORMES }
