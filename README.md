# Conventiontly

Générateur **100 % client-side** des documents de convention de **SINE — Société de
l'Investissement en Écologie** : la **Convention-cadre** et ses **avenants**
(déchets *valorisables* et/ou *non valorisables / DAOM*), produits en **PDF A4
prêt à imprimer** à partir des coordonnées d'une entreprise et de son logo.

- **Aucun backend, aucune API, aucune base de données.** Tout le traitement
  (génération PDF, recadrage du logo, analyse CSV) se fait dans le navigateur.
  Les données entreprise **ne quittent jamais l'appareil** (privacy by design).
- Persistance locale via `localStorage` uniquement (entreprises enregistrées).
- Déployable comme **SPA statique sur Vercel**.

## Fonctionnalités

- **Mode unitaire** : formulaire + logo → aperçu en direct → téléchargement
  (document complet fusionné, ou cadre / avenants séparés).
- **Mode lot (CSV)** : import d'un CSV d'entreprises, validation par ligne,
  association des logos par nom de fichier, export d'un **PDF fusionné** et/ou
  d'un **ZIP de PDF individuels**. Un **modèle CSV** est téléchargeable.
- **Intake logo** : PNG / JPG / JFIF / WEBP + captures collées (Ctrl+V),
  rognage automatique des bords, recadrage manuel, mise à l'échelle.
- **Validation** du matricule fiscal / RNE (`7 chiffres + lettre / code /
  catégorie / établissement`, ex. `1337837/P/A/M/000`).
- **Entreprises enregistrées** : sauvegarde / rechargement via `localStorage`.

## Pile technique

React + Vite (JS) · **pdfmake** (PDF client-side) · **papaparse** (CSV) ·
**jszip** (archive ZIP) · **Canvas API** (logo). Toute la logique vit dans
`src/controllers` et `src/services` ; React ne gère que l'UI.

## Structure

```
src/
├─ data/sineConfig.js          # identité SINE fixe + valeurs par défaut Article 9
├─ templates/                  # boilerplate transcrit VERBATIM des PDF sources
│  ├─ cadreTemplate.js
│  ├─ avenantValorisableTemplate.js
│  ├─ avenantNonValorisableTemplate.js
│  ├─ avenantCommon.js · shared.js
├─ services/                   # pdfService, logoService, csvService, validationService
├─ controllers/                # conventionController, batchController, storageController
└─ components/                 # CompanyForm, LogoUploader, AvenantOptions,
                               # DocumentPreview, BatchPanel, SavedCompanies
```

> Le texte des articles est **fixe** (transcrit depuis `/source-docs/`). Seuls les
> champs variables (identité du client, gérant, dates, logo, sélections de
> l'Article 9) sont interpolés. L'identité de SINE (MF `1270046/Z/A/M/000`,
> gérante Mme Hanen Louati, Z.I Poudrière 1) ne change jamais.

### Logo SINE

`public/sine-logo.svg` est une **reconstitution** de la marque SINE servant de
substitut. Remplacez ce fichier par le logo officiel (SVG ou PNG) — si vous
utilisez un autre nom/format, mettez à jour `sineConfig.prestataire.logoPath`
dans `src/data/sineConfig.js`.

## Démarrer en local

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build de production

```bash
npm run build    # génère ./dist
npm run preview  # sert ./dist en local pour vérification
```

## Déploiement sur Vercel

L'app est une SPA statique (framework preset **Vite**, dossier de sortie `dist`).
`vercel.json` ajoute la réécriture SPA.

**Option A — CLI :**

```bash
npm i -g vercel
vercel            # déploiement de prévisualisation (suivez les invites)
vercel --prod     # déploiement en production
```

À l'invite de configuration, acceptez les valeurs détectées :
- Framework : **Vite**
- Build command : `npm run build`
- Output directory : `dist`

**Option B — Git / Dashboard :** poussez ce dossier sur GitHub/GitLab, puis sur
[vercel.com](https://vercel.com) → *New Project* → importez le dépôt. Vercel
détecte Vite automatiquement ; aucune variable d'environnement n'est requise.

## Confidentialité

Aucun appel réseau hormis le chargement de l'asset logo embarqué. Aucune donnée
n'est transmise à un serveur ; les entreprises enregistrées restent dans le
`localStorage` du navigateur.
