import { useRef, useState } from 'react'

// Drag-to-select crop editor. Works with mouse AND touch (Pointer Events).
// Props: src (dataURL), onApply(cropRect|null), onCancel?, maxHeight, hint
export default function CropEditor({ src, onApply, onCancel, maxHeight = 240, hint }) {
  const imgRef = useRef(null)
  const [sel, setSel] = useState(null) // {x,y,w,h} in displayed px
  const [start, setStart] = useState(null)
  const [natural, setNatural] = useState({ w: 1, h: 1 })

  const pos = (e) => {
    const rect = imgRef.current.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(e.clientX - rect.left, rect.width)),
      y: Math.max(0, Math.min(e.clientY - rect.top, rect.height)),
    }
  }

  const onDown = (e) => {
    e.preventDefault()
    imgRef.current.setPointerCapture?.(e.pointerId)
    setStart(pos(e))
    setSel(null)
  }
  const onMove = (e) => {
    if (!start) return
    const p = pos(e)
    setSel({ x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) })
  }
  const onUp = () => setStart(null)

  const apply = () => {
    const el = imgRef.current
    if (!sel || sel.w < 5 || sel.h < 5) {
      onApply(null) // no selection → whole image (auto-trim still runs)
      return
    }
    const sx = natural.w / el.clientWidth
    const sy = natural.h / el.clientHeight
    onApply({ x: sel.x * sx, y: sel.y * sy, w: sel.w * sx, h: sel.h * sy })
  }

  return (
    <div className="callout info" style={{ position: 'relative' }}>
      <div className="field-hint" style={{ marginBottom: 6 }}>
        {hint || "Tracez un rectangle sur la zone à conserver, puis « Appliquer » (ou laissez vide pour l'image entière)."}
      </div>
      <div style={{ position: 'relative', display: 'inline-block', userSelect: 'none', maxWidth: '100%' }}>
        <img
          ref={imgRef}
          src={src}
          alt="À recadrer"
          style={{ maxWidth: '100%', maxHeight, display: 'block', cursor: 'crosshair', touchAction: 'none' }}
          onLoad={(e) => setNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          draggable={false}
        />
        {sel && (
          <div
            style={{
              position: 'absolute',
              left: sel.x, top: sel.y, width: sel.w, height: sel.h,
              border: '2px solid var(--green)', background: 'rgba(91,127,47,0.18)', pointerEvents: 'none',
            }}
          />
        )}
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={apply}>Appliquer</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Annuler</button>}
      </div>
    </div>
  )
}
