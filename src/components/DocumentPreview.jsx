import { useEffect, useState } from 'react'
import { previewType, downloadDocument } from '../controllers/conventionController.js'
import { renderPdfToImages } from '../services/pdfPreview.js'
import Icon from './Icon.jsx'

const KIND_LABEL = { valorisable: 'Valorisable', nonValorisable: 'Non valorisable (DAOM)' }

// Two documents: Convention-cadre and Avenant déchets. The avenant variant
// (valorisable / non valorisable) is chosen via the checkbox in the form.
export default function DocumentPreview({ company, validation }) {
  const [tab, setTab] = useState('cadre') // 'cadre' | 'avenant'
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const av = company.avenants || {}
  // Variant to preview/download for the avenant tab (driven by the form checkbox).
  const avenantKind = av.valorisable ? 'valorisable' : av.nonValorisable ? 'nonValorisable' : 'valorisable'
  const resolved = tab === 'cadre' ? 'cadre' : avenantKind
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

  // Avenant variants to offer for download (checked ones; default if none).
  const avenantDownloads = [av.valorisable && 'valorisable', av.nonValorisable && 'nonValorisable'].filter(Boolean)
  if (avenantDownloads.length === 0) avenantDownloads.push(avenantKind)

  const errCount = Object.keys(validation?.errors || {}).length

  return (
    <div>
      {errCount > 0 && (
        <div className="callout error">
          {errCount} champ(s) requis manquant(s). Le document s'affiche, mais complétez le formulaire avant de l'utiliser.
        </div>
      )}
      {validation?.warnings?.matriculeFiscal && (
        <div className="callout warn"><Icon name="warning" /> {validation.warnings.matriculeFiscal}</div>
      )}

      <label>Document à inspecter</label>
      <div className="preview-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'cadre'} className={`preview-tab${tab === 'cadre' ? ' active' : ''}`} onClick={() => setTab('cadre')}>
          Convention-cadre
        </button>
        <button type="button" role="tab" aria-selected={tab === 'avenant'} className={`preview-tab${tab === 'avenant' ? ' active' : ''}`} onClick={() => setTab('avenant')}>
          Avenant déchets — {KIND_LABEL[avenantKind]}
        </button>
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
        <button className="btn" disabled={busy} onClick={run(() => downloadDocument(company, 'cadre'))}>
          <Icon name="download" /> Convention-cadre (PDF)
        </button>
        {avenantDownloads.map((k) => (
          <button key={k} className="btn secondary" disabled={busy} onClick={run(() => downloadDocument(company, k))}>
            <Icon name="download" /> Avenant déchets — {KIND_LABEL[k]} (PDF)
          </button>
        ))}
      </div>
    </div>
  )
}
