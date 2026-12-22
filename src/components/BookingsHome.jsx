import { useState } from 'react'
import RequestPanel from './RequestPanel'
import DeclineModal from './DeclineModal'
import {
  CalendarDays, Check, ChevronRight, Clock, Ellipsis, Phone, Radio, Sparkles, TrendingUp, Video,
} from 'lucide-react'
import {
  conflictsOf, dateLabel, firstName, inLabel, isToday, minsAgo, minsLeft, money, opensAtLabel,
  phaseOf, respondIn,
  tile, timeOnly, timeRange, typeLabel,
} from './calls'
import './calls.css'

const STATS = [
  { label: 'Total live streams', value: '1,000', delta: '+12' },
  { label: 'Total video calls', value: '1,000', delta: '+12' },
  { label: 'Total audio calls', value: '1,000', delta: '+12' },
  { label: 'Total bookings', value: '1,000', delta: '+12' },
]

const TypeIcon = ({ c, size = 12 }) =>
  c.type === 'video' ? <Video size={size} strokeWidth={1.6} /> : <Phone size={size} strokeWidth={1.6} />

/* photo if c.avatar is set, otherwise the first letter */
const Ava = ({ c, className = '' }) =>
  c.avatar
    ? <img className={`bc-ava ${className}`} src={c.avatar} alt="" />
    : <span className={`bc-ava ${className}`}>{c.name[0]}</span>

export default function BookingsHome({ calls, onManage, onJoin = (c) => console.log('join call', c.id) }) {
  const { now, requests, upcoming, accept, decline, cancelCall, cancelAll, toast } = calls
  const [menuId, setMenuId] = useState(null) // which upcoming row's ⋯ menu is open
  const [panelId, setPanelId] = useState(null)     // View details side panel
  const [declineId, setDeclineId] = useState(null) // Decline modal
  const panelReq = requests.find((r) => r.id === panelId)
  const declineReq = requests.find((r) => r.id === declineId)
  const next = upcoming[0]
  const nextPhase = next ? phaseOf(next, now) : null

  return (
    <>
      <div className="bc-head">
        <div>
          <h1 className="db-title">Bookings</h1>
          <p className="db-subtitle">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <button type="button" className="bc-manage" onClick={onManage}>
          <CalendarDays size={18} strokeWidth={1.5} /> Manage availability &amp; Pricing
        </button>
      </div>

      <div className="bc-stats">
        {STATS.map((s) => (
          <div key={s.label} className="bc-stat">
            <div className="bc-stat-top">
              <span className="bc-stat-icon"><Radio size={16} strokeWidth={1.6} /></span>
              <div>
                <div className="bc-stat-label">{s.label}</div>
                <div className="bc-stat-value">{s.value}</div>
              </div>
            </div>
            <div className="bc-stat-delta">
              <TrendingUp size={18} strokeWidth={1.6} />
              <b>{s.delta}</b> from last week
            </div>
          </div>
        ))}
      </div>

      <div className="bc-grid">
        {/* ---------------- left column ---------------- */}
        <div className="bc-left">
          <div className="bc-past">
            <button type="button" className="bc-link">Past calls <ChevronRight size={16} /></button>
          </div>

          {requests.length > 0 && (
            <section>
              <div className="bc-sec-head">
                <div className="bc-sec-title">NEEDS YOUR RESPONSE <span className="bc-count">{requests.length}</span></div>
                <div className="bc-sec-note">Unanswered requests expire after 48h, or 2h before the call</div>
              </div>

              {requests.map((r) => (
                <article key={r.id} className={`bc-req${panelReq && panelReq.id === r.id ? ' bc-req-on' : ''}`}>
                  <div className="bc-req-top">
                    <Ava c={r} />
                    <div className="bc-req-who">
                      <div className="bc-req-line">
                        <strong>{r.name}</strong>
                        <span className="bc-type"><TypeIcon c={r} /> {typeLabel(r)} · {r.durationMin} min</span>
                      </div>
                      <div className="bc-req-sub">{r.handle} · {r.note}</div>
                    </div>
                    <div className="bc-req-right">
                      <strong>{money(r.price)}</strong>
                      <span className="bc-respond"><Clock size={13} strokeWidth={1.8} /> Respond in {respondIn(r, now)}</span>
                    </div>
                  </div>

                  <div className="bc-req-date">
                    <CalendarDays size={15} strokeWidth={1.5} /> {dateLabel(r)} · {timeRange(r)}
                  </div>

                  {conflictsOf(r, requests) > 0 && (
                    <div className="bc-conflict">
                      <Clock size={14} strokeWidth={1.6} />
                      {conflictsOf(r, requests)} other request{conflictsOf(r, requests) > 1 ? 's' : ''} for this time · the first one you accept gets the slot
                    </div>
                  )}

                  {r.blurb && <p className="bc-quote">"{r.blurb}"</p>}

                  <div className="bc-req-actions">
                    <button type="button" className="bc-link" onClick={() => setPanelId(r.id)}>View details <ChevronRight size={16} /></button>
                    <div className="bc-btns">
                      <button type="button" className="bc-btn" onClick={() => setDeclineId(r.id)}>Decline</button>
                      <button type="button" className="bc-btn bc-btn-dark" onClick={() => accept(r.id)}>Accept</button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}

          <section>
            <div className="bc-sec-head">
              <div className="bc-sec-title">UPCOMING <span className="bc-count">{upcoming.length}</span></div>
            </div>

            <div className="bc-list">
              {upcoming.length === 0 && <div className="bc-empty">No upcoming calls yet.</div>}
              {upcoming.map((c) => {
                const phase = phaseOf(c, now)
                const t = tile(c)
                return (
                  <div key={c.id} className="bc-row">
                    <div className={`bc-tile${t.top === 'TODAY' ? ' bc-tile-today' : ''}`}>
                      <small>{t.top}</small>
                      <b>{t.day}</b>
                    </div>
                    <Ava c={c} className="bc-ava-sm" />
                    <div className="bc-row-who">
                      <strong>{c.name}</strong>
                      <span><TypeIcon c={c} size={14} /> {timeRange(c)} · {typeLabel(c)} · {c.durationMin} min · {money(c.price)}</span>
                    </div>

                    {phase === 'soon' && (
                      <span className="bc-pill bc-pill-green"><Clock size={14} strokeWidth={1.8} /> Starts in {minsLeft(c, now)} min</span>
                    )}
                    {phase === 'live' && (
                      <span className="bc-pill bc-pill-red"><i /> Live</span>
                    )}

                    {phase === 'later' && isToday(c) && (
                      <span className="bc-when"><Clock size={16} strokeWidth={1.5} /> Starts in {inLabel(c, now)}</span>
                    )}

                    {phase === 'later' ? (
                      isToday(c) ? null : <button type="button" className="bc-btn bc-btn-details">Details</button>
                    ) : (
                      <button
                        type="button"
                        className={`bc-btn bc-btn-dark bc-join${phase === 'live' ? ' bc-btn-red' : ''}`}
                        onClick={() => onJoin(c)}
                      >
                        <Video size={16} strokeWidth={1.6} /> {phase === 'live' ? 'Join now' : 'Join'}
                      </button>
                    )}
                    <div className="bc-more-wrap">
                      <button
                        type="button"
                        className="bc-more"
                        aria-label="More options"
                        onClick={() => setMenuId(menuId === c.id ? null : c.id)}
                      >
                        <Ellipsis size={18} />
                      </button>
                      {menuId === c.id && (
                        <>
                          <div className="bc-menu-scrim" onClick={() => setMenuId(null)} />
                          <div className="bc-menu" role="menu">
                            <button
                              type="button" role="menuitem" className="bc-menu-item"
                              onClick={() => { cancelCall(c.id); setMenuId(null) }}
                            >
                              Cancel this call
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {upcoming.length > 0 && (
              <div className="bc-cancel-wrap">
                <button type="button" className="bc-cancel-all" onClick={cancelAll}>
                  Cancel all upcoming calls
                </button>
              </div>
            )}
          </section>
        </div>

        {/* ---------------- right column ---------------- */}
        <aside className="bc-right">
          <div className="bc-next">
            {next ? (
              <>
                <div className="bc-next-top">
                  <span className="bc-chip">{nextPhase === 'live' ? 'Live now' : 'Next call'}</span>
                  <span className="bc-next-time">
                    {nextPhase === 'live' ? `Started ${minsAgo(next, now)} min ago` : `in ${inLabel(next, now)}`}
                  </span>
                </div>
                <div className="bc-next-who">
                  <Ava c={next} className="bc-ava-dark" />
                  <div>
                    <strong>{next.name}</strong>
                    <span>
                      {tile(next).top === 'TODAY' ? 'Today' : dateLabel(next)} · {timeOnly(next)} · {typeLabel(next)} · {next.durationMin} min
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={`bc-next-btn${nextPhase === 'live' ? ' bc-next-btn-red' : ''}`}
                  disabled={nextPhase === 'later'}
                  onClick={() => onJoin(next)}
                >
                  {nextPhase === 'live' ? 'Join now' : nextPhase === 'later' ? `Opens at ${opensAtLabel(next)}` : 'Join call'}
                </button>
                <p className="bc-next-note">
                  {nextPhase === 'live'
                    ? `${firstName(next)} is waiting for you.`
                    : nextPhase === 'soon'
                      ? `Check your camera and mic in the lobby before ${firstName(next)} joins.`
                      : 'You can join 10 minutes before the call.'}
                </p>
              </>
            ) : (
              <div className="bc-next-empty">
                <span className="bc-chip">Next call</span>
                <p>No calls scheduled.</p>
              </div>
            )}
          </div>

          <div className="bc-ai">
            <Sparkles size={20} strokeWidth={1.4} />
            <span>Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <button type="button" className="bc-link bc-ai-link">View all <ChevronRight size={16} /></button>
          </div>
        </aside>
      </div>

      {panelReq && (
        <RequestPanel
          request={panelReq}
          requests={requests}
          modalOpen={!!declineReq}
          onClose={() => setPanelId(null)}
          onAccept={() => { accept(panelReq.id); setPanelId(null) }}
          onDecline={() => setDeclineId(panelReq.id)}
        />
      )}

      {declineReq && (
        <DeclineModal
          request={declineReq}
          onCancel={() => setDeclineId(null)}
          onConfirm={(info) => { decline(declineReq.id, info); setDeclineId(null); setPanelId(null) }}
        />
      )}

      {toast && (
        <div className="bc-toast" role="status" key={toast.id}>
          <Check size={18} strokeWidth={2} />
          <span>{toast.text}</span>
          <button type="button" onClick={toast.undo}>Undo</button>
        </div>
      )}
    </>
  )
}