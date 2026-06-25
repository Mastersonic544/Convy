import { useEffect, useState } from 'react'
import { previewType, downloadDocument } from '../controllers/conventionController.js'
import { renderPdfToImages } from '../services/pdfPreview.js'

const KIND_LABEL = { valorisable: 'Valorisable', nonValorisable: 'Non valorisable (DAOM)' }

// Two documents: the Convention-cadre, and the Avenant déchets (valorisable or
// non-valorisable). The toggle switches between them; the avenant has a sub-toggle.
export default function DocumentPreview({ company, validation }) {
  const [docType, setDocType] = useState('cadre') // 'cadre' | 'avenant'
  const [kind, setKind] = useState('valorisable') // 'valorisable' | 'nonValorisable'
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const resolved = docType === 'cadre' ? 'cadre' : kind
  const key = JSON.stringify({ company, resolved })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const t = setTimeout(async () => {
      try {
        const blob = await previewType(company, resolved)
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
        <button type="button" role="tab" aria-selected={docType === 'cadre'} className={`preview-tab${docType === 'cadre' ? ' active' : ''}`} onClick={() => setDocType('cadre')}>
          Convention-cadre
        </button>
        <button type="button" role="tab" aria-selected={docType === 'avenant'} className={`preview-tab${docType === 'avenant' ? ' active' : ''}`} onClick={() => setDocType('avenant')}>
          Avenant déchets
        </button>
      </div>

      {docType === 'avenant' && (
        <div className="preview-subtabs" role="tablist">
          {['valorisable', 'nonValorisable'].map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              className={`preview-subtab${kind === k ? ' active' : ''}`}
              onClick={() => setKind(k)}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
      )}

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
        <button className="btn" disabled={busy} onClick={run(() => downloadDocument(company, 'cadre'))}>
          ⬇ Convention-cadre (PDF)
        </button>
        <button className="btn secondary" disabled={busy} onClick={run(() => downloadDocument(company, kind))}>
          ⬇ Avenant déchets — {KIND_LABEL[kind]} (PDF)
        </button>
      </div>
    </div>
  )
}
