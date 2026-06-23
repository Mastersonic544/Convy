// ─────────────────────────────────────────────────────────────────────────────
// Convention-cadre — boilerplate transcribed VERBATIM from
// /source-docs/convention-cadre.pdf (Art. 1–12). Only the §3 variable fields are
// interpolated (client identity block, gérant, dates, logos). SINE's identity and
// all article text are fixed.
// ─────────────────────────────────────────────────────────────────────────────
import { sineConfig, formatDateFR } from '../data/sineConfig.js'
import { COLORS, PAGE_SIZE, p, heading, bullets, colorBar, footerBar, baseStyles, cadreDefaultStyle } from './shared.js'

const DOC_TITLE = 'Convention- cadre de prestation de services en Gestion des Déchets'

function clientLine(company) {
  const sigle = (company.sigle || '').trim()
  const rs = (company.raisonSociale || '').trim()
  return sigle ? `La société « ${sigle} » (${rs})` : `La société « ${rs} »`
}

export function buildCadre(company, assets = {}) {
  const { sineLogo, clientLogo } = assets
  const s = sineConfig.prestataire

  const cover = [
    colorBar(COLORS.greenDark, 8),
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              border: [false, false, false, false],
              stack: [
                { text: 'Convention- cadre', font: 'Trebuchet', bold: true, fontSize: 26, color: COLORS.green },
                { text: 'de prestation de services en', font: 'Trebuchet', fontSize: 13, color: COLORS.ink, margin: [0, 2, 0, 0] },
                { text: 'Gestion des Déchets', font: 'Trebuchet', bold: true, fontSize: 26, color: COLORS.green },
                { text: sineConfig.prestataire.slogan, font: 'Trebuchet', italics: true, bold: true, fontSize: 16, color: COLORS.slogan, margin: [0, 8, 0, 0] },
              ],
            },
          ],
        ],
      },
      layout: { fillColor: () => COLORS.band, defaultBorder: false, paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 12, paddingBottom: () => 12 },
      margin: [0, 0, 0, 12],
    },
    { text: 'Entre :', font: 'Trebuchet', italics: true, bold: true, fontSize: 13, color: COLORS.ink, margin: [0, 0, 0, 8] },
    {
      columns: [
        {
          width: '*',
          stack: [
            { text: 'Prestataire :', bold: true, margin: [0, 0, 0, 2] },
            { text: s.raisonSociale },
            { text: s.adresse },
            { text: `Matricule fiscal : ${s.matriculeFiscal}` },
          ],
        },
        sineLogo ? { image: sineLogo, fit: [120, 60], width: 130, alignment: 'right' } : { text: '', width: 130 },
      ],
      columnGap: 10,
      margin: [0, 0, 0, 10],
    },
    {
      columns: [
        {
          width: '*',
          stack: [
            { text: 'Client :', bold: true, margin: [0, 0, 0, 2] },
            { text: clientLine(company) },
            { text: company.adresse || '' },
            { text: `Matricule fiscal : ${company.matriculeFiscal || ''}` },
          ],
        },
        clientLogo ? { image: clientLogo, fit: [80, 60], width: 90, alignment: 'right' } : { text: '', width: 90 },
      ],
      columnGap: 10,
      margin: [0, 0, 0, 6],
    },
  ]

  const preambule = [
    heading('Préambule'),
    p('SINE est un acteur majeur de l’économie circulaire, proposant « une solution RSE complète en circuit court : de la collecte à la valorisation/gestion des produits ». Fidèle à son slogan « SINE, votre partenaire écologique », SINE met son expertise et ses autorisations réglementaires au service d’une gestion durable des déchets. La présente convention-cadre formalise ce partenariat écologique et durable entre SINE et le Client pour la fourniture de prestations de gestion des déchets.'),
    p('Engagée dans la transition verte, SINE se positionne comme un partenaire stratégique pour ses clients en leur offrant une expertise unique en matière de conformité environnementale, traçabilité, accompagnement réglementaire et valorisation durable des ressources.'),
  ]

  const art1 = [
    heading('Article 1 – Objet'),
    p('SINE propose une « solution de valorisation complète » en tant qu’interlocuteur unique pour l’ensemble de la chaîne de tri. En conséquence, la présente convention-cadre a pour objet de définir les conditions générales régissant la fourniture par SINE au Client de prestations de gestion des déchets et de services écologiques. Ces prestations peuvent être proposées sous forme de solutions clé en main ou modulaires, adaptées aux besoins évolutifs du Client. (entreprises privées, ONG, collectivités locales, services publics).'),
    p('Les prestations comprennent notamment (voir avenants détaillés) :'),
    bullets([
      { text: [{ text: 'Collecte de DAOM (déchets assimilables aux ordures ménagères)', bold: true }, ' : prise en charge des déchets inorganiques non dangereux de type ménager (restes et mâchefers, cartons souillés, papiers, textiles légers, etc.).'] },
      { text: [{ text: 'Collecte et valorisation de déchets recyclables', bold: true }, ' : collecte séparée des matières recyclables (papier, carton, plastiques, métaux, verre, bois, textiles, etc.) et acheminement vers les filières adaptées.'] },
      { text: [{ text: 'Formation et sensibilisation', bold: true }, ' : actions de formation et de communication pour le personnel du Client, notamment via le programme « Éco-Points » (détaillé en annexe) pour encourager les bonnes pratiques de tri et d’écologie.'] },
      { text: [{ text: 'Prestations écologiques et environnementales', bold: true }, ' : services complémentaires (nettoyage écologique, eco-solutions, compostage, ateliers RSE, etc.) selon les besoins du Client.'] },
      { text: [{ text: 'Assistance et traçabilité réglementaire', bold: true }, ' : tenue du registre des déchets, préparation des bordereaux et déclarations obligatoires, fourniture d’outils de suivi (digitaux ou physiques) pour assurer la traçabilité totale.'] },
      { text: [{ text: 'Assistance à la gestion de quelques déchets dangereux', bold: true }, ' : prise en charge, via avenant spécialisé, de certaines catégories de déchets dangereux (solvants, peintures, piles, déchets médicaux, etc.) par des filières agréées, avec recours à un sous-traitant agréé si nécessaire.'] },
    ]),
    p([{ text: 'Chaque prestation fait l’objet d’un ', decoration: 'underline' }, { text: 'avenant spécifique', bold: true, decoration: 'underline' }, { text: ', précisant son périmètre, ses modalités et sa tarification.', decoration: 'underline' }]),
  ]

  const art2 = [
    heading('Article 2 – Durée et renouvellement'),
    p('La présente convention est conclue pour une durée ferme de trois (3) ans à compter de sa date de signature. Elle est renouvelable par tacite reconduction pour des périodes successives de trois (3) ans, sauf dénonciation par l’une ou l’autre des parties au moins trois (3) mois avant l’échéance par lettre recommandée avec accusé de réception. Passé ce délai, la convention sera réputée reconduite aux mêmes conditions. Chaque partie peut toutefois résilier de plein droit le contrat en cas de manquement grave de l’autre partie.'),
  ]

  const art3 = [
    heading('Article 3 – Obligations de SINE (Prestations)'),
    p('Conformément aux obligations environnementales, le producteur de déchets (ici le Client) reste responsable de leur gestion jusqu’à l’élimination ou la valorisation finale et doit s’assurer que SINE est habilité à les prendre en charge. SINE garantit détenir toutes les autorisations réglementaires nécessaires. SINE s’engage à fournir les services suivants :'),
    bullets([
      { text: [{ text: 'Collecte et transport des déchets', bold: true }, ' confiés par le Client vers des installations agréées.'] },
      { text: [{ text: 'Stockage et valorisation', bold: true }, ' : tri sur site si nécessaire, séparation des matières recyclables, recyclage ou réemploi des matériaux, et traitement des déchets ultimes selon la hiérarchie des modes de traitement. SINE assure l’acheminement de plus de 9 types de déchets et matières recyclables vers les filières appropriées.'] },
      { text: [{ text: 'Programme de formation « Éco-Points »', bold: true }, ' (le cas échéant) : sessions de formation et de sensibilisation à la gestion durable des déchets et au développement durable, avec attribution de points ou récompenses pour les comportements vertueux. Les modalités détaillées figurent en annexe si le Client adhère au programme.'] },
      { text: [{ text: 'Assistance réglementaire', bold: true }, ' : tenue et remise des registres de traçabilité des déchets, préparation des bordereaux ou déclarations officiels (ANGed, Communes, etc.), et suivi des obligations déclaratives. SINE informe régulièrement le Client de l’évolution des réglementations applicables.'] },
      { text: [{ text: 'Suivi et reporting', bold: true }, ' : remise au Client de rapports réguliers (volumes collectés, taux de recyclage, indicateurs RSE, etc.) et possibilité de visites d’audit sur site pour vérifier la gestion des déchets.'] },
    ]),
    p('SINE mobilisera son savoir-faire et son personnel qualifié pour exécuter ces prestations conformément aux normes environnementales et de sécurité en vigueur.'),
    p('En cas de manquement avéré de SINE à ses obligations contractuelles, le Client se réserve le droit de suspendre la remise de nouveaux déchets jusqu’à la correction complète de la défaillance constatée.'),
  ]

  const art4 = [
    heading('Article 4 – Obligations du Client'),
    p('Le Client s’engage à collaborer activement avec SINE pour permettre l’exécution correcte des prestations :'),
    bullets([
      { text: [{ text: 'Tri et mise à disposition des déchets', bold: true }, ' : le Client trie ses déchets selon les catégories définies (DAOM, recyclables, dangereux) et les met à disposition de SINE aux lieux et moments convenus (points de collecte, conteneurs dédiés, etc.). Le Client fournit également les équipements logistiques nécessaires (bennes, conteneurs, sacs, etc.) pour chaque catégorie de déchets. Les déchets recyclables font l’objet d’un tri plus poussé incluant la séparation des différents matériaux tels que le plastique, le carton, l’aluminium, le verre, etc., afin de faciliter leur valorisation dans les filières appropriées.'] },
      { text: [{ text: 'Accès et sécurité', bold: true }, ' : le Client garantit l’accès libre et sécurisé aux sites pour les équipes de SINE et l’informe de tout danger spécifique (produits inflammables, accès difficiles, etc.). Il fournit également les équipements de protection nécessaires lors des interventions.'] },
      { text: [{ text: 'Information et volumes', bold: true }, ' : le Client informe SINE de tout changement dans son activité pouvant modifier les types ou volumes de déchets générés. Il communique les quantités remises à chaque collecte pour permettre l’adaptation des moyens (fréquence, nombre de personnels, etc.).'] },
      { text: [{ text: 'Fidélité et exclusivité', bold: true }, ' : le Client accepte de confier exclusivement à SINE la gestion des déchets couverts par ce contrat (DAOM et recyclables) et s’interdit de les confier à un autre prestataire (cf. Article 5).'] },
    ]),
    p('Le Client respecte les consignes données par SINE en matière de tri et de sécurité. À défaut de mise en conformité, SINE pourra suspendre ses services jusqu’à régularisation, sans préjudice de dommages-intérêts.'),
  ]

  const art5 = [
    heading('Article 5 – Clause de fidélité et d’exclusivité*'),
    p('Le Client s’engage expressément à ne pas céder ni vendre à un autre prestataire les déchets valorisables et assimilables concernés par la présente convention. Cette obligation de fidélité protège les efforts d’investissement de SINE et garantit la cohérence du service.'),
    bullets([
      { text: [{ text: 'Exclusivité', bold: true }, ' : le Client confie exclusivement à SINE la gestion de tous ses déchets valorisables et DAOM.'] },
      { text: [{ text: 'Violation', bold: true }, ' : tout manquement à cette clause (vente ou cession non autorisée des déchets concernés) constitue une violation grave du contrat. SINE pourra dans ce cas suspendre immédiatement les prestations et/ou résilier la convention de plein droit après mise en demeure infructueuse, sans préjudice de dommages-intérêts.'] },
    ]),
    { text: '*Cette clause, légitimée par les obligations environnementales, est essentielle pour la loyauté du partenariat écologique.', italics: true, fontSize: 8, color: COLORS.gray, decoration: 'underline', margin: [0, 0, 0, 8] },
  ]

  const art6 = [
    heading('Article 6 – Confidentialité et données*'),
    p('Chaque partie s’engage à garder confidentielles toutes les informations échangées dans le cadre du contrat (données techniques, volumes, procédés, tarifs, etc.). Cette obligation couvre les informations commerciales et techniques et reste en vigueur pendant toute la durée du contrat et deux ans après son échéance. Les informations ne peuvent être communiquées qu’aux personnes ayant besoin de les connaître pour exécuter le contrat (employés, sous-traitants) et sous réserve qu’elles respectent la confidentialité.'),
    { text: '*Cette clause n’empêche pas le respect des obligations légales de déclaration aux autorités compétentes. (par exemple en cas de pollution).', italics: true, fontSize: 8, color: COLORS.gray, decoration: 'underline', margin: [0, 0, 0, 8] },
  ]

  const art7 = [
    heading('Article 7 – Responsabilité et conformité'),
    p('SINE exécute ses prestations dans le cadre d’une obligation de moyens. Sa responsabilité civile couvre les dommages directs causés au Client ou à des tiers pendant l’exécution des services, dans la limite de ses garanties d’assurance. SINE ne peut être tenue responsable des dommages indirects subis par le Client (perte d’exploitation, préjudice d’image, etc.) ni des conséquences d’informations erronées fournies par le Client.'),
    p('Le Client reste responsable de la conformité de ses déchets à la réglementation. Il indemnise SINE de tout dommage résultant d’omissions ou d’erreurs de sa part.'),
  ]

  const art8 = [
    heading('Article 8 – Modifications et avenants'),
    p('Aucune modification du présent contrat n’est valable sans avenant écrit signé par les deux parties.'),
    bullets([
      { text: [{ text: 'Avenants écrits', bold: true }, ' : toute prestation supplémentaire fera l’objet d’un avenant distinct précisant son objet, sa durée et sa tarification.'] },
      { text: [{ text: 'Programme « Éco-Points »', bold: true }, ' : l’adhésion au programme de formation et de récompenses « Éco-Points » n’est effective qu’après signature d’un avenant spécifique le cas échéant.'] },
      { text: [{ text: 'Primauté des avenants', bold: true }, ' : chaque avenant signé prévaut sur toute disposition antérieure contraire du contrat-cadre.'] },
    ]),
    p('Chaque avenant ainsi signé fait partie intégrante du contrat.'),
  ]

  const art9 = [
    heading('Article 9 – Cession et sous-traitance'),
    p('Aucune des parties ne peut céder ou transférer ses droits et obligations issus du présent contrat sans l’accord écrit de l’autre partie. SINE peut toutefois recourir à des sous-traitants agréés (transporteurs, centres de traitement, etc.) pour exécuter tout ou partie des prestations, sans que cela ne l’exonère de sa responsabilité. Le Client ne peut sous-traiter ni revendre à un tiers les services couverts par ce contrat.'),
  ]

  const art10 = [
    heading('Article 10 – Résiliation'),
    p('Le présent contrat pourra être résilié de plein droit trente (30) jours après mise en demeure en cas de manquement grave d’une partie à ses obligations (non-paiement persistant, violation de la clause d’exclusivité, exécution défaillante, etc.).'),
    bullets([
      { text: [{ text: 'Manquement grave', bold: true }, ' : en cas de manquement grave (non-paiement, non-respect de l’exclusivité, etc.), le contrat pourra être résilié après mise en demeure restée sans effet pendant 30 jours.'] },
      { text: [{ text: 'Force majeure', bold: true }, ' : en cas de force majeure rendant impossible l’exécution des obligations, les engagements des parties sont suspendus ou adaptés d’un commun accord. Faute d’accord, le contrat pourra être résilié sans indemnité.'] },
    ]),
    p('En tout état de cause, à l’échéance ou à la résiliation, le Client paye les prestations exécutées jusqu’alors, et SINE remet au Client l’ensemble des documents relatifs à la gestion de ses déchets (rapports, certificats de recyclage, bordereaux).'),
  ]

  const art11 = [
    heading('Article 11 – Suspension exceptionnelle et annulation administrative'),
    p('En cas de non-respect prolongé des engagements du Client relatifs à la collecte des produits valorisables (article 4), et notamment :'),
    bullets([
      'L’arrêt total ou injustifié de la mise à disposition des déchets valorisables pour une durée de plus de deux (2) mois consécutifs,',
      'Ou le non-respect manifeste et répété des dispositions prévues à l’article 5 (clause d’exclusivité et de fidélisation),',
    ]),
    p('La présente convention pourra être résiliée de plein droit, sans mise en demeure préalable, avec information officielle des autorités compétentes : l’Agence Nationale de Protection de l’Environnement (ANPE), l’Agence Nationale de Gestion des Déchets (ANGed), les services municipaux concernés et la Garde nationale de la zone d’intervention.'),
    { text: 'Cette mesure vise à assurer le respect des obligations environnementales, prévenir les détournements illicites de déchets, et garantir la traçabilité réglementaire.', decoration: 'underline', style: 'body' },
  ]

  const art12 = [
    heading('Article 12 – Loi applicable et litiges'),
    p('Le présent contrat est régi par le droit tunisien. En cas de litige, les parties s’efforceront de trouver une solution amiable. Si aucun accord n’est trouvé dans les 60 jours suivant la notification du différend, le litige sera porté devant les tribunaux compétents de Tunis.'),
    p('Les notifications (mise en demeure, résiliation, etc.) doivent être faites par écrit (courrier recommandé ou équivalent) aux adresses indiquées en tête du présent document. Cette clause de juridiction n’exclut pas le recours à l’arbitrage auprès du Conseil des arbitrages internationaux CCA du Nord Afrique ou à toute autre procédure consensuelle de règlement des différends.'),
  ]

  // Keep the whole closing block together so the green separator + "Fait à …" +
  // signatures never split across pages (matches the source layout).
  const signature = [
    {
      unbreakable: true,
      stack: [
        colorBar(COLORS.green, 10),
        { text: `Fait à ${sineConfig.lieuSignature}, le ${formatDateFR(company.dateSignature)} en Trois exemplaires originaux,`, margin: [0, 14, 0, 14] },
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'Pour SINE :', margin: [0, 0, 0, 6] },
                sineLogo ? { image: sineLogo, fit: [110, 50] } : { text: '' },
              ],
            },
            {
              width: '*',
              stack: [
                { text: 'Pour le Client :', margin: [0, 0, 0, 6] },
                clientLogo ? { image: clientLogo, fit: [70, 50] } : { text: '' },
              ],
            },
          ],
          columnGap: 20,
        },
      ],
    },
  ]

  const content = [
    ...cover,
    ...preambule,
    ...art1,
    ...art2,
    ...art3,
    ...art4,
    ...art5,
    ...art6,
    ...art7,
    ...art8,
    ...art9,
    ...art10,
    ...art11,
    ...art12,
    ...signature,
  ]

  return {
    pageSize: PAGE_SIZE,
    pageMargins: [40, 40, 40, 50],
    info: { title: `Convention-cadre — ${company.raisonSociale || ''}`.trim() },
    footer: footerBar(DOC_TITLE),
    defaultStyle: cadreDefaultStyle,
    styles: baseStyles,
    content,
  }
}

// In-flow content (for the merged/combined PDF).
export function cadreFlowing(company, assets = {}) {
  return buildCadre(company, assets).content
}
