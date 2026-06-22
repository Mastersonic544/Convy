import { useState } from 'react'
import BatchPanel from './components/BatchPanel.jsx'
import CompanyForm from './components/CompanyForm.jsx'
import DocumentPreview from './components/DocumentPreview.jsx'

export default function App() {
  const [tab, setTab] = useState('single')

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
          <div className="panel">
            <h2>Informations de l'entreprise</h2>
            <CompanyForm />
          </div>
          <div className="panel">
            <h2>Aperçu</h2>
            <DocumentPreview />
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
