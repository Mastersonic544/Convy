// ─────────────────────────────────────────────────────────────────────────────
// importController — orchestrates RNE/document auto-fill: extract text from any
// file, parse company fields, return them for review. All client-side.
// ─────────────────────────────────────────────────────────────────────────────
import { extractText, describeKind } from '../services/extractionService.js'
import { parseRneText } from '../services/rneParser.js'

export async function importDocument(file, onProgress) {
  const kind = describeKind(file)
  const text = await extractText(file, onProgress)
  const { fields, found } = parseRneText(text)
  return { kind, text, fields, found }
}

export { describeKind }
