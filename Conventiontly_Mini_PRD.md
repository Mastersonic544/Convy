# Conventiontly — Mini-PRD

**A sub-product of the SINE ERP Platform** (see parent PRD `SINE_ERP_PRD_v3.md`, module **M15**)
**Type:** Standalone web app — convention-document generation only
**Stack:** React (Vite) + plain-JS controllers/services + **client-side PDF generation** → deploy on **Vercel**
**Version:** 0.1 (Draft)
**Date:** 22 June 2026

---

## 1. Overview & relationship to the platform

Conventiontly is a thin, standalone "carve-out" of the SINE platform's **M15 — Convention Document Generation** module. It does **one job well**: take a client company's details + logo, fill SINE's convention templates (cadre + avenant), and produce a **print-ready PDF**. It is intentionally decoupled from the full ERP (no Firebase, no auth, no ERP modules) so it can ship fast and run as a tiny Vercel-hosted site. Field model and template logic are inherited verbatim from the parent PRD's **§8.1 template field analysis**.

**Why client-side PDF:** generating PDFs in the browser (no server render) means the app is a pure static SPA — Vercel hosts it with zero serverless/LaTeX/LibreOffice complexity, and **no company data ever leaves the user's machine** (a genuine privacy win for Tunisian client data).

---

## 2. Goal & scope

**Goal:** replace the manual "re-type the company block, paste a logo, edit the Word file, export PDF" loop with a form → preview → print-ready PDF, in single and small-batch modes.

**In scope (v0.1):**
- Single-company mode: form + logo upload → live preview → download print-ready PDF(s).
- The 3 templates: **Convention-cadre** (always), **Avenant valorisables**, **Avenant non-valorisables (DAOM)** — generate cadre + one or both avenants.
- Mixed-format logo intake (PNG/JPG/JFIF/WEBP/screenshots) with auto-trim + crop + fit-to-box, all in-browser.
- Small batch mode: CSV of companies → generate all → download a merged PDF and/or a ZIP of individual PDFs.
- Save/reuse entered companies via `localStorage` (no re-keying).

**Out of scope (v0.1) — belongs to the full platform:** OCR/RNE auto-extraction, the 180-PDF bulk *logging* path, multi-tenancy, authentication, server DB, TTN/e-invoicing, the rest of the ERP. (Logo extraction from PDF/DOCX files is out — screenshots/images only.)

---

## 3. Document & field model (from parent §8.1)

**Fixed boilerplate (hard-coded, never changes):** SINE's identity block — *SINE – Société de l'Investissement en Écologie, SARL, MF 1270046/Z/A/M/000, Zone Industrielle Poudrière 1 (Rue Newton), Sfax; gérante Mme Hanen Louati*; SINE logo/branding, headers/footers/pagination, and **all article text** (cadre Art. 1–12; avenant Art. 1–8 + the Art. 9 structure; Art. 7 product lists). **Source of truth = the 3 sample PDFs** the user drops in `/source-docs/` (transcribe their text verbatim into the templates).

**Variable per company (the only inputs):**

| Field | Type | Example |
|---|---|---|
| `raisonSociale` | text | MGS (Menuiserie Générale du Sud) |
| `formeJuridique` | text (default "SARL") | SARL |
| `matriculeFiscal` (the code / RNE) | text, validated | 1337837/P/A/M/000 |
| `adresse` | text | Z.I Poudrière 2, Rue les Éponges P2S3, 3002 Sfax |
| `civiliteGerant` + `nomGerant` | enum (M./Mme) + text | M. / Ahmad Hadrich |
| `dateConventionCadre` | date | 18/05/2026 |
| `dateSignature` ("Fait à Sfax, le") | date | 18/05/2026 |
| `logo` | image upload | (company logo) |
| `avenants` | multiselect | [valorisable] / [non-valorisable] / both |

**Variable per avenant (Article 9 — financial), with defaults from the samples:**
- **Valorisables:** `optionChoisie` ∈ {1,2,3,4} + `periodeValidite` (e.g. "12 mois"). Option texts (defaults): (1) collecte+valorisation gratuite, transport SINE, si ≥5 t/an à Sfax, min 500 kg/voyage; (2) valorisation gratuite, transport organisme; (3) ≥10 t/an, prime de valorisation par tonne; (4) <5 t/an → **180 DT HTVA/voyage (700 kg)**.
- **Non-valorisables (DAOM):** `tarifVoyage` (default **350 DT HTVA/voyage**) + conditions (defaults: min 1 voyage/trimestre, délai 72 h, ≤0.7 T et/ou ≤4 m³, paiement à 2 j). Product type: DAOM non organiques.

All defaults editable in the form; SINE block + boilerplate are not.

---

## 4. Functional requirements

- **R1 (Single form):** Capture all §3 variable fields with sensible defaults (formeJuridique=SARL, dates=today, avenant tariffs pre-filled).
- **R2 (MF validation):** Validate `matriculeFiscal`/RNE shape (7 digits + control letter, then `/code/category/establishment`); warn but don't hard-block on odd input.
- **R3 (Logo intake):** Accept PNG/JPG/JFIF/WEBP + pasted screenshots; **auto-trim surrounding whitespace**, offer a simple crop, resize to fit the template logo box; embed as PNG dataURL. Show a preview.
- **R4 (Live preview):** Render a faithful on-screen preview of the selected document(s) that matches the PDF output.
- **R5 (Generate PDF):** Produce **print-ready A4** PDF(s) — cadre + selected avenant(s) — with correct margins, headers/footers, page numbers; download per document and/or combined.
- **R6 (Batch via CSV):** Upload a CSV (columns = §3 fields + `avenants` + optional `logoFilename`); parse, validate per row (flag errors), show a table; generate **a merged PDF** of all conventions and/or a **ZIP of individual PDFs**. Logos optional in batch: match `logoFilename` against a multi-file image selection; rows without a logo generate with a blank logo box.
- **R7 (Saved companies):** Persist entered companies to `localStorage`; list + reload + edit to avoid re-keying.
- **R8 (Template integrity):** Templates live as versioned JS modules; only the §3 fields are interpolated — boilerplate is immutable at runtime.
- **R9 (No-network guarantee):** Everything runs in-browser; no API calls; no data leaves the device.

---

## 5. Architecture

**Pattern:** React for UI only; **plain-JS controllers + services** for all logic ("controllers for everything else"); **pdfmake** for client-side PDF (document-definition objects fit dense legal text + the Art. 9 table + embedded logo cleanly).

```
conventiontly/
├─ index.html
├─ package.json
├─ vite.config.js
├─ vercel.json                 # SPA rewrite (optional; Vite preset usually enough)
├─ README.md
├─ source-docs/               # ← user drops the 3 sample PDFs here (template source of truth)
├─ public/
│  └─ sine-logo.png            # SINE's fixed logo
└─ src/
   ├─ main.jsx
   ├─ App.jsx
   ├─ data/
   │  └─ sineConfig.js         # fixed SINE identity + Art.9 default texts/tariffs
   ├─ templates/               # boilerplate as pdfmake docDefinition builders (transcribed from source-docs)
   │  ├─ cadreTemplate.js
   │  ├─ avenantValorisableTemplate.js
   │  └─ avenantNonValorisableTemplate.js
   ├─ services/
   │  ├─ pdfService.js         # build docDefinition → preview/download; merge; zip (jszip)
   │  ├─ logoService.js        # load image → trim whitespace → crop/resize → dataURL
   │  ├─ csvService.js         # papaparse wrapper + row mapping
   │  └─ validationService.js  # MF/RNE + required-field checks
   ├─ controllers/
   │  ├─ conventionController.js # single-mode orchestration (state → templates → pdfService)
   │  ├─ batchController.js      # CSV rows → validate → generate all
   │  └─ storageController.js    # localStorage save/load companies
   ├─ components/
   │  ├─ CompanyForm.jsx
   │  ├─ LogoUploader.jsx       # drag/drop, paste, crop preview
   │  ├─ AvenantOptions.jsx     # avenant selection + Art.9 fields
   │  ├─ DocumentPreview.jsx    # live preview
   │  ├─ BatchPanel.jsx         # CSV upload, row table, generate
   │  └─ SavedCompanies.jsx
   └─ styles/…
```

**Data flow (single):** `CompanyForm` state → `conventionController` merges with `sineConfig` + chosen `templates` → `pdfService` builds the pdfmake docDefinition (logo dataURL from `logoService`) → preview + download.
**Data flow (batch):** `BatchPanel` → `csvService` parses → `validationService` flags rows → `batchController` loops `pdfService` → merged PDF + `jszip` archive.

---

## 6. Tech stack & decisions

| Concern | Choice | Why |
|---|---|---|
| Framework | **React + Vite** | Simple SPA, fast dev, Vercel-native |
| Logic layer | **Plain JS controllers/services** | Per the brief; keeps UI thin and logic testable |
| PDF engine | **pdfmake** (client-side) | Document-definition objects suit legal text + Art.9 table + embedded logo; no backend |
| CSV | **papaparse** | Robust client-side CSV |
| Batch ZIP | **jszip** | Bundle individual PDFs |
| Image/logo | **Canvas API** (no lib needed) | Trim/crop/resize to dataURL in-browser |
| Persistence | **localStorage** | Save companies without a DB |
| Hosting | **Vercel** (static) | Zero-config SPA deploy |
| Language | **French** primary (Arabic = later; needs a custom pdfmake font) | Matches the documents |

_Alternative PDF engine if preferred: `@react-pdf/renderer` (layout as React components). pdfmake is the default here for table/text density._

---

## 7. Non-functional

- **Print-ready:** exact A4, correct margins/headers/footers/pagination; output prints identically to preview.
- **Legal accuracy:** boilerplate transcribed verbatim from `/source-docs/`; only §3 fields interpolated; preview before any download.
- **Privacy:** fully client-side; no network calls; no analytics by default.
- **Lightweight:** runs on low-end machines/modern browsers; small bundle.
- **Maintainable:** templates are isolated, versioned modules; changing legal text = edit one template file.

---

## 8. Build plan — the set of prompts

Run these **in order** in Claude Code (or let the single kickoff prompt in §9 drive them). Each is self-contained.

**P1 — Scaffold**
> Create a Vite + React (JavaScript) project named `conventiontly` using the exact folder structure in §5 of `Conventiontly_Mini_PRD.md`. Install `pdfmake`, `papaparse`, `jszip`. Add empty placeholder files for every module/component listed. Set up `App.jsx` with a two-tab shell ("Single" / "Batch") and a basic layout. Confirm `npm run dev` boots with no errors.

**P2 — Fixed config + validation**
> Implement `src/data/sineConfig.js` with SINE's fixed identity (name, MF `1270046/Z/A/M/000`, address Z.I Poudrière 1 Rue Newton Sfax, gérante Mme Hanen Louati, logo path) and the Article 9 default texts/tariffs for both avenants exactly as listed in §3 of the PRD. Implement `validationService.js`: matricule-fiscal/RNE format validation (7 digits + control letter + `/code/category/establishment`) returning warnings, plus required-field checks.

**P3 — Templates (transcribe boilerplate)**
> Read the 3 PDFs in `/source-docs/`. Transcribe their full article text **verbatim** into three pdfmake docDefinition builders: `cadreTemplate.js`, `avenantValorisableTemplate.js`, `avenantNonValorisableTemplate.js`. Replace ONLY the §3 variable fields with interpolated placeholders (company block, gérant, dates, logo, and the Art. 9 financial selections). Keep SINE's block and all other text fixed. Match the originals' layout: header with both logos, footer with page numbers, A4 margins, and the Article 9 table for the valorisable avenant.

**P4 — PDF service**
> Implement `pdfService.js`: given a company object + selected avenants, assemble the right docDefinition(s) via the templates, embed the logo dataURL, and expose `preview(company)`, `downloadSingle(company)`, `downloadCombined(company)`, and `generateBatch(companies) → {mergedPdfBlob, zipBlob}` (merge by concatenating content; ZIP via jszip). Ensure output is print-ready A4.

**P5 — Logo service + uploader**
> Implement `logoService.js` using the Canvas API: accept PNG/JPG/JFIF/WEBP and pasted screenshots, auto-trim surrounding whitespace, allow a simple crop, resize to fit the template logo box, and return a PNG dataURL. Build `LogoUploader.jsx` (drag-drop + paste + crop preview) wired to it.

**P6 — Single mode UI**
> Build `CompanyForm.jsx`, `AvenantOptions.jsx`, and `DocumentPreview.jsx`. Wire them through `conventionController.js` so the form + logo produce a live preview matching the PDF, with buttons to download the cadre and selected avenant(s). Pre-fill defaults (SARL, today's dates, Art. 9 tariffs). Labels in French.

**P7 — Batch mode**
> Implement `csvService.js` (papaparse) and `batchController.js`. Build `BatchPanel.jsx`: upload a CSV (columns = §3 fields + `avenants` + optional `logoFilename`), validate per row with error flags, optionally match logos from a multi-file image picker by filename, then generate a merged PDF and a ZIP of individual PDFs. Provide a downloadable CSV template.

**P8 — Saved companies + polish**
> Implement `storageController.js` + `SavedCompanies.jsx` (localStorage save/load/edit). Add form validation messages, empty/error states, and a print-ready check. Write `README.md` (run, build, deploy) and a `vercel.json` SPA rewrite if needed.

**P9 — Deploy**
> Verify `npm run build` succeeds and the static output works. Prepare for Vercel: confirm Vite framework preset, output dir `dist`, and provide the exact steps/commands to deploy this folder to Vercel.

---

## 9. Kickoff prompt (single — paste into Claude Code)

> Place this PRD (`Conventiontly_Mini_PRD.md`) and the 3 sample convention PDFs (in `/source-docs/`) and `public/sine-logo.png` in an empty folder, run Claude Code there, and paste:

```text
Read Conventiontly_Mini_PRD.md in this directory in full, plus the 3 PDFs in ./source-docs/.

Build "Conventiontly": a standalone client-side web app that generates SINE's
convention documents (Convention-cadre + Avenant valorisables and/or non-valorisables)
as print-ready A4 PDFs from a company's details + logo. Single mode and CSV batch mode.

Hard constraints:
- React + Vite (JavaScript). UI in React; ALL logic in plain-JS controllers/services
  under src/controllers and src/services, per §5 of the PRD.
- PDF generation is 100% client-side with pdfmake. NO backend, NO API calls, NO database.
  (Use localStorage only, for saving entered companies.) The app must deploy to Vercel
  as a static SPA.
- The 3 templates' boilerplate must be transcribed VERBATIM from ./source-docs/.
  Interpolate ONLY the variable fields listed in §3 of the PRD; SINE's identity block
  (MF 1270046/Z/A/M/000, gérante Mme Hanen Louati, Z.I Poudrière 1) and all article text
  stay fixed. Match the originals' layout (dual-logo header, footer page numbers, A4
  margins, Article 9 table for the valorisable avenant).
- French UI and document text. Validate matricule fiscal / RNE format.

Process:
1. Follow the build plan P1–P9 in §8 of the PRD, in order.
2. After each step, run the app and fix any errors before moving on. Keep commits small,
   one per step, with clear messages.
3. When done, run npm run build, confirm the static output works, write README.md, and
   give me the exact commands to deploy to Vercel.

Start with P1 (scaffold) now. Ask me only if something is genuinely ambiguous; otherwise
make reasonable choices consistent with the PRD and keep going.
```

---

## 10. Appendix — what to put in the folder before launching

1. `Conventiontly_Mini_PRD.md` (this file).
2. `./source-docs/` containing the 3 convention PDFs (cadre, avenant valorisable, avenant non-valorisable) — the verbatim template source.
3. `./public/sine-logo.png` — SINE's logo (transparent PNG preferred).

That's all Claude Code needs to build and ship Conventiontly.
