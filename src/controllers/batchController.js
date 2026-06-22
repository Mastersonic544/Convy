// ─────────────────────────────────────────────────────────────────────────────
// batchController — CSV rows → validated company entries → merged PDF + ZIP.
// ─────────────────────────────────────────────────────────────────────────────
import { parseFile, rowToCompany, buildTemplateCsv } from '../services/csvService.js'
import { validateCompany } from '../services/validationService.js'
import { processFile } from '../services/logoService.js'
import { generateBatch, triggerDownload, selectedTypes } from '../services/pdfService.js'

// Parse a CSV File into entries: [{ index, company, logoFilename, validation }]
export async function loadCsv(file) {
  const res = await parseFile(file)
  const rows = res.data || []
  const entries = rows.map((row, i) => {
    const { company, logoFilename } = rowToCompany(row)
    return { index: i + 1, company, logoFilename, validation: validateCompany(company) }
  })
  return { entries, parseErrors: res.errors || [] }
}

// Match logoFilename against a selected list of image Files (by basename, case-insensitive),
// process each via the Canvas pipeline, and attach as company.logo. Returns {matched, missing}.
export async function attachLogos(entries, fileList) {
  const byName = new Map()
  for (const f of fileList) byName.set((f.name || '').toLowerCase(), f)

  let matched = 0
  const missing = []
  for (const entry of entries) {
    const want = (entry.logoFilename || '').toLowerCase()
    if (!want) continue
    const file = byName.get(want)
    if (!file) {
      missing.push(entry.logoFilename)
      continue
    }
    try {
      entry.company.logo = await processFile(file, { trim: true })
      matched++
    } catch {
      missing.push(entry.logoFilename)
    }
  }
  return { matched, missing }
}

// Generate outputs for the valid entries. Returns { mergedPdfBlob, zipBlob, count }.
export async function generate(entries, onProgress) {
  const companies = entries.filter((e) => e.validation.ok).map((e) => e.company)
  if (companies.length === 0) throw new Error('Aucune ligne valide à générer.')
  const { mergedPdfBlob, zipBlob } = await generateBatch(companies, onProgress)
  return { mergedPdfBlob, zipBlob, count: companies.length }
}

export function downloadTemplate() {
  const csv = buildTemplateCsv()
  triggerDownload(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), 'modele_conventiontly.csv')
}

export function downloadBlob(blob, filename) {
  triggerDownload(blob, filename)
}

export const batchController = { loadCsv, attachLogos, generate, downloadTemplate, downloadBlob, selectedTypes }
