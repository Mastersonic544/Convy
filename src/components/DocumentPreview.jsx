import { useEffect, useMemo, useState } from 'react'
import {
  previewCombined,
  previewType,
  downloadDocument,
  downloadAllCombined,
  downloadAllSeparate,
  selectedTypes,
  TYPE_LABEL,
} from '../controllers/conventionController.js'
import { renderPdfToImages } from '../services/pdfPreview.js'

// Live preview of the selected document(s) + download actions.
export default function DocumentPreview({ company, validation }) {
  const [view, setView] = useState('combined')
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
        // Build the PDF blob, then render it to images (never an iframe → no
        // accidental download in browsers set to "always download PDFs").
        const blob = view === 'combined' ? await previewCombined(company) : await previewType(company, view)
        const imgs = await renderPdfToImages(blob)
        if (!cancelled) setPages(imgs)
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

      <label>Document à inspecter</label>
      <div className="preview-tabs" role="tablist">
        {viewOptions.map((o) => (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={view === o.value}
            className={`preview-tab${view === o.value ? ' active' : ''}`}
            onClick={() => setView(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="preview-frame preview-pages" style={{ marginTop: 12 }}>
        {error ? (
          <div className="preview-empty">{error}</div>
        ) : pages.length ? (
          pages.map((src, i) => <img key={i} src={src} alt={`Page ${i + 1}`} className="preview-page" />)
        ) : (
          <div className="preview-empty">{loading ? 'Génération de l\'aperçu…' : 'Aucun aperçu.'}</div>
        )}
      </div>
      {loading && pages.length > 0 && <div className="spinner" style={{ marginTop: 6 }}>Mise à jour de l'aperçu…</div>}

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
