import { useMemo, useState } from 'react'
import BatchPanel from './components/BatchPanel.jsx'
import CompanyForm from './components/CompanyForm.jsx'
import DocumentPreview from './components/DocumentPreview.jsx'
import SavedCompanies from './components/SavedCompanies.jsx'
import RneDropzone from './components/RneDropzone.jsx'
import { createCompany, validate } from './controllers/conventionController.js'

export default function App() {
  const [tab, setTab] = useState('single')
  const [company, setCompany] = useState(() => createCompany())

  const onField = (patch) => setCompany((c) => ({ ...c, ...patch }))
  const reset = () => setCompany(createCompany())
  const validation = useMemo(() => validate(company), [company])

  return (
    <div>
      <header className="app-header">
        <img src="/sine-logo.svg" alt="SINE" />
        <h1>Conventiontly</h1>
        <span className="tagline">« SINE, votre partenaire écologique »</span>
      </header>

      <nav className="tabs">
        <button className={tab === 'single' ? 'active' : ''} onClick={() => setTab('single')}>
          Mode unitaire
        </button>
        <button className={tab === 'batch' ? 'active' : ''} onClick={() => setTab('batch')}>
          Mode lot (CSV)
        </button>
      </nav>

      {tab === 'single' ? (
        <div className="layout">
          <div>
            <div className="panel">
              <h2>Pré-remplissage automatique (RNE / document)</h2>
              <RneDropzone onApply={(fields) => onField(fields)} />
            </div>
            <div className="panel" style={{ marginTop: 20 }}>
              <h2>Informations de l'entreprise</h2>
              <CompanyForm
                company={company}
                onField={onField}
                validation={validation}
                onReset={reset}
              />
            </div>
            <div className="panel" style={{ marginTop: 20 }}>
              <h2>Entreprises enregistrées</h2>
              <SavedCompanies company={company} onLoad={setCompany} />
            </div>
          </div>
          <div className="panel">
            <h2>Aperçu &amp; téléchargement</h2>
            <DocumentPreview company={company} validation={validation} />
          </div>
        </div>
      ) : (
        <div className="layout" style={{ gridTemplateColumns: '1fr' }}>
          <BatchPanel />
        </div>
      )}
    </div>
  )
}
