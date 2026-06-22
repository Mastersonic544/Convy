import { useCallback, useEffect, useRef, useState } from 'react'
import { processImage, fileToDataUrl, isAcceptedType, fileFromPaste } from '../services/logoService.js'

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
        <div>📷 Glissez un logo ici, cliquez pour choisir,<br />ou collez une capture (Ctrl+V)</div>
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

// Minimal drag-to-select crop editor rendered inline.
function CropEditor({ src, onApply, onCancel }) {
  const imgRef = useRef(null)
  const [sel, setSel] = useState(null) // {x,y,w,h} in displayed px
  const [start, setStart] = useState(null)
  const [natural, setNatural] = useState({ w: 1, h: 1 })

  const onDown = (e) => {
    const rect = imgRef.current.getBoundingClientRect()
    setStart({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    setSel(null)
  }
  const onMove = (e) => {
    if (!start) return
    const rect = imgRef.current.getBoundingClientRect()
    const x2 = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
    const y2 = Math.max(0, Math.min(e.clientY - rect.top, rect.height))
    setSel({ x: Math.min(start.x, x2), y: Math.min(start.y, y2), w: Math.abs(x2 - start.x), h: Math.abs(y2 - start.y) })
  }
  const onUp = () => setStart(null)

  const apply = () => {
    const el = imgRef.current
    if (!sel || sel.w < 5 || sel.h < 5) {
      onApply(null) // no selection → use full image (auto-trim still runs)
      return
    }
    const sx = natural.w / el.clientWidth
    const sy = natural.h / el.clientHeight
    onApply({ x: sel.x * sx, y: sel.y * sy, w: sel.w * sx, h: sel.h * sy })
  }

  return (
    <div className="callout info" style={{ position: 'relative' }}>
      <div className="field-hint" style={{ marginBottom: 6 }}>
        Tracez un rectangle sur la zone à conserver, puis « Appliquer » (ou laissez vide pour l'image entière).
      </div>
      <div style={{ position: 'relative', display: 'inline-block', userSelect: 'none', maxWidth: '100%' }}>
        <img
          ref={imgRef}
          src={src}
          alt="À recadrer"
          style={{ maxWidth: '100%', maxHeight: 240, display: 'block', cursor: 'crosshair' }}
          onLoad={(e) => setNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
          onMouseDown={onDown}
          onMouseMove={onMove}
          onMouseUp={onUp}
          draggable={false}
        />
        {sel && (
          <div
            style={{
              position: 'absolute',
              left: sel.x, top: sel.y, width: sel.w, height: sel.h,
              border: '2px solid #5b7f2f', background: 'rgba(91,127,47,0.15)', pointerEvents: 'none',
            }}
          />
        )}
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={apply}>Appliquer</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Annuler</button>
      </div>
    </div>
  )
}
