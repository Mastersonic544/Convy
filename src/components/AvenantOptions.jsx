import { sineConfig } from '../data/sineConfig.js'

const cfgV = sineConfig.valorisable
const cfgN = sineConfig.nonValorisable

// Article 9 fields for the avenant déchets. The variant (valorisable / non
// valorisable) is chosen in the preview/download toggle; here you fill the
// financial details for each. `company` + `onField(patch)`.
export default function AvenantOptions({ company, onField }) {
  return (
    <div>
      <h3 style={{ marginTop: 4 }}>Avenant — déchets valorisables (Article 9)</h3>
      <label>Option des modalités financières</label>
      {cfgV.options.map((opt) => (
        <label className="checkbox-line" key={opt.id} style={{ fontWeight: 400 }}>
          <input
            type="radio"
            name="optionChoisie"
            checked={Number(company.optionChoisie) === opt.id}
            onChange={() => onField({ optionChoisie: opt.id })}
          />
          <span>
            <strong>{opt.id}. {opt.titre}</strong> — {opt.texte}
          </span>
        </label>
      ))}
      <label>Validation — période</label>
      <input
        type="text"
        value={company.periodeValidite || ''}
        placeholder={cfgV.periodeValiditeDefaut}
        onChange={(e) => onField({ periodeValidite: e.target.value })}
      />

      <h3>Avenant — déchets non valorisables / DAOM (Article 9)</h3>
      <label>Tarif</label>
      <input
        type="text"
        value={company.tarifVoyage || ''}
        placeholder={cfgN.tarifVoyageDefaut}
        onChange={(e) => onField({ tarifVoyage: e.target.value })}
      />
      <div className="field-hint">Conditions par défaut : {cfgN.conditionsDefaut.join(' · ')}</div>
    </div>
  )
}
