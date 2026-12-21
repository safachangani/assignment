import { useState, useRef } from 'react'
import './crop-modal.css'

const CIRCLE = 0.74 // circle diameter as a share of the frame
const START_ZOOM = 1.3

function ImageIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <path d="m3 16 5-5 9 9M14 14l3-3 4 4" />
      <circle cx="15.5" cy="8.5" r="1" />
    </svg>
  )
}

// keeps the image covering the whole circle
const clamp = (value, length) => {
  const max = (length - CIRCLE) / 2
  return Math.min(max, Math.max(-max, value))
}

export default function CropModal({ src, onCancel, onSave }) {
  const [zoom, setZoom] = useState(START_ZOOM)
  const [pos, setPos] = useState({ x: 0, y: 0 }) // share of the frame
  const [ratio, setRatio] = useState(1) // image width / height
  const imgRef = useRef(null)
  const last = useRef(null)

  // image size as a share of the frame: the shorter side fills it at zoom 1
  const width = zoom * Math.max(1, ratio)
  const height = zoom * Math.max(1, 1 / ratio)

  const startDrag = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = { x: e.clientX, y: e.clientY }
  }

  const drag = (e) => {
    if (!last.current) return
    const size = e.currentTarget.clientWidth
    const dx = (e.clientX - last.current.x) / size
    const dy = (e.clientY - last.current.y) / size
    last.current = { x: e.clientX, y: e.clientY }
    setPos((p) => ({ x: clamp(p.x + dx, width), y: clamp(p.y + dy, height) }))
  }

  const endDrag = () => (last.current = null)

  const changeZoom = (e) => {
    const next = Number(e.target.value)
    setZoom(next)
    const scale = next / zoom
    setPos((p) => ({ x: clamp(p.x, width * scale), y: clamp(p.y, height * scale) }))
  }

  const save = () => {
    const img = imgRef.current
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 300
    const side = (CIRCLE / width) * img.naturalWidth
    const sx = (0.5 - pos.x / width) * img.naturalWidth - side / 2
    const sy = (0.5 - pos.y / height) * img.naturalHeight - side / 2
    canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, 300, 300)
    onSave(canvas.toDataURL('image/png'))
  }

  return (
    <div className="crop-backdrop">
      <div className="crop-card" role="dialog" aria-modal="true" aria-labelledby="crop-title">
        <h2 id="crop-title">Crop your photo</h2>
        <p>For best results, use a PNG or JPG image at least 300 × 300px.</p>

        <div
          className="crop-frame"
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <img
            ref={imgRef}
            src={src}
            alt="Photo to crop"
            draggable="false"
            onLoad={(e) => setRatio(e.target.naturalWidth / e.target.naturalHeight)}
            style={{
              width: `${width * 100}%`,
              left: `${(0.5 + pos.x) * 100}%`,
              top: `${(0.5 + pos.y) * 100}%`,
            }}
          />
          <span className="crop-circle" />
        </div>

        <div className="crop-zoom">
          <ImageIcon size={15} />
          <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={changeZoom} aria-label="Zoom" />
          <ImageIcon size={20} />
        </div>

        <div className="crop-actions">
          <button type="button" className="crop-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className="crop-save" onClick={save}>Save Photo</button>
        </div>
      </div>
    </div>
  )
}