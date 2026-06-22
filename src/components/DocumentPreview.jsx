import { useEffect, useMemo, useRef, useState } from 'react'
import {
  previewCombined,
  previewType,
  downloadDocument,
  downloadAllCombined,
  downloadAllSeparate,
  selectedTypes,
  TYPE_LABEL,
} from '../controllers/conventionController.js'

// Live preview of the selected document(s) + download actions.
export default function DocumentPreview({ company, validation }) {
  const [view, setView] = useState('combined')
  const [url, setUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const urlRef = useRef(null)

  const types = selectedTypes(company)
  const viewOptions = useMemo(
    () => [{ value: 'combined', label: 'Document complet' }, ...types.map((t) => ({ value: t, label: TYPE_LABEL[t] }))],
    [types.join(',')],
  )

  // Keep the selected view valid when avenants change.
  useEffect(() => {
    if (view !== 'combined' && !types.includes(view)) setView('combined')
  }, [types.join(','), view])

  const key = JSON.stringify({ company, view })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const t = setTimeout(async () => {
      try {
        const next = view === 'combined' ? await previewCombined(company) : await previewType(company, view)
        if (cancelled) {
          URL.revokeObjectURL(next)
          return
        }
        if (urlRef.current) URL.revokeObjectURL(urlRef.current)
        urlRef.current = next
        setUrl(next)
      } catch (e) {
        if (!cancelled) setError(e.message || 'Aperçu impossible.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [key])

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current) }, [])

  const run = (fn) => async () => {
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setError(e.message || 'Téléchargement impossible.')
    } finally {
      setBusy(false)
    }
  }

  const errCount = Object.keys(validation?.errors || {}).length

  return (
    <div>
      {errCount > 0 && (
        <div className="callout error">
          {errCount} champ(s) requis manquant(s). Le document s'affiche, mais complétez le formulaire avant de l'utiliser.
        </div>
      )}
      {validation?.warnings?.matriculeFiscal && (
        <div className="callout warn">⚠ {validation.warnings.matriculeFiscal}</div>
      )}

      <label>Document à prévisualiser</label>
      <select value={view} onChange={(e) => setView(e.target.value)}>
        {viewOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <div className="preview-frame" style={{ marginTop: 12 }}>
        {error ? (
          <div className="preview-empty">{error}</div>
        ) : url ? (
          <iframe title="Aperçu PDF" src={`${url}#toolbar=1&navpanes=0`} />
        ) : (
          <div className="preview-empty">{loading ? 'Génération de l\'aperçu…' : 'Aucun aperçu.'}</div>
        )}
      </div>
      {loading && url && <div className="spinner" style={{ marginTop: 6 }}>Mise à jour de l'aperçu…</div>}

      <h3>Télécharger</h3>
      <div className="btn-row" style={{ marginTop: 0 }}>
        <button className="btn" disabled={busy} onClick={run(() => downloadAllCombined(company))}>
          ⬇ Document complet (PDF)
        </button>
        {types.length > 1 && (
          <button className="btn secondary" disabled={busy} onClick={run(() => downloadAllSeparate(company))}>
            Fichiers séparés
          </button>
        )}
      </div>
      <div className="btn-row" style={{ marginTop: 8 }}>
        {types.map((t) => (
          <button key={t} className="btn ghost" disabled={busy} onClick={run(() => downloadDocument(company, t))}>
            ⬇ {TYPE_LABEL[t]}
          </button>
        ))}
      </div>
    </div>
  )
}
