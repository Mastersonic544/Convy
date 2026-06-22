// ─────────────────────────────────────────────────────────────────────────────
// Avenant « POUR L’ENLEVEMENT DES DECHETS BANALS - DAOM » (non valorisables).
// Boilerplate transcribed VERBATIM from /source-docs/avenant-non-valorisable.pdf.
// Interpolated: client identity, gérant, dates, logos, and the Art. 9 tarif/voyage.
// ─────────────────────────────────────────────────────────────────────────────
import { sineConfig } from '../data/sineConfig.js'
import { COLORS, PAGE_SIZE, p, headingPlain, bullets, footerBar, avenantHeader, avenantHeaderBlock, avenantStyles, avenantDefaultStyle } from './shared.js'
import { partiesBlock, entreeEnVigueur, signatureBlock } from './avenantCommon.js'

const cfg = sineConfig.nonValorisable
const DOC_TITLE = 'Avenant — Enlèvement des déchets banals (DAOM)'

export function buildAvenantNonValorisable(company, assets = {}) {
  const { sineLogo, clientLogo } = assets
  const tarif = company.tarifVoyage || cfg.tarifVoyageDefaut

  return {
    pageSize: PAGE_SIZE,
    pageMargins: [40, 105, 40, 40],
    info: { title: `Avenant non-valorisable (DAOM) — ${company.raisonSociale || ''}`.trim() },
    header: avenantHeader({ sineLogo, clientLogo, subtitle: cfg.titreDocument }),
    footer: footerBar(DOC_TITLE),
    defaultStyle: avenantDefaultStyle,
    styles: avenantStyles,
    content: [
      ...partiesBlock(company),

      headingPlain('ARTICLE 1 : OBJET'),
      p('Le présent Avenant a pour objet de définir et fixer les modalités et les conditions de l’intervention de « La société » pour la réalisation des actions d’enlèvement et du transport des déchets banals vers des locaux de traitement agrées par l’ANGED.'),
      p('Les déchets à traiter sont des déchets non dangereux recyclables ou non de type DAOM ou tout autres produits conformément aux autorisations présentées par le « La société ».'),

      headingPlain('ARTICLE 2 : DUREE'),
      bullets([
        { text: [{ text: 'Cadre général : ', bold: true }, 'la présente prestation est couverte pendant la période de validité de la Convention-cadre (3 ans renouvelables).'] },
        { text: [{ text: 'Durée spécifique : ', bold: true }, 'toutefois, la durée d’application de ce seul avenant pourra être ajustée — à la hausse ou à la baisse — par simple accord écrit entre les parties (par échange d’e-mails ou signature d’un avenant de modification).'] },
      ]),
      p([
        'Le présent avenant sera ',
        { text: 'directement annulé', bold: true },
        ' avec un ',
        { text: 'avis d’information aux autorités compétentes', bold: true },
        ' (ANPE, ANGed, Municipalité et Garde Nationaux de la zone d’intervention) en cas du non collecte de produits valorisables pour ',
        { text: '2 mois', bold: true },
        ' ou du non-respect de l’article 6.',
      ]),

      headingPlain('ARTICLE 3 : OBLIGATIONS DE « LA SOCIETE »'),
      p([
        '« La société » s’engage de respecter le planning d’intervention qui sera réalisé avec une fréquence ',
        { text: 'bimensuelle', bold: true },
        ' et ',
        { text: 'en cas de besoin', bold: true },
        ' (demande envoyée par « L’organisme »).',
      ]),
      p('« La société » s’engage à maintenir la propreté de la zone après chaque intervention d’enlèvement des déchets.'),
      p('« La société » s’engage à respecter les exigences réglementaires et les consignes internes de « L’organisme » en terme de sécurité santé au travail et environnement durant l’exécution de la prestation.'),
      p('Le « La société » s’engage de respecter les exigences décrites au niveau du cahier des charges avec l’ANGED durant l’enlèvement et le transport des déchets.'),

      headingPlain('ARTICLE 4 : OBLIGATIONS DE « L’ORGANISME »'),
      p('« L’organisme » est tenu à faciliter l’accès dans ses locaux à « La société » afin de réaliser la prestation d’enlèvement et de transport des déchets dans les meilleures conditions.'),
      p('« L’organisme » s’engage que les déchets collectés seront accessibles à « La société » afin de faciliter l’action d’enlèvement des déchets.'),
      p('« L’organisme » se réserve le droit d’inspecter à tout moment le déroulement des opérations de prestation afin de s’assurer du respect du planning prévu et de l’efficacité du système mis en place par « La société ».'),
      p('« L’organisme » s’engage à notifier par écrit à « La société » toute défaillance constatée ou réclamation jugée pertinente.'),

      headingPlain('ARTICLE 5 : MODALITES PRATIQUES'),
      p([
        'Avant la réception de chaque lot de déchets non-valorisables, il sera établi un ',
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
      p('« L’organisme » s’engage à collaborer exclusivement avec « la société » et à ne pas faire appel à des tiers.'),

      headingPlain('ARTICLE 7 : TYPES DES PODUITS'),
      p(cfg.typesProduits),
      p('Tout autre produit sera sujet de discussion et de négociation considérant les paramètres d’évaluations tel que Quantité, fréquence, propreté, triage …'),
      p(sineConfig.lieuPesage),

      // Keep Art. 8 + Art. 9 together on one page, as in the source.
      {
        unbreakable: true,
        stack: [
          ...entreeEnVigueur(),
          headingPlain('ARTICLE 9 – Modalités financières'),
          p('En complément des dispositions sommaires de la Convention-cadre, cet avenant prévoit les options suivantes :'),
          p('Les prix de la gestion des déchets inertes non dangereux et non valorisables objet de la présente convention sont fixés selon un accord commun entre les parties :'),
          bullets([
            { text: ['Tarif : ', tarif, '.'] },
            `Moyens affectés : ${cfg.moyensAffectes}`,
            'Conditions :',
          ]),
          {
            ul: cfg.conditionsDefaut,
            style: 'body',
            margin: [20, 0, 0, 8],
            type: 'dash',
          },
          { text: cfg.noteFinanciere, margin: [0, 0, 0, 8], style: 'body' },
        ],
      },

      ...signatureBlock(company),
    ],
  }
}

// In-flow content (for the merged/combined PDF): static header band + body.
export function avenantNonValorisableFlowing(company, assets = {}) {
  const def = buildAvenantNonValorisable(company, assets)
  return [
    { font: 'Calibri', fontSize: 11, stack: [
      avenantHeaderBlock({ sineLogo: assets.sineLogo, clientLogo: assets.clientLogo, subtitle: cfg.titreDocument }),
      ...def.content,
    ] },
  ]
}
