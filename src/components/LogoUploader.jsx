import { useCallback, useEffect, useRef, useState } from 'react'
import { processImage, fileToDataUrl, isAcceptedType, fileFromPaste } from '../services/logoService.js'
import CropEditor from './CropEditor.jsx'
import Icon from './Icon.jsx'

// Controlled component: `value` is the processed PNG dataURL, `onChange(dataUrl|null)`.
export default function LogoUploader({ value, onChange }) {
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  const [rawUrl, setRawUrl] = useState(null) // original (for re-cropping)
  const [cropping, setCropping] = useState(false)
  const inputRef = useRef(null)

  const ingest = useCallback(
    async (file) => {
      setError('')
      if (!isAcceptedType(file)) {
        setError('Format non supporté (PNG, JPG, JFIF, WEBP).')
        return
      }
      try {
        const dataUrl = await fileToDataUrl(file)
        setRawUrl(dataUrl)
        const processed = await processImage(dataUrl, { trim: true })
        onChange(processed)
      } catch (e) {
        setError(e.message || 'Image illisible.')
      }
    },
    [onChange],
  )

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const file = e.dataTransfer.files?.[0]
    if (file) ingest(file)
  }

  // Global paste support (screenshots).
  useEffect(() => {
    const handler = (e) => {
      const file = fileFromPaste(e)
      if (file) ingest(file)
    }
    window.addEventListener('paste', handler)
    return () => window.removeEventListener('paste', handler)
  }, [ingest])

  const remove = () => {
    setRawUrl(null)
    setError('')
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <div
        className={`logo-drop${drag ? ' drag' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
      >
        <div><Icon name="camera" /> Glissez un logo ici, cliquez pour choisir,<br />ou collez une capture (Ctrl+V)</div>
        <div className="field-hint">PNG, JPG, JFIF, WEBP — les bords blancs sont rognés automatiquement.</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,.jfif"
          style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && ingest(e.target.files[0])}
        />
      </div>

      {error && <div className="field-error">{error}</div>}

      {value && (
        <div className="logo-preview">
          <img src={value} alt="Aperçu logo" />
          <div className="btn-row" style={{ marginTop: 0 }}>
            {rawUrl && (
              <button type="button" className="btn ghost" onClick={() => setCropping(true)}>
                Recadrer
              </button>
            )}
            <button type="button" className="btn ghost" onClick={remove}>
              Retirer
            </button>
          </div>
        </div>
      )}

      {cropping && rawUrl && (
        <CropEditor
          src={rawUrl}
          onCancel={() => setCropping(false)}
          onApply={async (crop) => {
            try {
              const processed = await processImage(rawUrl, { crop, trim: true })
              onChange(processed)
            } catch (e) {
              setError(e.message || 'Recadrage impossible.')
            }
            setCropping(false)
          }}
        />
      )}
    </div>
  )
}
