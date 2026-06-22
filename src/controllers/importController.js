// ─────────────────────────────────────────────────────────────────────────────
// importController — orchestrates RNE/document auto-fill: extract text from any
// file, parse company fields, return them for review. All client-side.
// ─────────────────────────────────────────────────────────────────────────────
import { extractText, describeKind } from '../services/extractionService.js'
import { parseRneText } from '../services/rneParser.js'

export async function importDocument(file, onProgress) {
  const kind = describeKind(file)
  // Keep Arabic in the raw text so director names can be transliterated; the
  // parser returns the French-only projection as `text` for display.
  const raw = await extractText(file, onProgress, false)
  const { fields, found, text } = parseRneText(raw)
  return { kind, text, fields, found }
}

export { describeKind }
