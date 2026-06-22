import { useState } from 'react'
import { loadCsv, attachLogos, generate, downloadTemplate, downloadBlob } from '../controllers/batchController.js'
import { selectedTypes, TYPE_LABEL } from '../services/pdfService.js'

export default function BatchPanel() {
  const [entries, setEntries] = useState([])
  const [parseErrors, setParseErrors] = useState([])
  const [logoInfo, setLogoInfo] = useState(null)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const validCount = entries.filter((e) => e.validation.ok).length

  const onCsv = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setStatus('')
    setLogoInfo(null)
    try {
      const { entries: ents, parseErrors } = await loadCsv(file)
      setEntries(ents)
      setParseErrors(parseErrors)
      setStatus(`${ents.length} ligne(s) chargée(s), ${ents.filter((x) => x.validation.ok).length} valide(s).`)
    } catch (err) {
      setError('Lecture du CSV impossible : ' + (err.message || err))
    }
  }

  const onLogos = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length || !entries.length) return
    setBusy(true)
    try {
      const res = await attachLogos(entries, files)
      setEntries([...entries])
      setLogoInfo(res)
    } catch (err) {
      setError('Association des logos impossible : ' + (err.message || err))
    } finally {
      setBusy(false)
    }
  }

  const runGenerate = async (which) => {
    setError('')
    setBusy(true)
    setProgress({ done: 0, total: validCount })
    try {
      const { mergedPdfBlob, zipBlob, count } = await generate(entries, (done, total) => setProgress({ done, total }))
      if (which === 'merged' || which === 'both') downloadBlob(mergedPdfBlob, `conventions_lot_${count}.pdf`)
      if (which === 'zip' || which === 'both') downloadBlob(zipBlob, `conventions_lot_${count}.zip`)
      setStatus(`Généré : ${count} entreprise(s).`)
    } catch (err) {
      setError(err.message || 'Génération impossible.')
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <div className="panel">
      <h2>Mode lot — import CSV</h2>

      <div className="callout info">
        Importez un CSV (colonnes = champs entreprise + <code>avenants</code> + <code>logoFilename</code> optionnel).
        Téléchargez le modèle pour le format exact.
      </div>

      <div className="btn-row" style={{ marginTop: 0 }}>
        <button className="btn secondary" onClick={downloadTemplate}>⬇ Modèle CSV</button>
        <label className="btn">
          📄 Choisir un CSV
          <input type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={onCsv} />
        </label>
        <label className="btn ghost">
          🖼 Associer des logos (multi-fichiers)
          <input type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={onLogos} />
        </label>
      </div>

      {status && <div className="callout info">{status}</div>}
      {error && <div className="callout error">{error}</div>}
      {logoInfo && (
        <div className="callout warn">
          Logos associés : {logoInfo.matched}.
          {logoInfo.missing.length > 0 && ` Introuvables : ${logoInfo.missing.join(', ')} (génération avec logo vide).`}
        </div>
      )}
      {parseErrors.length > 0 && (
        <div className="callout warn">{parseErrors.length} avertissement(s) d'analyse CSV (lignes ignorées ou colonnes inattendues).</div>
      )}

      {entries.length > 0 && (
        <>
          <table className="grid">
            <thead>
              <tr>
                <th>#</th>
                <th>Raison sociale</th>
                <th>Matricule fiscal</th>
                <th>Documents</th>
                <th>Logo</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => {
                const errs = Object.values(e.validation.errors)
                const docs = selectedTypes(e.company).map((t) => TYPE_LABEL[t]).join(', ')
                return (
                  <tr key={e.index} className={e.validation.ok ? '' : 'row-error'}>
                    <td>{e.index}</td>
                    <td>{e.company.raisonSociale || <em>(vide)</em>}</td>
                    <td>{e.company.matriculeFiscal}</td>
                    <td>{docs}</td>
                    <td>{e.company.logo ? '✓' : e.logoFilename ? '✗' : '—'}</td>
                    <td>{e.validation.ok ? '✓ OK' : `✗ ${errs.join(' ')}`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="btn-row">
            <button className="btn" disabled={busy || validCount === 0} onClick={() => runGenerate('merged')}>
              ⬇ PDF fusionné ({validCount})
            </button>
            <button className="btn secondary" disabled={busy || validCount === 0} onClick={() => runGenerate('zip')}>
              ⬇ ZIP (PDF individuels)
            </button>
            <button className="btn ghost" disabled={busy || validCount === 0} onClick={() => runGenerate('both')}>
              Les deux
            </button>
          </div>
          {progress && (
            <div className="spinner">Génération… {progress.done}/{progress.total}</div>
          )}
          {validCount === 0 && <div className="field-error">Aucune ligne valide : corrigez le CSV (champs requis manquants).</div>}
        </>
      )}
    </div>
  )
}
