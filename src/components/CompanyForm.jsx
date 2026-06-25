import LogoUploader from './LogoUploader.jsx'
import AvenantOptions from './AvenantOptions.jsx'
import { normalizeGerants } from '../data/sineConfig.js'
import Icon from './Icon.jsx'

// Single-mode company form. Props:
//   company, onField(patch), validation {errors,warnings}, onSave?, onReset?
export default function CompanyForm({ company, onField, validation, onSave, onReset }) {
  const errors = validation?.errors || {}
  const warnings = validation?.warnings || {}
  const set = (field) => (e) => onField({ [field]: e.target.value })

  const gerants = normalizeGerants(company)
  const updateGerant = (i, patch) =>
    onField({ gerants: gerants.map((g, idx) => (idx === i ? { ...g, ...patch } : g)) })
  const addGerant = () => onField({ gerants: [...gerants, { civilite: 'M.', nom: '' }] })
  const removeGerant = (i) => onField({ gerants: gerants.filter((_, idx) => idx !== i) })

  return (
    <div>
      <label>Raison sociale *</label>
      <input type="text" value={company.raisonSociale} onChange={set('raisonSociale')} placeholder="MGS (Menuiserie Générale du Sud)" />
      {errors.raisonSociale && <div className="field-error">{errors.raisonSociale}</div>}

      <div className="row">
        <div>
          <label>Sigle (facultatif)</label>
          <input type="text" value={company.sigle} onChange={set('sigle')} placeholder="MGS" />
          <div className="field-hint">Affiché entre guillemets : « MGS ».</div>
        </div>
        <div>
          <label>Forme juridique</label>
          <input type="text" value={company.formeJuridique} onChange={set('formeJuridique')} placeholder="SARL" />
        </div>
      </div>

      <label>Matricule fiscal / RNE *</label>
      <input type="text" value={company.matriculeFiscal} onChange={set('matriculeFiscal')} placeholder="1337837/P/A/M/000" />
      {errors.matriculeFiscal && <div className="field-error">{errors.matriculeFiscal}</div>}
      {!errors.matriculeFiscal && warnings.matriculeFiscal && <div className="field-warn"><Icon name="warning" /> {warnings.matriculeFiscal}</div>}

      <label>Adresse *</label>
      <textarea rows={2} value={company.adresse} onChange={set('adresse')} placeholder="Z.I Poudrière 2, Rue les Éponges P2S3, 3002 Sfax, Tunisie" />
      {errors.adresse && <div className="field-error">{errors.adresse}</div>}

      <label>Gérant(s) *</label>
      {gerants.map((g, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
          <select
            value={g.civilite}
            onChange={(e) => updateGerant(i, { civilite: e.target.value })}
            style={{ width: 80, flex: '0 0 auto' }}
          >
            <option value="M.">M.</option>
            <option value="Mme">Mme</option>
          </select>
          <input
            type="text"
            value={g.nom}
            onChange={(e) => updateGerant(i, { nom: e.target.value })}
            placeholder="Ahmad HADRICH"
            style={{ flex: 1 }}
          />
          {gerants.length > 1 && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => removeGerant(i)}
              title="Retirer ce gérant"
              style={{ flex: '0 0 auto', padding: '8px 12px' }}
            >
              −
            </button>
          )}
        </div>
      ))}
      {errors.gerants && <div className="field-error">{errors.gerants}</div>}
      <button type="button" className="btn secondary" onClick={addGerant} style={{ marginTop: 2 }}>
        + Ajouter un gérant
      </button>

      <div className="row">
        <div>
          <label>Date de la convention-cadre *</label>
          <input type="date" value={company.dateConventionCadre} onChange={set('dateConventionCadre')} />
          {errors.dateConventionCadre && <div className="field-error">{errors.dateConventionCadre}</div>}
        </div>
        <div>
          <label>Date de signature (« Fait à Sfax, le ») *</label>
          <input type="date" value={company.dateSignature} onChange={set('dateSignature')} />
          {errors.dateSignature && <div className="field-error">{errors.dateSignature}</div>}
        </div>
      </div>

      <h3>Logo de l'entreprise</h3>
      <LogoUploader value={company.logo} onChange={(logo) => onField({ logo })} />

      <h3>Avenants</h3>
      <AvenantOptions company={company} onField={onField} />

      <div className="btn-row">
        {onSave && <button type="button" className="btn secondary" onClick={onSave}><Icon name="save" /> Enregistrer l'entreprise</button>}
        {onReset && <button type="button" className="btn ghost" onClick={onReset}>Réinitialiser</button>}
      </div>
    </div>
  )
}
