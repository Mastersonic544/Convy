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

- **Saisie + aperçu en direct** : formulaire + logo → aperçu PDF en direct →
  téléchargement (document complet fusionné, ou cadre / avenants séparés).
- **Pré-remplissage automatique depuis un document RNE** (100 % local) :
  déposez un PDF, une image/scan, un Word ou un Excel — le texte est extrait
  (avec OCR si besoin), **seul le français est conservé** (les RNE bilingues
  arabe/français sont gérés), et les champs (matricule / identifiant unique,
  forme juridique, raison sociale, adresse, gérant·e·s) sont remplis pour
  vérification.
- **Mode mobile en 3 étapes** : 1) photographier le RNE (caméra), 2) recadrer le
  logo directement sur la photo, 3) vérifier les données auto-remplies et générer.
- **Intake logo** : PNG / JPG / JFIF / WEBP + captures collées (Ctrl+V),
  rognage automatique des bords, recadrage tactile, mise à l'échelle.
- **Validation** du matricule fiscal / RNE (`7 chiffres + lettre / code /
  catégorie / établissement`, ex. `1337837/P/A/M/000`).
- **Gérants multiples** (co-gérants) avec accord grammatical automatique.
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

`public/sine-logo.png` est le logo officiel SINE. Pour le remplacer, déposez le
nouveau fichier et, si le nom/format change, mettez à jour
`sineConfig.prestataire.logoPath` dans `src/data/sineConfig.js`.

### Polices

Couleurs, mise en page, marges, bandeaux verts et tableau de l'Article 9 sont
calqués sur les PDF de référence. Couleurs échantillonnées : vert foncé `#385723`
(titres, barres, pied de page), vert moyen `#538135` (slogan), vert pâle
`#E2F0D9` (bandeaux).

**Typographie — note importante.** Les documents sources (Word) utilisent
Verdana/Trebuchet MS (cadre) et Calibri/Century Gothic (avenants). Le moteur PDF
côté navigateur (**pdfmake**) ne peut PAS embarquer ces polices Office : son
fontkit se bloque dessus (boucle infinie qui figerait l'aperçu et le
téléchargement). L'application web rend donc avec **Roboto** (fiable, accents
français complets) ; seule la fonte diffère du document source, pas la structure.

Le rendu **avec les polices exactes** reste produit hors-ligne par
`scripts/render.mjs` (imprimeur Node de pdfmake, fontkit complet) — utile pour
archivage/comparaison. Les TTF Office sont dans `public/fonts/` et le drapeau
`EMBED_OFFICE_FONTS` (dans `src/services/fontService.js`) permettra de les
réactiver côté navigateur si une future version de pdfmake corrige ce blocage.

### Vérification de fidélité

`scripts/render.mjs` régénère les 3 documents (données MGS) via le moteur pdfmake
côté Node, pour les comparer aux références de `/REFS`. Lancer : `node
scripts/render.mjs` (sortie dans `scripts/_work/`, non versionnée).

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
