// ─────────────────────────────────────────────────────────────────────────────
// Fixed SINE identity + immutable boilerplate defaults.
// These values are transcribed from the 3 sample documents in /source-docs/ and
// MUST NOT be edited at runtime (R8 — template integrity). Only the per-company
// fields listed in §3 of the PRD are interpolated by the templates.
// ─────────────────────────────────────────────────────────────────────────────

export const sineConfig = {
  // Prestataire / "la société" — fixed party on every document.
  prestataire: {
    nomCommercial: 'SINE',
    raisonSociale: 'SINE – Société de l’Investissement en Écologie',
    raisonSocialeAvenant: 'SINE (Société de l’Investissement en Ecologie)',
    formeJuridique: 'SARL',
    matriculeFiscal: '1270046/Z/A/M/000',
    adresse: 'Zone Industrielle Poudrière 1 (Rue Newton), Sfax– Tunisie',
    adresseAvenant: 'Zone Industrielle Poudrière 1 (Rue Newton) Sfax',
    civiliteGerant: 'Mme',
    nomGerant: 'Hanen LOUATI',
    slogan: '« SINE, votre partenaire écologique »',
    logoPath: '/sine-logo.png',
  },

  // Lieu de signature (en-tête "Fait à …").
  lieuSignature: 'Sfax',

  // Lieu de pesage commun aux deux avenants (Art. 7).
  lieuPesage:
    'Le pesage des déchets valorisables sera dans les locaux du centre de tri et récupération sis à la zone industrielle Poudrière I à Sfax – Rue 13 août ou dans les locaux et avec la balance de « la société ».',

  // ── Avenant VALORISABLE — Article 9 (modalités financières) ────────────────
  // The 4 options exactly as written in the sample (avenant valorisable, p.3).
  // `periodeValidite` is the per-company "Validation (avec période)" value.
  valorisable: {
    titreDocument: 'POUR LA GESTION DES DECHETS RECYCLABLES',
    periodeValiditeDefaut: '12 mois',
    optionChoisieDefaut: 1,
    // `texte` = plain string (used by the UI). `runs` = pdfmake rich-text with the
    // exact bold/underline emphasis of the source table (used by the PDF). Same words.
    options: [
      {
        id: 1,
        titre: 'Collecte gratuite',
        texte:
          'SINE prend en charge sans facturation la collecte et la valorisation (transport assuré par la société depuis les locaux de l’organisme) si les volumes annuels dans le gouvernorat de Sfax dépassent un seuil défini par ≥ 5 tonnes/an (avec une quantité minimale par voyage de 500 kg)',
        runs: [
          { text: 'Collecte gratuite : ', bold: true },
          'SINE prend en charge ',
          { text: 'sans facturation la collecte et la valorisation', bold: true },
          ' ',
          { text: '(transport assuré par la société depuis les locaux de l’organisme)', decoration: 'underline' },
          ' si les volumes annuels dans le gouvernorat de Sfax dépassent un seuil défini par ',
          { text: '≥ 5 tonnes/an', bold: true },
          ' (avec une quantité minimale par voyage de ',
          { text: '500 kg', bold: true },
          ')',
        ],
      },
      {
        id: 2,
        titre: 'Collecte gratuite',
        texte:
          'SINE prend en charge sans facturation la valorisation (transport assuré par l’organisme vers les locaux de la société)',
        runs: [
          { text: 'Collecte gratuite : ', bold: true },
          'SINE prend en charge ',
          { text: 'sans facturation la valorisation', bold: true },
          ' ',
          { text: '(transport assuré par l’organisme vers les locaux de la société)', decoration: 'underline' },
        ],
      },
      {
        id: 3,
        titre: 'Collecte financée par SINE',
        texte:
          'Pour des volumes importants ≥ 10 tonnes/an, SINE peut proposer une prime de valorisation, c’est-à-dire un montant reversé au Client par tonne collectée.',
        runs: [
          { text: 'Collecte financée par SINE : ', bold: true },
          'Pour des volumes importants ',
          { text: '≥ 10 tonnes/an', bold: true },
          ', SINE peut proposer ',
          { text: 'une prime de valorisation', bold: true },
          ', c’est-à-dire un montant reversé au Client par tonne collectée.',
        ],
      },
      {
        id: 4,
        titre: 'Facturation au Client',
        texte:
          'Pour des volumes < 5 tonnes/an, le Client règle un tarif unitaire de 180 DT HTVA par voyage (700 kg) dans le gouvernorat de Sfax, selon planning établi.',
        runs: [
          { text: 'Facturation au Client : ', bold: true },
          'Pour des volumes ',
          { text: '< 5 tonnes/an', bold: true },
          ', le Client règle un tarif unitaire de 180 DT HTVA par voyage (700 kg) dans le gouvernorat de Sfax, selon planning établi.',
        ],
      },
    ],
    noteOptions:
      'Chaque option est validée pour la période définie lors de la signature de cet avenant et peut être revue annuellement ou semestriellement (en cas échéant).',
    typesProduits: [
      'Déchets en papier (archives …)',
      'Déchets en carton',
      'Déchets en plastiques PET , PE et PP',
      'Déchets en PVC',
      'Déchets en Aluminium et Cuivre',
      'Déchets en Fer',
      'Déchets en coton Propres et trié',
      'Déchets en Bois',
    ],
  },

  // ── Avenant NON-VALORISABLE (DAOM) — Article 9 ─────────────────────────────
  // Defaults exactly as written in the sample (avenant non valorisable, p.3).
  nonValorisable: {
    titreDocument: "POUR L’ENLEVEMENT DES DECHETS BANALS - DAOM",
    tarifVoyageDefaut: '350 DT HTVA/voyage',
    moyensAffectes: 'Matériel roulant, Matériels HSE, Moyens humains.',
    conditionsDefaut: [
      'Minimum 1 voyage par trimestre',
      'Délai maximal de 72h entre la commande et le lancement des prestations.',
      'Poids/Voyage ne dépassant pas 0,7 Tonnes et/ou Volume/Voyage ne dépassant pas 4 m³.',
      'Conditions de paiement : 2 jours après facturation.',
    ],
    noteFinanciere:
      'Cet avenant peut être revue annuellement ou semestriellement (en cas échéant).',
    typesProduits:
      'Les déchets non-valorisables objet de cet avenant sont essentiellement les produits DAOM non organiques.',
  },
}

// Per-company defaults applied to a fresh single-mode form (R1).
export function makeDefaultCompany() {
  const today = todayISO()
  return {
    raisonSociale: '',
    sigle: '',
    formeJuridique: 'SARL',
    matriculeFiscal: '',
    adresse: '',
    gerants: [{ civilite: 'M.', nom: '' }],
    dateConventionCadre: today,
    dateSignature: today,
    logo: null, // PNG dataURL
    avenants: { valorisable: false, nonValorisable: false },
    // Avenant valorisable — Art. 9 selections
    optionChoisie: sineConfig.valorisable.optionChoisieDefaut,
    periodeValidite: sineConfig.valorisable.periodeValiditeDefaut,
    // Avenant non-valorisable — Art. 9 selections
    tarifVoyage: sineConfig.nonValorisable.tarifVoyageDefaut,
  }
}

// Returns the editable gérant list, migrating legacy single-gérant data
// (civiliteGerant/nomGerant) from older saved companies / CSV imports.
export function normalizeGerants(company) {
  if (Array.isArray(company.gerants) && company.gerants.length) return company.gerants
  if (company.nomGerant) return [{ civilite: company.civiliteGerant || 'M.', nom: company.nomGerant }]
  return [{ civilite: 'M.', nom: '' }]
}

// Gérants with a non-empty name, for document interpolation.
export function gerantsForDoc(company) {
  return normalizeGerants(company).filter((g) => (g.nom || '').trim())
}

export function todayISO() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// dd/mm/yyyy — the date format used throughout the source documents.
export function formatDateFR(iso) {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  return `${m[3]}/${m[2]}/${m[1]}`
}
