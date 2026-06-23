// Shared interpolated blocks for both avenants (parties, reference line,
// entrée-en-vigueur, signature). Verbatim wording from the sample avenants; only
// §3 fields are interpolated.
import { sineConfig, formatDateFR, gerantsForDoc } from '../data/sineConfig.js'
import { COLORS, p, headingPlain } from './shared.js'

function organismeDesignation(company) {
  const sigle = (company.sigle || '').trim()
  const rs = (company.raisonSociale || '').trim()
  return sigle ? `La société « ${sigle} » (${rs})` : `La société « ${rs} »`
}

function gerantClause(company) {
  const gerants = gerantsForDoc(company)
  if (gerants.length === 0) return 'représentée par son Gérant'
  const names = gerants.map((g) => `${g.civilite || 'M.'} ${g.nom}`.trim())
  if (gerants.length === 1) {
    // M. → "son Gérant" ; Mme → "sa Gérante"
    const fem = (gerants[0].civilite || '').toLowerCase().startsWith('mme')
    const role = fem ? 'sa Gérante' : 'son Gérant'
    return `représentée par ${role}, ${names[0]}`
  }
  // Plural: "représentée par ses gérants, M. X et Mme Y" (Oxford-style "et" before last).
  const last = names[names.length - 1]
  const head = names.slice(0, -1).join(', ')
  return `représentée par ses gérants, ${head} et ${last}`
}

export function partiesBlock(company) {
  const s = sineConfig.prestataire
  const forme = company.formeJuridique || 'SARL'
  return [
    { text: 'Entre,', bold: true, margin: [0, 4, 0, 6] },
    {
      style: 'body',
      text: [
        { text: `${organismeDesignation(company)}`, bold: true },
        `, ${forme}, Matricule fiscal n°${company.matriculeFiscal || ''}, sise ${company.adresse || ''}, ${gerantClause(company)} ; ci-après dénommée `,
        { text: 'l’organisme.', bold: true },
      ],
    },
    { text: 'D’une part,', bold: true, alignment: 'right', margin: [0, 0, 0, 8] },
    { text: 'Et,', bold: true, margin: [0, 0, 0, 6] },
    {
      style: 'body',
      text: [
        { text: 'La société SINE (Société de l’Investissement en Ecologie)', bold: true },
        `, ${s.formeJuridique}, Matricule fiscal n° ${s.matriculeFiscal}, sise ${s.adresseAvenant}, représentée par sa gérante ${s.civiliteGerant}. ${s.nomGerant} ; ci-après dénommée `,
        { text: 'la société', bold: true },
        '.',
      ],
    },
    { text: 'D’autre part,', bold: true, alignment: 'right', margin: [0, 0, 0, 10] },
    {
      text: `En référence à la Convention-cadre signée le ${formatDateFR(company.dateConventionCadre)},`,
      bold: true,
      decoration: 'underline',
      margin: [0, 0, 0, 2],
    },
    { text: 'IL A ETE ARRETE ET CONVENU CE QUI SUIT :', bold: true, margin: [0, 0, 0, 8] },
  ]
}

export function entreeEnVigueur() {
  return [
    headingPlain('ARTICLE 8 : ENTREE EN VIGUEUR'),
    p('Le présent avenant entre en vigueur dès sa signature par les deux parties.'),
  ]
}

export function signatureBlock(company) {
  // Unbreakable so the closing/signature lines stay together on one page.
  return [
    {
      unbreakable: true,
      stack: [
        { text: `Fait à ${sineConfig.lieuSignature}, le ${formatDateFR(company.dateSignature)}, en autant d’exemplaires que de droit.`, bold: true, margin: [0, 18, 0, 16] },
        { text: 'Pour « L’ORGANISME » (Nom, Cachet & signature)', bold: true, margin: [0, 0, 0, 40] },
        { text: 'POUR « LA SOCIETE » (Nom, Cachet &signature)', bold: true },
      ],
    },
  ]
}

// A small ✓ checkbox (drawn) used in the Art. 9 valorisable table.
export function checkBox() {
  return {
    canvas: [
      { type: 'rect', x: 0, y: 0, w: 16, h: 16, lineWidth: 1, lineColor: COLORS.ink },
      { type: 'line', x1: 3, y1: 8, x2: 7, y2: 12, lineWidth: 1.6, lineColor: COLORS.ink },
      { type: 'line', x1: 7, y1: 12, x2: 13, y2: 3, lineWidth: 1.6, lineColor: COLORS.ink },
    ],
  }
}
