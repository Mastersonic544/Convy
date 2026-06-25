import { useMemo, useState } from 'react'
import CompanyForm from './components/CompanyForm.jsx'
import DocumentPreview from './components/DocumentPreview.jsx'
import SavedCompanies from './components/SavedCompanies.jsx'
import RneDropzone from './components/RneDropzone.jsx'
import OnboardingWizard from './components/OnboardingWizard.jsx'
import Icon from './components/Icon.jsx'
import { createCompany, validate } from './controllers/conventionController.js'

export default function App() {
  const [company, setCompany] = useState(() => createCompany())
  const [wizard, setWizard] = useState(false)

  const onField = (patch) => setCompany((c) => ({ ...c, ...patch }))
  const reset = () => setCompany(createCompany())
  const validation = useMemo(() => validate(company), [company])

  return (
    <div>
      <header className="app-header">
        <img src="/sine-logo.png" alt="SINE" />
        <h1>Conventiontly</h1>
        <span className="tagline">« SINE, votre partenaire écologique »</span>
      </header>

      <div className="cta-banner">
        <div>
          <strong><Icon name="camera" /> Sur mobile ?</strong> Générez en 3 étapes : photographiez le RNE, recadrez le logo, vérifiez et téléchargez.
        </div>
        <button className="btn" onClick={() => setWizard(true)}><Icon name="camera" /> Démarrer depuis une photo</button>
      </div>

      {wizard && (
        <OnboardingWizard
          company={company}
          onField={onField}
          validation={validation}
          onClose={() => setWizard(false)}
        />
      )}

      <div className="layout">
        <div>
          <div className="panel">
            <h2>Pré-remplissage automatique (RNE / document)</h2>
            <RneDropzone onApply={(fields) => onField(fields)} />
          </div>
          <div className="panel" style={{ marginTop: 20 }}>
            <h2>Informations de l'entreprise</h2>
            <CompanyForm company={company} onField={onField} validation={validation} onReset={reset} />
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
    </div>
  )
}
