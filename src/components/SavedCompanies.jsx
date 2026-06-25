import { useEffect, useState } from 'react'
import { list, save, remove } from '../controllers/storageController.js'
import { formatDateFR } from '../data/sineConfig.js'
import Icon from './Icon.jsx'

// localStorage-backed list. Props: company (current), onLoad(company).
export default function SavedCompanies({ company, onLoad }) {
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')

  const refresh = () => setItems(list())
  useEffect(refresh, [])

  const onSave = () => {
    if (!company.raisonSociale?.trim()) {
      setMsg('Renseignez au moins la raison sociale avant d\'enregistrer.')
      return
    }
    const rec = save(company)
    setMsg(rec ? `« ${rec.name} » enregistrée.` : 'Échec de l\'enregistrement (espace de stockage saturé ?).')
    refresh()
  }

  const onDelete = (id) => {
    remove(id)
    refresh()
  }

  return (
    <div>
      <div className="btn-row" style={{ marginTop: 0 }}>
        <button type="button" className="btn secondary" onClick={onSave}><Icon name="save" /> Enregistrer l'entreprise actuelle</button>
      </div>
      {msg && <div className="callout info">{msg}</div>}

      {items.length === 0 ? (
        <div className="empty-state">Aucune entreprise enregistrée. Les données restent sur cet appareil (localStorage).</div>
      ) : (
        <div style={{ marginTop: 10 }}>
          {items.map((it) => (
            <div className="saved-item" key={it.id}>
              {it.company.logo ? (
                <img src={it.company.logo} alt="" style={{ height: 32, width: 'auto', borderRadius: 4 }} />
              ) : null}
              <div className="meta">
                <strong>{it.name}</strong>
                <span>{it.matriculeFiscal || '—'} · enregistrée le {formatDateFR(new Date(it.savedAt).toISOString().slice(0, 10))}</span>
              </div>
              <button type="button" className="btn ghost" onClick={() => { onLoad({ ...it.company }); setMsg(`« ${it.name} » chargée.`) }}>
                Charger
              </button>
              <button type="button" className="btn ghost" onClick={() => onDelete(it.id)}>Supprimer</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
