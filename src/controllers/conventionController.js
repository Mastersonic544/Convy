// ─────────────────────────────────────────────────────────────────────────────
// conventionController — single-mode orchestration. Keeps all logic out of the
// React components: builds the default company, validates, and delegates PDF
// preview/download to pdfService.
// ─────────────────────────────────────────────────────────────────────────────
import { makeDefaultCompany, sineConfig } from '../data/sineConfig.js'
import { validateCompany } from '../services/validationService.js'
import {
  preview,
  previewSingle,
  downloadSingle,
  downloadCombined,
  downloadEachSeparate,
  selectedTypes,
  TYPE_LABEL,
} from '../services/pdfService.js'

export function createCompany() {
  return makeDefaultCompany()
}

export function validate(company) {
  return validateCompany(company)
}

export { selectedTypes, TYPE_LABEL }

// Preview the combined document (cadre + selected avenants) → object URL.
export function previewCombined(company) {
  return preview(company)
}

// Preview a single document type → object URL.
export function previewType(company, type) {
  return previewSingle(company, type)
}

export function downloadDocument(company, type) {
  return downloadSingle(company, type)
}

export function downloadAllCombined(company) {
  return downloadCombined(company)
}

export function downloadAllSeparate(company) {
  return downloadEachSeparate(company)
}

export const conventionController = {
  createCompany,
  validate,
  selectedTypes,
  TYPE_LABEL,
  previewCombined,
  previewType,
  downloadDocument,
  downloadAllCombined,
  downloadAllSeparate,
  sineConfig,
}
