// ─────────────────────────────────────────────────────────────────────────────
// Avenant « POUR LA GESTION DES DECHETS RECYCLABLES » (valorisables).
// Boilerplate transcribed VERBATIM from /source-docs/avenant-valorisable.pdf.
// Interpolated: client identity, gérant, dates, logos, and the Art. 9 financial
// selection (chosen option + validity period).
// ─────────────────────────────────────────────────────────────────────────────
import { sineConfig } from '../data/sineConfig.js'
import { COLORS, PAGE_SIZE, p, headingPlain, bullets, footerBar, avenantHeader, avenantHeaderBlock, avenantStyles, avenantDefaultStyle } from './shared.js'
import { partiesBlock, entreeEnVigueur, signatureBlock, checkBox } from './avenantCommon.js'

const cfg = sineConfig.valorisable
const DOC_TITLE = 'Avenant — Gestion des déchets recyclables'

function art9Table(company) {
  const chosen = Number(company.optionChoisie) || 1
  const period = company.periodeValidite || cfg.periodeValiditeDefaut

  const validationCell = (id) =>
    id === chosen
      ? { stack: [{ ...checkBox(), alignment: 'center' }, { text: period, alignment: 'center', fontSize: 11, margin: [0, 6, 0, 0] }], margin: [0, 6, 0, 4] }
      : { text: '' }

  const modaliteCell = (opt) => ({
    text: opt.runs
      ? [{ text: `${opt.id}. `, bold: true }, ...opt.runs]
      : [{ text: `${opt.id}. ${opt.titre} : `, bold: true }, opt.texte],
    fontSize: 11,
    lineHeight: 1.15,
    alignment: 'justify',
  })

  const body = [
    [
      { text: 'Validation\n(avec période)*', bold: true },
      { text: 'Modalités financières', bold: true },
    ],
    ...cfg.options.map((opt) => [validationCell(opt.id), modaliteCell(opt)]),
  ]

  return {
    table: { headerRows: 1, widths: [95, '*'], body },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => '#000000',
      vLineColor: () => '#000000',
      paddingLeft: () => 6,
      paddingRight: () => 6,
      paddingTop: () => 6,
      paddingBottom: () => 6,
    },
    margin: [0, 4, 0, 6],
  }
}

export function buildAvenantValorisable(company, assets = {}) {
  const { sineLogo, clientLogo } = assets

  const half = Math.ceil(cfg.typesProduits.length / 2)
  const colA = cfg.typesProduits.slice(0, half)
  const colB = cfg.typesProduits.slice(half)

  return {
    pageSize: PAGE_SIZE,
    pageMargins: [40, 105, 40, 40],
    info: { title: `Avenant valorisable — ${company.raisonSociale || ''}`.trim() },
    header: avenantHeader({ sineLogo, clientLogo, subtitle: cfg.titreDocument }),
    footer: footerBar(DOC_TITLE),
    defaultStyle: avenantDefaultStyle,
    styles: avenantStyles,
    content: [
      ...partiesBlock(company),

      headingPlain('ARTICLE 1 : OBJET'),
      p('Cet avenant précise les conditions de collecte, tri, transport et valorisation des déchets valorisables de l’organisme, dans le cadre et pour la durée de la Convention-cadre.'),
      p([
        'Le présent avenant a pour objet de fixer les conditions et les modalités dans lesquelles « la société » assistera ',
        { text: 'la gestion des déchets valorisables', bold: true },
        ' conformément à ses autorisations en vigueurs auprès de « l’organisme ».',
      ]),

      headingPlain('ARTICLE 2 : DUREE'),
      bullets([
        { text: [{ text: 'Cadre général : ', bold: true }, 'la présente prestation est couverte pendant la période de validité de la Convention-cadre (3 ans renouvelables).'] },
        { text: [{ text: 'Durée spécifique : ', bold: true }, 'toutefois, la durée d’application de ce seul avenant pourra être ajustée — à la hausse ou à la baisse — par simple accord écrit entre les parties (par échange d’e-mails ou signature d’un avenant de modification).'] },
      ]),
      p([
        'Le présent avenant sera ',
        { text: 'directement annulée', bold: true },
        ' avec un ',
        { text: 'avis d’information aux autorités compétentes', bold: true },
        ' (ANPE, ANGed, Municipalité et Garde Nationaux de la zone d’intervention) en cas du non collecte de produits valorisables pour ',
        { text: '2 mois', bold: true },
        ' ou du non-respect de l’article 6.',
      ]),

      headingPlain('ARTICLE 3 : OBLIGATIONS DE « LA SOCIETE »'),
      p('« La société » s’engage par Le présent avenant à :'),
      {
        ol: [
          { text: ['Valoriser les archives et les déchets recyclables énumérés dans l’article 7, par ses propres moyens ou à travers ses collaborateurs, dans la semaine ouvrable qui suit leur prise en charge et de ', { text: 'ne permettre, en aucun cas, à les utiliser avant recyclage', bold: true }, '.'] },
          { text: [{ text: 'Ne permettre à personne', bold: true }, ', même au sein de ses propres structures, à prendre connaissance, du contenu des déchets qui lui seront confiés en vue de leur destruction et recyclage.'] },
          { text: ['Accepter les déchets dégagés ', { text: 'de façon périodique', bold: true }, ' et suite à chaque livraison faite par les services de « l’organisme ».'] },
        ],
        style: 'body',
        margin: [0, 0, 0, 8],
      },
      p([
        '« La société » demeure ',
        { text: 'le seul responsable', bold: true },
        ' envers l’agence Nationale de protection de l’environnement (',
        { text: 'ANPE', bold: true },
        ') ou toute autre administration ou autorité du sort réservé des déchets valorisables livrés par « l’organisme » dans le cadre de la présente convention.',
      ]),
      p([
        '« La société » s’engage à mettre à disposition de « l’organisme » ',
        { text: 'les quittances de réception des déchets valorisables', bold: true },
        ' ainsi que les autorisations de l’agence Nationale de gestion des déchets (',
        { text: 'ANGED', bold: true },
        ')ou toute autre administration ou autorité pour la gestion des différents types de produits livrés dans le cadre de la présente convention.',
      ]),
      p([
        '« La société » s’engage à mettre à disposition de « l’organisme » ',
        { text: 'les PV de destruction des archives', bold: true },
        ' ainsi que l’autorisation de l’Instance Nationale de Protection des Données Personnelles (',
        { text: 'INPDP', bold: true },
        ').',
      ]),
      p([
        '« La société » s’engage à permettre à un représentant de « l’organisme », sur simple demande, de visiter ses sites, de ',
        { text: 'prendre connaissance', bold: true },
        ' des installations et des procédés utilisés et de ',
        { text: 'vérifier l’accomplissement', bold: true },
        ' des obligations découlant de la présente convention.',
      ]),

      headingPlain('ARTICLE 4 : OBLIGATIONS DE « L’ORGANISME »'),
      p([
        '« L’organisme » s’engage à ',
        { text: 'désigner un vis-à-vis', bold: true },
        ' qui sera l’interlocuteur de « la société » pour l’exécution des termes de la présente convention. Il mettra à la disposition de « la société » les ',
        { text: 'lots triés des déchets valorisables', bold: true },
        ' et indiquera, régulièrement les périodes de livraison.',
      ]),

      headingPlain('ARTICLE 5 : MODALITES PRATIQUES'),
      p([
        'Avant la réception de chaque lot d’archives et/ou de déchets valorisables, il sera établi un ',
        { text: 'bon de livraison', bold: true },
        ' indiquant ',
        { text: 'l’identification', bold: true },
        ' du produit, la matricule du véhicule, la ',
        { text: 'date', bold: true },
        ' d’enlèvement, la ',
        { text: 'nature', bold: true },
        ' des déchets, ainsi que leur ',
        { text: 'poids', bold: true },
        '. L’original du bon de livraison est délivré au représentant de « l’organisme » qui sera présent sur place.',
      ]),

      headingPlain('ARTICLE 6 : Exclusivité'),
      p('« L’organisme » s’engage à céder ses archives et déchets valorisables exclusivement à « la société » et à ne pas l’obliger à les léguer ou les transférer à des tiers.'),

      headingPlain('ARTICLE 7 : TYPES DES PODUITS'),
      p('Les déchets valorisables objet de cet avenant sont essentiellement les produits suivant :'),
      {
        columns: [
          { width: '*', ul: colA, style: 'body' },
          { width: '*', ul: colB, style: 'body' },
        ],
        columnGap: 16,
        margin: [0, 0, 0, 8],
      },
      p('Tout autre produit sera sujet de discussion et de négociation considérant les paramètres d’évaluations tel que Quantité, fréquence, propreté, triage …'),
      p(sineConfig.lieuPesage),

      // Keep Art. 8 + Art. 9 (incl. the financial table) together on one page,
      // as in the source (avoids the table splitting across a page break).
      {
        unbreakable: true,
        stack: [
          ...entreeEnVigueur(),
          headingPlain('ARTICLE 9 – Modalités financières'),
          p('En complément des dispositions sommaires de la Convention-cadre, cet avenant prévoit les options suivantes :'),
          art9Table(company),
          { text: cfg.noteOptions, italics: true, fontSize: 8.5, color: COLORS.gray, margin: [0, 0, 0, 8] },
        ],
      },

      ...signatureBlock(company),
    ],
  }
}

// In-flow content (for the merged/combined PDF): static header band + body.
export function avenantValorisableFlowing(company, assets = {}) {
  const def = buildAvenantValorisable(company, assets)
  return [
    { font: 'Calibri', fontSize: 11, stack: [
      avenantHeaderBlock({ sineLogo: assets.sineLogo, clientLogo: assets.clientLogo, subtitle: cfg.titreDocument }),
      ...def.content,
    ] },
  ]
}
