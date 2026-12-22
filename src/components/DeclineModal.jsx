import { useEffect, useState } from 'react'
import { Check, Wallet, X } from 'lucide-react'
import { dateLabel, firstName, money, timeOnly, typeLabel } from './calls'
import './calls.css'

const REASONS = [
  "I’m not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
]
const MAX = 300

/* Confirmation modal for declining a call request */
export default function DeclineModal({ request: r, onCancel, onConfirm }) {
  const [reason, setReason] = useState(REASONS[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const name = firstName(r)
  const pronoun = r.pronoun || 'their'

  return (
    <div className="dm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="dm" role="dialog" aria-modal="true" aria-label={`Decline ${name}’s request`}>
        <button type="button" className="dm-close" aria-label="Close" onClick={onCancel}>
          <X size={20} strokeWidth={1.5} />
        </button>

        <h2 className="dm-title">Decline {name}’s request?</h2>
        <p className="dm-sub">
          {dateLabel(r)} · {timeOnly(r)} · {typeLabel(r)} · {r.durationMin} min · {money(r.price)}
        </p>

        <div className="dm-label">Reason</div>
        <div className="dm-reasons">
          {REASONS.map((x) => (
            <button
              key={x}
              type="button"
              className={`dm-reason${reason === x ? ' dm-reason-on' : ''}`}
              onClick={() => setReason(x)}
            >
              {x}
            </button>
          ))}
        </div>

        <div className="dm-label dm-label-msg">Message for {name} <span>(optional)</span></div>
        <p className="dm-help">{name} will see this. A short note on why helps.</p>
        <div className="dm-area">
          <textarea
            autoFocus
            maxLength={MAX}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
          />
          <span className="dm-count">{message.length} / {MAX}</span>
        </div>

        <label className="dm-check">
          <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
          <span className="dm-box">{sendLink && <Check size={12} strokeWidth={3} />}</span>
          <span>
            <b>Send my booking link so {name} can pick another time</b>
            <small>They’ll see your open times for the next 30 days.</small>
          </span>
        </label>

        <div className="dm-info">
          <Wallet size={16} strokeWidth={1.5} />
          {name} gets {pronoun} {money(r.price)} back automatically. The slot opens up for others.
        </div>

        <div className="dm-actions">
          <button type="button" className="dm-btn" onClick={onCancel}>Cancel</button>
          <button
            type="button"
            className="dm-btn dm-btn-red"
            onClick={() => onConfirm({ reason, message: message.trim(), sendLink })}
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  )
}