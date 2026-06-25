import { useRef, useState } from 'react'
import { importDocument } from '../controllers/importController.js'
import { fileToDataUrl, processImage, isAcceptedType } from '../services/logoService.js'
import CropEditor from './CropEditor.jsx'
import CompanyForm from './CompanyForm.jsx'
import DocumentPreview from './DocumentPreview.jsx'
import Icon from './Icon.jsx'

const STEPS = ['Photo du RNE', 'Logo', 'Vérifier & générer']

// Mobile-first 3-step flow: 1) photo → scan, 2) crop the logo from the photo,
// 3) audit the auto-filled data and generate. Props: company, onField, validation, onClose.
export default function OnboardingWizard({ company, onField, validation, onClose }) {
  const [step, setStep] = useState(1)
  const [imageUrl, setImageUrl] = useState(null) // captured photo dataURL (for cropping)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [found, setFound] = useState(null)
  const [error, setError] = useState('')
  const [logoError, setLogoError] = useState('')
  const camRef = useRef(null)
  const fileRef = useRef(null)

  const scan = async (file) => {
    if (!file) return
    setError('')
    setFound(null)
    setBusy(true)
    setProgress({ stage: 'Préparation', pct: 3 })
    try {
      // Keep the image so the user can crop the logo from it in step 2.
      if (isAcceptedType(file)) {
        try { setImageUrl(await fileToDataUrl(file)) } catch { /* non-image (e.g. PDF) */ }
      } else {
        setImageUrl(null)
      }
      const res = await importDocument(file, (p) => setProgress(p))
      if (res.fields && Object.keys(res.fields).length) onField(res.fields)
      setFound(res.found)
    } catch (e) {
      setError(e.message || 'Lecture impossible.')
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  const applyCrop = async (rect) => {
    setLogoError('')
    try {
      const logo = await processImage(imageUrl, { crop: rect, trim: true })
      onField({ logo })
    } catch (e) {
      setLogoError(e.message || 'Recadrage impossible.')
    }
  }

  const errCount = Object.keys(validation?.errors || {}).length

  return (
    <div className="wizard-overlay">
      <div className="wizard">
        <div className="wizard-head">
          <strong>Génération depuis une photo</strong>
          <button className="btn ghost" onClick={onClose} aria-label="Fermer"><Icon name="close" /></button>
        </div>

        <div className="wizard-steps">
          {STEPS.map((label, i) => (
            <div key={label} className={`wizard-step${step === i + 1 ? ' active' : ''}${step > i + 1 ? ' done' : ''}`}>
              <span className="num">{step > i + 1 ? <Icon name="check" size={14} /> : i + 1}</span>
              <span className="lbl">{label}</span>
            </div>
          ))}
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div>
              <p>Prenez une photo nette du document RNE (ou choisissez un fichier). Le texte français est extrait automatiquement.</p>
              <div className="btn-row">
                <button className="btn" disabled={busy} onClick={() => camRef.current?.click()}><Icon name="camera" /> Prendre une photo</button>
                <button className="btn secondary" disabled={busy} onClick={() => fileRef.current?.click()}><Icon name="folder" /> Choisir un fichier</button>
              </div>
              <input ref={camRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={(e) => scan(e.target.files?.[0])} />
              <input ref={fileRef} type="file" accept="image/*,.pdf,.docx,.xlsx,.xls,.txt" style={{ display: 'none' }} onChange={(e) => scan(e.target.files?.[0])} />

              {busy && progress && (
                <div className="callout info">
                  {progress.stage}… {progress.pct ? `${Math.round(progress.pct)} %` : ''}
                  <div className="bar"><div style={{ width: `${progress.pct || 5}%` }} /></div>
                  <div className="field-hint">L’OCR d’une photo peut prendre quelques secondes (1ʳᵉ fois : chargement du moteur).</div>
                </div>
              )}
              {error && <div className="callout error">{error}</div>}
              {found && (
                <div className="callout info">
                  {found.length > 0
                    ? <><Icon name="check" /> {found.length} champ(s) détecté(s) : {found.join(', ')}.</>
                    : <>Aucun champ reconnu — vous pourrez tout saisir à l’étape 3.</>}
                  {imageUrl && <div className="field-hint">Photo prête pour le recadrage du logo (étape 2).</div>}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <p>Sélectionnez l’emplacement du <strong>logo de l’entreprise</strong> sur la photo (tracez un rectangle), ou passez cette étape.</p>
              {imageUrl ? (
                <CropEditor
                  src={imageUrl}
                  maxHeight={360}
                  hint="Tracez un rectangle autour du logo, puis « Appliquer »."
                  onApply={applyCrop}
                />
              ) : (
                <div className="callout warn">Aucune photo disponible à recadrer (fichier non-image). Vous pourrez ajouter un logo à l’étape 3.</div>
              )}
              {logoError && <div className="field-error">{logoError}</div>}
              {company.logo && (
                <div className="logo-preview">
                  <img src={company.logo} alt="Logo" />
                  <span className="field-hint"><Icon name="check" size={14} /> Logo enregistré</span>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div>
              <p>Vérifiez les informations extraites, complétez si besoin, puis générez les documents.</p>
              {errCount > 0 && <div className="callout warn">{errCount} champ(s) requis à compléter avant génération.</div>}
              <CompanyForm company={company} onField={onField} validation={validation} />
              <h3>Documents</h3>
              <DocumentPreview company={company} validation={validation} />
            </div>
          )}
        </div>

        <div className="wizard-nav">
          <button className="btn ghost" disabled={step === 1} onClick={() => setStep((s) => s - 1)}><Icon name="arrowLeft" /> Précédent</button>
          {step < 3 ? (
            <button className="btn" onClick={() => setStep((s) => s + 1)}>Suivant <Icon name="arrowRight" /></button>
          ) : (
            <button className="btn secondary" onClick={onClose}>Terminer</button>
          )}
        </div>
      </div>
    </div>
  )
}
