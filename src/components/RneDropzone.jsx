import { useRef, useState } from 'react'
import { importDocument } from '../controllers/importController.js'
import Icon from './Icon.jsx'

const FIELD_LABELS = {
  raisonSociale: 'Raison sociale',
  formeJuridique: 'Forme juridique',
  matriculeFiscal: 'Matricule fiscal',
  adresse: 'Adresse',
  gerants: 'Gérant(s)',
}

// Drop a company document (RNE, patente, image, Word, Excel…) → auto-fill.
// Props: onApply(fields)
export default function RneDropzone({ onApply }) {
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [result, setResult] = useState(null) // { fields, found, text, kind, fileName }
  const [error, setError] = useState('')
  const [showText, setShowText] = useState(false)
  const inputRef = useRef(null)

  const handle = async (file) => {
    if (!file) return
    setError('')
    setResult(null)
    setBusy(true)
    setProgress({ stage: 'Analyse du fichier', pct: 5 })
    try {
      const res = await importDocument(file, (p) => setProgress(p))
      setResult({ ...res, fileName: file.name })
      if (res.found.length === 0) {
        setError('Aucun champ reconnu automatiquement. Vérifiez le texte extrait ci-dessous et saisissez manuellement.')
      }
    } catch (e) {
      setError(e.message || 'Extraction impossible.')
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    handle(e.dataTransfer.files?.[0])
  }

  const apply = () => {
    if (result?.fields) onApply(result.fields)
  }

  const fieldSummary = (key, value) => {
    if (key === 'gerants') return value.map((g) => `${g.civilite} ${g.nom}`).join(', ')
    return value
  }

  return (
    <div>
      <div
        className={`logo-drop${drag ? ' drag' : ''}`}
        onClick={() => !busy && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        style={{ cursor: busy ? 'wait' : 'pointer' }}
      >
        <div><Icon name="document" /> Déposez le document RNE / patente ici, ou cliquez pour choisir</div>
        <div className="field-hint">
          PDF, image (JPG/PNG, scan), Word (.docx), Excel (.xlsx), texte… — extraction et OCR 100 % locaux.
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.rtf,.html,image/*"
          style={{ display: 'none' }}
          onChange={(e) => handle(e.target.files?.[0])}
        />
      </div>

      {busy && progress && (
        <div className="callout info">
          {progress.stage}… {progress.pct ? `${Math.round(progress.pct)} %` : ''}
          <div style={{ height: 6, background: '#e6ebdd', borderRadius: 4, marginTop: 6, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress.pct || 5}%`, background: 'var(--green)', transition: 'width .2s' }} />
          </div>
          <div className="field-hint" style={{ marginTop: 4 }}>
            L’OCR d’une image/scan peut prendre quelques secondes (chargement du moteur la 1ʳᵉ fois).
          </div>
        </div>
      )}

      {error && <div className="callout warn"><Icon name="warning" /> {error}</div>}

      {result && (
        <div className="callout info">
          <strong>{result.fileName}</strong> — {result.found.length} champ(s) détecté(s).
          {result.found.length > 0 && (
            <table className="grid" style={{ marginTop: 8 }}>
              <tbody>
                {Object.entries(result.fields).map(([k, v]) => (
                  <tr key={k}>
                    <th style={{ width: 140 }}>{FIELD_LABELS[k] || k}</th>
                    <td>{fieldSummary(k, v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="btn-row" style={{ marginTop: 10 }}>
            {result.found.length > 0 && (
              <button type="button" className="btn" onClick={apply}><Icon name="check" /> Pré-remplir le formulaire</button>
            )}
            <button type="button" className="btn ghost" onClick={() => setShowText((s) => !s)}>
              {showText ? 'Masquer' : 'Voir'} le texte extrait
            </button>
          </div>
          {showText && (
            <textarea
              readOnly
              value={result.text}
              rows={10}
              style={{ marginTop: 8, fontFamily: 'monospace', fontSize: 12 }}
            />
          )}
        </div>
      )}
    </div>
  )
}
