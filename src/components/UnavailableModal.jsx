import { useState } from 'react'
import { X, ChevronLeft, ChevronRight, CalendarDays, TriangleAlert } from 'lucide-react'

const ts = (y, m, d) => new Date(y, m, d).getTime()
// the design is set in October 2026, with "today" as Oct 12
const TODAY = ts(2026, 9, 12)
const BOOKED = [
  { name: 'Ananya Rao', at: ts(2026, 9, 21), when: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', at: ts(2026, 9, 22), when: 'Thu, Oct 22 · 2:00 PM · Video' },
]
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const long = (t) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export default function UnavailableModal({ blocked, onClose, onAdd }) {
  const [view, setView] = useState(new Date(2026, 9, 1))
  const [sel, setSel] = useState({ a: null, b: null })
  const [note, setNote] = useState('')

  const y = view.getFullYear(), m = view.getMonth()
  const lead = (new Date(y, m, 1).getDay() + 6) % 7
  const count = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)]

  const isBlocked = (t) => blocked.some((b) => t >= b.start && t <= b.end)
  const isOff = (t) => t < TODAY || isBlocked(t)

  const pick = (t) => {
    const { a, b } = sel
    if (!a || b || t < a) return setSel({ a: t, b: null })
    for (let x = a; x <= t; x += 86400000) {
      if (isBlocked(x)) return setSel({ a: t, b: null })
    }
    setSel({ a, b: t })
  }

  const start = sel.a
  const end = sel.b ?? sel.a
  const days = start ? Math.round((end - start) / 86400000) + 1 : 0
  const hits = start ? BOOKED.filter((c) => c.at >= start && c.at <= end) : []

  const notes = blocked
    .filter((b) => new Date(b.start).getMonth() === m && new Date(b.start).getFullYear() === y)
    .map((b) => {
      const s = new Date(b.start), e = new Date(b.end)
      const mon = s.toLocaleDateString('en-US', { month: 'short' })
      return `${mon} ${s.getDate()}–${e.getDate()} is already unavailable (${b.title})`
    })

  return (
    <div className="um-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="um" role="dialog" aria-modal="true">
        <button type="button" className="um-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <h2>Add unavailable days</h2>
        <p className="um-sub">Pick the days you’re not available. No one can book you on these days.</p>

        <div className="um-cal">
          <div className="um-cal-head">
            <button type="button" onClick={() => setView(new Date(y, m - 1, 1))} aria-label="Previous month"><ChevronLeft size={18} /></button>
            <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
            <button type="button" onClick={() => setView(new Date(y, m + 1, 1))} aria-label="Next month"><ChevronRight size={18} /></button>
          </div>
          <div className="um-grid um-week">{WEEK.map((w) => <span key={w}>{w}</span>)}</div>
          <div className="um-grid">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />
              const t = ts(y, m, d)
              const off = isOff(t)
              const isStart = start && t === start
              const isEnd = start && t === end
              const inside = start && t > start && t < end
              return (
                <button
                  key={i} type="button" disabled={off} onClick={() => pick(t)}
                  className={[
                    'um-day',
                    off && 'um-off',
                    inside && 'um-in',
                    (isStart || isEnd) && 'um-edge',
                    isStart && 'um-l',
                    isEnd && 'um-r',
                  ].filter(Boolean).join(' ')}
                >{d}</button>
              )
            })}
          </div>
          {notes.map((n) => <p className="um-already" key={n}>{n}</p>)}
        </div>

        <div className="um-summary">
          <CalendarDays size={16} />
          {start
            ? <span>{long(start)}{end !== start && ` – ${long(end)}`} · {days} {days === 1 ? 'day' : 'days'} unavailable</span>
            : <span className="um-muted">Pick the first day, then the last day</span>}
        </div>

        <label className="um-label" htmlFor="um-note">Note for yourself (optional)</label>
        <input id="um-note" className="um-input" value={note} onChange={(e) => setNote(e.target.value)} />

        {hits.length > 0 && (
          <div className="um-warn">
            <p className="um-warn-title"><TriangleAlert size={16} /> {hits.length} booked {hits.length === 1 ? 'call falls' : 'calls fall'} on these days</p>
            {hits.map((c) => <p className="um-call" key={c.name}><strong>{c.name}</strong> <span>{c.when}</span></p>)}
            <p className="um-warn-foot">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get
              your booking link to pick another time.
            </p>
          </div>
        )}

        <div className="um-actions">
          <button type="button" className="um-cancel" onClick={onClose}>Cancel</button>
          <button type="button" className="um-add" disabled={!start}
                  onClick={() => onAdd({ start, end, title: note.trim() || 'Unavailable' })}>
            Add unavailable days
          </button>
        </div>
      </div>
    </div>
  )
}