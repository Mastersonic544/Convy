import { sineConfig } from '../data/sineConfig.js'

const cfgV = sineConfig.valorisable
const cfgN = sineConfig.nonValorisable

// Avenant selection + Article 9 fields. `company` + `onField(patch)`.
export default function AvenantOptions({ company, onField }) {
  const av = company.avenants || {}
  const setAvenant = (key, checked) => onField({ avenants: { ...av, [key]: checked } })

  return (
    <div>
      <p className="field-hint" style={{ marginTop: 0 }}>
        La convention-cadre est toujours générée. Choisissez les avenants à y joindre.
      </p>

      <label className="checkbox-line">
        <input type="checkbox" checked={!!av.valorisable} onChange={(e) => setAvenant('valorisable', e.target.checked)} />
        <span>Avenant — déchets <strong>valorisables</strong> (recyclables)</span>
      </label>

      {av.valorisable && (
        <div style={{ paddingLeft: 24, marginBottom: 8 }}>
          <label>Option de l'Article 9 (modalités financières)</label>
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
        </div>
      )}

      <label className="checkbox-line">
        <input type="checkbox" checked={!!av.nonValorisable} onChange={(e) => setAvenant('nonValorisable', e.target.checked)} />
        <span>Avenant — déchets <strong>non valorisables</strong> (DAOM)</span>
      </label>

      {av.nonValorisable && (
        <div style={{ paddingLeft: 24 }}>
          <label>Tarif (Article 9)</label>
          <input
            type="text"
            value={company.tarifVoyage || ''}
            placeholder={cfgN.tarifVoyageDefaut}
            onChange={(e) => onField({ tarifVoyage: e.target.value })}
          />
          <div className="field-hint">Conditions par défaut : {cfgN.conditionsDefaut.join(' · ')}</div>
        </div>
      )}
    </div>
  )
}
