// ─────────────────────────────────────────────────────────────────────────────
// storageController — persist entered companies to localStorage (no DB, no
// network). Stores the full company object (including the processed logo dataURL).
// ─────────────────────────────────────────────────────────────────────────────
const KEY = 'conventiontly.companies.v1'

function readAll() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch (e) {
    // Most likely quota exceeded (large logos).
    return false
  }
}

export function list() {
  return readAll().sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
}

export function get(id) {
  return readAll().find((r) => r.id === id) || null
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'c_' + Math.abs(hash(JSON.stringify(Date.now()) + Math.floor(performance.now())))
}

function hash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return h
}

// Save (or overwrite by id). Returns the saved record, or null on failure.
export function save(company, existingId) {
  const list = readAll()
  const id = existingId || makeId()
  const record = {
    id,
    name: company.raisonSociale || 'Sans nom',
    matriculeFiscal: company.matriculeFiscal || '',
    savedAt: Date.now(),
    company: { ...company },
  }
  const idx = list.findIndex((r) => r.id === id)
  if (idx >= 0) list[idx] = record
  else list.push(record)
  return writeAll(list) ? record : null
}

export function remove(id) {
  writeAll(readAll().filter((r) => r.id !== id))
}

export function clearAll() {
  writeAll([])
}

export const storageController = { list, get, save, remove, clearAll }
