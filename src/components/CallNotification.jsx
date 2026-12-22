import { useState } from 'react'
import { Video, X } from 'lucide-react'
import { firstName, minsLeft, phaseOf, typeLabel, MIN } from './calls'
import './calls.css'

/*
  Floating popup, shown on any page:
   - 'soon'  (join window open, <= 10 min before): "Remind me in 5 min" / "Open lobby"
   - 'live'  (creator is late, call already started): "Dismiss" / "Join now"
*/
export default function CallNotification({ calls, hidden = false, onOpenLobby, onJoin = () => {} }) {
  const { now, upcoming } = calls
  const [dismissed, setDismissed] = useState({}) // `${id}:${phase}` -> true
  const [snooze, setSnooze] = useState({})       // id -> timestamp until which 'soon' is muted

  if (hidden) return null

  const target = upcoming
    .map((c) => ({ c, p: phaseOf(c, now) }))
    .filter(({ c, p }) =>
      (p === 'live' || p === 'soon') &&
      !dismissed[`${c.id}:${p}`] &&
      !(p === 'soon' && (snooze[c.id] || 0) > now))
    .sort((a, b) => (b.p === 'live') - (a.p === 'live'))[0]

  if (!target) return null
  const { c, p } = target
  const live = p === 'live'

  const close = () => setDismissed((d) => ({ ...d, [`${c.id}:${p}`]: true }))
  const remind = () => setSnooze((s) => ({ ...s, [c.id]: Date.now() + 5 * MIN }))

  return (
    <div className="cn-toast" role="alert" key={`${c.id}:${p}`}>
      <button type="button" className="cn-close" aria-label="Close" onClick={close}>
        <X size={18} strokeWidth={1.5} />
      </button>

      <div className="cn-top">
        {c.avatar ? <img className="cn-ava" src={c.avatar} alt="" /> : <span className="cn-ava">{c.name[0]}</span>}
        <div className="cn-text">
          <div className={`cn-eyebrow${live ? ' cn-eyebrow-live' : ''}`}>
            {live && <i className="cn-dot" />}
            {live ? 'LIVE NOW' : `STARTS IN ${minsLeft(c, now)} MIN`}
          </div>
          <div className="cn-title">
            {live ? `${firstName(c)} is waiting — your call has started` : `Your call with ${firstName(c)} is coming up`}
          </div>
          <div className="cn-meta">{c.name} · {typeLabel(c)} · {c.durationMin} min</div>
        </div>
      </div>

      <div className="cn-actions">
        <button type="button" className="cn-btn" onClick={live ? close : remind}>
          {live ? 'Dismiss' : 'Remind me in 5 min'}
        </button>
        <button
          type="button"
          className={`cn-btn cn-primary${live ? ' cn-red' : ''}`}
          onClick={() => { close(); live ? onJoin(c) : onOpenLobby(c) }}
        >
          <Video size={16} strokeWidth={1.6} /> {live ? 'Join now' : 'Open lobby'}
        </button>
      </div>
    </div>
  )
}