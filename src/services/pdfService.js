// ─────────────────────────────────────────────────────────────────────────────
// pdfService — assembles pdfmake docDefinitions from a company + selected
// avenants, embeds logos, and produces print-ready A4 PDFs (preview / download /
// merged / ZIP). 100% client-side. No network beyond loading the bundled SINE
// logo asset.
// ─────────────────────────────────────────────────────────────────────────────
import pdfMake from 'pdfmake/build/pdfmake'
import JSZip from 'jszip'
import { ensureFonts } from './fontService.js'

import { sineConfig, formatDateFR } from '../data/sineConfig.js'
import { buildCadre, cadreFlowing } from '../templates/cadreTemplate.js'
import { buildAvenantValorisable, avenantValorisableFlowing } from '../templates/avenantValorisableTemplate.js'
import { buildAvenantNonValorisable, avenantNonValorisableFlowing } from '../templates/avenantNonValorisableTemplate.js'
import { COLORS } from '../templates/shared.js'

// ── SINE logo: load the bundled logo to a PNG dataURL once (cached) ───────────
let _sineLogoPromise = null
function loadSineLogo() {
  if (_sineLogoPromise) return _sineLogoPromise
  _sineLogoPromise = (async () => {
    try {
      const path = sineConfig.prestataire.logoPath
      const res = await fetch(path)
      if (path.toLowerCase().endsWith('.svg')) {
        return await svgToPng(await res.text(), 280, 120)
      }
      // Raster logo (PNG/JPG): return as dataURL directly.
      const buf = await res.arrayBuffer()
      const bytes = new Uint8Array(buf)
      let bin = ''
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
      const mime = path.toLowerCase().endsWith('.jpg') || path.toLowerCase().endsWith('.jpeg') ? 'image/jpeg' : 'image/png'
      return `data:${mime};base64,${btoa(bin)}`
    } catch {
      return null // header simply renders without the logo
    }
  })()
  return _sineLogoPromise
}

function svgToPng(svgText, w, h) {
  return new Promise((resolve) => {
    const scale = 3 // crisp print resolution
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = w * scale
      canvas.height = h * scale
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }
    img.src = url
  })
}

async function resolveAssets(company) {
  const sineLogo = await loadSineLogo()
  return { sineLogo, clientLogo: company.logo || null }
}

export function selectedTypes(company) {
  const types = ['cadre']
  if (company.avenants?.valorisable) types.push('valorisable')
  if (company.avenants?.nonValorisable) types.push('nonValorisable')
  return types
}

export const TYPE_LABEL = {
  cadre: 'Convention-cadre',
  valorisable: 'Avenant valorisable',
  nonValorisable: 'Avenant non-valorisable (DAOM)',
}

function buildStandalone(type, company, assets) {
  switch (type) {
    case 'cadre':
      return buildCadre(company, assets)
    case 'valorisable':
      return buildAvenantValorisable(company, assets)
    case 'nonValorisable':
      return buildAvenantNonValorisable(company, assets)
    default:
      throw new Error(`Type de document inconnu : ${type}`)
  }
}

function flowingContent(type, company, assets) {
  switch (type) {
    case 'cadre':
      return cadreFlowing(company, assets)
    case 'valorisable':
      return avenantValorisableFlowing(company, assets)
    case 'nonValorisable':
      return avenantNonValorisableFlowing(company, assets)
    default:
      return []
  }
}

// Combined docDefinition for ONE company (cadre + selected avenants concatenated).
function buildCombined(company, assets, types = selectedTypes(company)) {
  const content = []
  types.forEach((type, i) => {
    if (i > 0) content.push({ text: '', pageBreak: 'before' })
    content.push(...flowingContent(type, company, assets))
  })
  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 50],
    info: { title: `Convention SINE — ${company.raisonSociale || ''}`.trim() },
    footer: mergedFooter(`Convention & avenants — ${company.raisonSociale || ''}`.trim()),
    defaultStyle: { font: 'Verdana', fontSize: 10, color: COLORS.ink },
    styles: { body: { fontSize: 10.5, alignment: 'justify', lineHeight: 1.2, color: COLORS.ink, margin: [0, 0, 0, 8] } },
    content,
  }
}

function mergedFooter(title) {
  return (currentPage, pageCount) => ({
    margin: [40, 8, 40, 0],
    table: {
      widths: ['*', 'auto'],
      body: [
        [
          { text: title, color: '#ffffff', fontSize: 7.5, border: [false, false, false, false] },
          { text: `page ${currentPage}/${pageCount}`, color: '#ffffff', fontSize: 7.5, alignment: 'right', border: [false, false, false, false] },
        ],
      ],
    },
    layout: { fillColor: () => COLORS.green, defaultBorder: false, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 4, paddingBottom: () => 4 },
  })
}

async function docToBlob(docDef) {
  // Assign onto THIS module's pdfMake instance to guarantee createPdf sees the
  // fonts (avoids any cross-module instance mismatch).
  const { vfs, fonts } = await ensureFonts()
  pdfMake.vfs = vfs
  pdfMake.fonts = fonts
  return new Promise((resolve, reject) => {
    try {
      pdfMake.createPdf(docDef).getBlob((blob) => resolve(blob))
    } catch (e) {
      reject(e)
    }
  })
}

function sanitize(name) {
  return (name || 'entreprise')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9-_ ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60) || 'entreprise'
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

// ── Public API ────────────────────────────────────────────────────────────────

// Returns an object URL for the combined preview (caller revokes the previous one).
export async function preview(company) {
  return URL.createObjectURL(await previewBlob(company))
}

// Preview a single document type (object URL).
export async function previewSingle(company, type) {
  return URL.createObjectURL(await previewSingleBlob(company, type))
}

// Blob variants (used by the image-based on-screen preview — no download risk).
export async function previewBlob(company) {
  const assets = await resolveAssets(company)
  return docToBlob(buildCombined(company, assets))
}

export async function previewSingleBlob(company, type) {
  const assets = await resolveAssets(company)
  return docToBlob(buildStandalone(type, company, assets))
}

// Download one document type as its own PDF.
export async function downloadSingle(company, type) {
  const assets = await resolveAssets(company)
  const blob = await docToBlob(buildStandalone(type, company, assets))
  triggerDownload(blob, `${sanitize(company.raisonSociale)}_${type}.pdf`)
}

// Download cadre + selected avenants concatenated into one PDF.
export async function downloadCombined(company) {
  const assets = await resolveAssets(company)
  const blob = await docToBlob(buildCombined(company, assets))
  triggerDownload(blob, `${sanitize(company.raisonSociale)}_convention_complete.pdf`)
}

// Download every selected document as a separate PDF (one click each).
export async function downloadEachSeparate(company) {
  const assets = await resolveAssets(company)
  for (const type of selectedTypes(company)) {
    const blob = await docToBlob(buildStandalone(type, company, assets))
    triggerDownload(blob, `${sanitize(company.raisonSociale)}_${type}.pdf`)
  }
}

// Batch: one merged PDF of all companies + a ZIP of individual combined PDFs.
export async function generateBatch(companies, onProgress) {
  const assets0 = await resolveAssets({ logo: null })
  const sineLogo = assets0.sineLogo
  const zip = new JSZip()
  const mergedContent = []
  const usedNames = new Set()

  for (let i = 0; i < companies.length; i++) {
    const company = companies[i]
    const assets = { sineLogo, clientLogo: company.logo || null }
    const types = selectedTypes(company)

    // Merged: concatenate this company's docs, page-break before each company.
    if (mergedContent.length > 0) mergedContent.push({ text: '', pageBreak: 'before' })
    types.forEach((type, j) => {
      if (j > 0) mergedContent.push({ text: '', pageBreak: 'before' })
      mergedContent.push(...flowingContent(type, company, assets))
    })

    // ZIP entry: this company's combined PDF.
    let base = sanitize(company.raisonSociale)
    let name = base
    let n = 2
    while (usedNames.has(name)) name = `${base}_${n++}`
    usedNames.add(name)
    const blob = await docToBlob(buildCombined(company, assets, types))
    zip.file(`${name}.pdf`, blob)

    if (onProgress) onProgress(i + 1, companies.length)
  }

  const mergedDoc = {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 50],
    info: { title: `Conventions SINE — lot de ${companies.length}` },
    footer: mergedFooter('Conventions SINE — lot'),
    defaultStyle: { font: 'Verdana', fontSize: 10, color: COLORS.ink },
    styles: { body: { fontSize: 10.5, alignment: 'justify', lineHeight: 1.2, color: COLORS.ink, margin: [0, 0, 0, 8] } },
    content: mergedContent,
  }

  const mergedPdfBlob = await docToBlob(mergedDoc)
  const zipBlob = await zip.generateAsync({ type: 'blob' })
  return { mergedPdfBlob, zipBlob }
}

export const pdfService = {
  selectedTypes,
  TYPE_LABEL,
  preview,
  previewSingle,
  downloadSingle,
  downloadCombined,
  downloadEachSeparate,
  generateBatch,
  triggerDownload,
  sanitize,
}

export { triggerDownload, sanitize, formatDateFR }
