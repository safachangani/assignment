import { useEffect } from 'react'
import { CalendarDays, Clock, Phone, Video, Wallet, X } from 'lucide-react'
import { conflictsOf, dateLabel, firstName, money, respondIn, timeRange, typeLabel, tzLabel } from './calls'
import './calls.css'

/* Right-hand side panel opened by "View details" on a call request */
export default function RequestPanel({ request: r, requests, now, modalOpen, onClose, onAccept, onDecline }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !modalOpen) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen, onClose])

  const name = firstName(r)
  const conflicts = conflictsOf(r, requests)

  return (
    <div className="rp-wrap">
      <div className="rp-overlay" onClick={onClose} />

      <aside className="rp-panel" role="dialog" aria-label={`Request from ${r.name}`}>
        <button type="button" className="rp-close" aria-label="Close" onClick={onClose}>
          <X size={20} strokeWidth={1.5} />
        </button>

        <header className="rp-head">
          {r.avatar
            ? <img className="rp-ava" src={r.avatar} alt="" />
            : <span className="rp-ava">{r.name[0]}</span>}
          <div className="rp-who">
            <h2>{r.name}</h2>
            <p>{r.handle}{r.since ? ` · Fan since ${r.since}` : ''}</p>
            <div className="rp-chips">
              {r.note && <span className="rp-chip">{r.note}</span>}
              <span className="rp-chip rp-chip-amber">
                <Clock size={14} strokeWidth={1.8} /> Respond in {respondIn(r, now)}
              </span>
            </div>
          </div>
        </header>

        <div className="rp-body">
          <div className="rp-row">
            <span className="rp-ico">
              {r.type === 'video' ? <Video size={17} strokeWidth={1.5} /> : <Phone size={17} strokeWidth={1.5} />}
            </span>
            <div>
              <small>Call</small>
              <b>{typeLabel(r)} call · {r.durationMin} min</b>
            </div>
          </div>

          <div className="rp-row">
            <span className="rp-ico"><CalendarDays size={17} strokeWidth={1.5} /></span>
            <div>
              <small>When</small>
              <b>{dateLabel(r)} · {timeRange(r)} {tzLabel(r.startsAt)}</b>
              {conflicts > 0 && (
                <p>{conflicts} other request{conflicts > 1 ? 's' : ''} for this time — the first one you accept gets the slot</p>
              )}
            </div>
          </div>

          <div className="rp-row">
            <span className="rp-ico"><Wallet size={17} strokeWidth={1.5} /></span>
            <div>
              <small>Payment</small>
              <b>{money(r.price)} paid</b>
              <p>Held safely until you accept. Refunded to {name} automatically if you decline.</p>
            </div>
          </div>

          {r.message && (
            <div className="rp-msg">
              <strong>Message from {name}</strong>
              <p>“{r.message}”</p>
            </div>
          )}
        </div>

        <footer className="rp-foot">
          <button type="button" className="rp-btn rp-btn-decline" onClick={onDecline}>Decline</button>
          <button type="button" className="rp-btn rp-btn-accept" onClick={onAccept}>Accept</button>
        </footer>
      </aside>
    </div>
  )
}