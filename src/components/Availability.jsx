import { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft, Globe, ChevronDown, Plus, X, Shield, Check, ArrowUpRight,
  CalendarDays, CircleDollarSign,
} from 'lucide-react'
import UnavailableModal from './UnavailableModal'
import ConfirmModal from './ConfirmModal'
import './availability.css'

/* ---------- time helpers ---------- */
const fmt = (m) => {
  const h = Math.floor(m / 60), mm = m % 60
  return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}
const parse = (s) => {
  const [t, ap] = s.trim().split(' ')
  let [h, m] = t.split(':').map(Number)
  if (ap === 'PM' && h !== 12) h += 12
  if (ap === 'AM' && h === 12) h = 0
  return h * 60 + m
}
const range = (slot) => { const [a, b] = slot.split(' – '); return { a: parse(a), b: parse(b) } }
const TIMES = Array.from({ length: 48 }, (_, i) => i * 30)

const INITIAL = [
  { name: 'Monday', on: true, slots: ['10:00 AM – 1:00 PM', '3:00 PM – 6:00 PM'] },
  { name: 'Tuesday', on: true, slots: ['10:00 AM – 1:00 PM', '2:00 PM – 6:00 PM'] },
  { name: 'Wednesday', on: true, slots: ['10:00 AM – 6:00 PM'] },
  { name: 'Thursday', on: true, slots: ['11:00 AM – 1:00 PM', '2:00 PM – 6:00 PM'] },
  { name: 'Friday', on: true, slots: ['10:00 AM – 4:00 PM'] },
  { name: 'Saturday', on: true, slots: ['11:00 AM – 2:00 PM'] },
  { name: 'Sunday', on: false, slots: [] },
]

const RECOMMENDED = { gap: '15 min', notice: '24 hours', ahead: '30 days ahead' }
const OPTIONS = {
  gap: ['0 min', '5 min', '10 min', '15 min', '30 min'],
  notice: ['1 hour', '2 hours', '12 hours', '24 hours', '48 hours'],
  ahead: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead', '90 days ahead'],
}

const day = (y, m, d) => new Date(y, m, d).getTime()

const SHOW_TABS = true // false = plain "Availability" header, no tab bar
const INITIAL_BLOCKED = [
  { id: 1, start: day(2026, 9, 15), end: day(2026, 9, 18), title: 'Travelling' },
]

/* "Mon, Wed, Thu and Fri" */
const joinNames = (names) => {
  const s = names.map((n) => n.slice(0, 3))
  return s.length < 2 ? s.join('') : `${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}`
}

function Select({ value, options, onChange }) {
  return (
    <span className="av-select">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={14} />
    </span>
  )
}

/* custom time dropdown, matches the inline-edit frame */
function TimeSelect({ value, onChange, isBusy, isOff, autoOpen }) {
  const [open, setOpen] = useState(!!autoOpen)
  const box = useRef(null)
  const list = useRef(null)

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  useEffect(() => {
    if (!open || !list.current) return
    const on = list.current.querySelector('.on')
    if (on) list.current.scrollTop = on.offsetTop - 70
  }, [open])

  return (
    <div className="av-ts" ref={box}>
      <button type="button" className={`av-ts-btn${open ? ' av-ts-open' : ''}`} onClick={() => setOpen(!open)}>
        {fmt(value)} <ChevronDown size={14} />
      </button>
      {open && (
        <div className="av-menu">
          <div className="av-menu-list" ref={list}>
            {TIMES.map((t) => {
              const busy = isBusy(t)
              const off = busy || isOff(t)
              return (
                <button
                  key={t} type="button" disabled={off}
                  className={`av-opt${t === value ? ' on' : ''}`}
                  onClick={() => { onChange(t); setOpen(false) }}
                >
                  <span>{fmt(t)}</span>
                  {busy && <small>In use</small>}
                  {t === value && !busy && <Check size={14} />}
                </button>
              )
            })}
          </div>
          <div className="av-menu-foot">Times already in your hours are greyed out.</div>
        </div>
      )}
    </div>
  )
}

export default function Availability({ onBack, onSaved, setGuard}) {
  const [days, setDays] = useState(INITIAL)
  const [blocked, setBlocked] = useState(INITIAL_BLOCKED)
  const [rules, setRules] = useState(RECOMMENDED)
  const [editing, setEditing] = useState(null)   // { i, start, end }
  const [copyFrom, setCopyFrom] = useState(null) // index of source day
  const [picked, setPicked] = useState([])       // names of target days
  const [modal, setModal] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(false)
  const [tab, setTab] = useState('availability')
  const [leave, setLeave] = useState(null)       // { kind: 'leave' | 'tab', next }
  const snap = useRef({ days: INITIAL, blocked: INITIAL_BLOCKED, rules: RECOMMENDED })

  const change = (fn) => { fn(); setDirty(true) }

  /* ask first when there are unsaved changes */
  const attempt = (next, kind = 'leave') => {
    if (!dirty) return next()
    setCopyFrom(null); setEditing(null)
    setLeave({ kind, next })
  }

  /* lets the sidebar (in Dashboard) ask the same question */
 useEffect(() => {
  if (!setGuard) return
  setGuard((next) => {
    if (!dirty) return false
    setLeave({ kind: 'leave', next })
    return true
  })
  return () => setGuard(null)
}, [dirty, setGuard])

  const discard = () => {
    const s = snap.current, next = leave.next
    setDays(s.days); setBlocked(s.blocked); setRules(s.rules)
    setEditing(null); setCopyFrom(null); setDirty(false)
    setLeave(null)
    next()
  }

  const save = (after) => {
    setSaving(true)
    setTimeout(() => {
      snap.current = { days, blocked, rules }
      setSaving(false); setDirty(false); setToast(true)
      setTimeout(() => setToast(false), 3000)
      onSaved && onSaved()
      if (after) after()
    }, 900)
  }

  /* a target day already matches the source when it is on with identical slots */
  const isSame = (src, t) =>
    t.on && JSON.stringify(t.slots) === JSON.stringify(src.slots)

  /* close copy popover on outside click */
  useEffect(() => {
    if (copyFrom === null) return
    const close = (e) => { if (!e.target.closest('.av-pop, .av-copy')) setCopyFrom(null) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [copyFrom])

  const toggleDay = (i) => {
    setEditing(null)
    setCopyFrom(null)
    change(() => setDays(days.map((d, k) => k !== i ? d : d.on
      ? { ...d, on: false, slots: [] }
      : { ...d, on: true, slots: ['10:00 AM – 6:00 PM'] })))
  }

  const openEditor = (i) => {
    setCopyFrom(null)
    const last = Math.max(0, ...days[i].slots.map((s) => range(s).b))
    const start = Math.min(last + 60, 22 * 60)
    setEditing({ i, start, end: Math.min(start + 120, 23 * 60 + 30) })
  }

  const taken = editing ? days[editing.i].slots.map(range) : []
  const editOk = editing
    && editing.end > editing.start
    && !taken.some((s) => editing.start < s.b && editing.end > s.a)

  const commit = () => {
    if (!editOk) return
    const slot = `${fmt(editing.start)} – ${fmt(editing.end)}`
    change(() => setDays(days.map((d, k) => k !== editing.i ? d : {
      ...d, slots: [...d.slots, slot].sort((x, y) => range(x).a - range(y).a),
    })))
    setEditing(null)
  }

  /* copy hours */
  const openCopy = (i) => {
    const src = days[i]
    setPicked(days.filter((d, k) => k !== i && d.on && !isSame(src, d)).map((d) => d.name))
    setCopyFrom(i)
    setEditing(null)
  }

  const togglePick = (name) =>
    setPicked(picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name])

  const applyCopy = () => {
    const src = days[copyFrom].slots
    change(() => setDays(days.map((d, k) =>
      k !== copyFrom && picked.includes(d.name) ? { ...d, on: true, slots: [...src] } : d)))
    setCopyFrom(null)
  }

  const copyLabel = () => {
    if (picked.length === 0) return 'Copy hours'
    if (picked.length === 1) return `Copy to ${picked[0]}`
    return `Copy to ${picked.length} days`
  }

  const label = (b) => {
    const s = new Date(b.start), e = new Date(b.end)
    return {
      month: s.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      range: b.start === b.end ? `${s.getDate()}` : `${s.getDate()}–${e.getDate()}`,
    }
  }

  return (
    <div className="av">
      <button type="button" className="av-back" onClick={() => attempt(onBack)}>
        <ArrowLeft size={16} /> Bookings
      </button>

      <header className="av-head">
        <div>
          <h1>{SHOW_TABS ? 'Availability & pricing' : 'Availability'}</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="av-head-actions">
          <button type="button" className="av-tz">
            <Globe size={16} /> Asia/Kolkata (IST) <ChevronDown size={14} />
          </button>
          <button type="button" className={`av-save${dirty ? ' av-save-on' : ''}`}
                  disabled={!dirty || saving} onClick={() => save()}>
            {saving ? 'Saving…' : 'Save availability'}
          </button>
        </div>
      </header>

      {SHOW_TABS && (
        <div className="av-tabs">
          <button type="button" className={tab === 'availability' ? 'on' : ''}
                  onClick={() => tab !== 'availability' && setTab('availability')}>
            <CalendarDays size={18} /> Availability
          </button>
          <button type="button" className={tab === 'pricing' ? 'on' : ''}
                  onClick={() => tab !== 'pricing' && attempt(() => setTab('pricing'), 'tab')}>
            <CircleDollarSign size={18} /> Pricing
          </button>
        </div>
      )}

      {tab === 'pricing' ? (
        <section className="av-card">
          <h2>Pricing</h2>
          <p className="av-desc">Pricing screen comes next.</p>
        </section>
      ) : (
        <div className="av-grid">
          <section className="av-card av-weekly">
            <h2>Weekly hours</h2>
            <p className="av-desc">
              Set when you’re free. Fans and brands book from these hours — you approve every
              request. Brand calls follow your AI agent’s hours while it’s on.
            </p>

            <div className="av-rows">
              {days.map((d, i) => {
                const isEdit = editing && editing.i === i
                const sameNames = copyFrom === i
                  ? days.filter((t, k) => k !== i && isSame(d, t)).map((t) => t.name)
                  : []
                return (
                  <div className={`av-row${isEdit ? ' av-row-edit' : ''}`} key={d.name}>
                    <button type="button" className={`av-check${d.on ? ' av-check-on' : ''}`}
                            onClick={() => toggleDay(i)} aria-label={`Toggle ${d.name}`}>
                      {d.on && <Check size={14} strokeWidth={2.5} />}
                    </button>
                    <span className={`av-day${d.on ? '' : ' av-off'}`}>{d.name}</span>

                    <div className="av-slots-col">
                      {d.on ? (
                        <div className="av-slots">
                          {d.slots.map((s, k) => <span className="av-pill" key={k}>{s}</span>)}
                          {d.slots.length < 3 && !isEdit && (
                            <button type="button" className="av-plus" onClick={() => openEditor(i)}
                                    aria-label="Add hours"><Plus size={14} /></button>
                          )}
                        </div>
                      ) : <span className="av-unavail">Unavailable</span>}

                      {isEdit && (
                        <div className="av-editor">
                          <TimeSelect
                            autoOpen value={editing.start}
                            onChange={(t) => setEditing({ ...editing, start: t, end: Math.max(editing.end, t + 30) })}
                            isBusy={(t) => taken.some((s) => t >= s.a && t <= s.b)}
                            isOff={() => false}
                          />
                          <span className="av-dash">–</span>
                          <TimeSelect
                            value={editing.end}
                            onChange={(t) => setEditing({ ...editing, end: t })}
                            isBusy={(t) => taken.some((s) => t > s.a && t <= s.b)}
                            isOff={(t) => t <= editing.start}
                          />
                          <button type="button" className="av-ok" disabled={!editOk} onClick={commit}
                                  aria-label="Confirm"><Check size={16} /></button>
                          <button type="button" className="av-no" onClick={() => setEditing(null)}
                                  aria-label="Cancel"><X size={14} /></button>
                        </div>
                      )}
                    </div>

                    <div className="av-copy-wrap">
                      <button type="button"
                              className={`av-copy${copyFrom === i ? ' av-copy-on' : ''}`}
                              disabled={!d.on}
                              onClick={() => (copyFrom === i ? setCopyFrom(null) : openCopy(i))}>
                        Copy
                      </button>

                      {copyFrom === i && (
                        <div className="av-pop">
                          <h3>Copy {d.name}’s hours to</h3>
                          <p className="av-pop-sub">{d.slots.join(', ')}</p>

                          {sameNames.length > 0 && (
                            <p className="av-pop-info">
                              {joinNames(sameNames)} already {sameNames.length === 1 ? 'has' : 'have'} these
                              hours — nothing to copy there.
                            </p>
                          )}

                          {days.map((t, k) => {
                            if (k === i) return null
                            const same = isSame(d, t)
                            return (
                              <button key={t.name} type="button"
                                      className={`av-pop-row${same ? ' av-pop-same' : ''}`}
                                      disabled={same}
                                      onClick={() => togglePick(t.name)}>
                                <span className={`av-check${same || picked.includes(t.name) ? ' av-check-on' : ''}${same ? ' av-check-dim' : ''}`}>
                                  {(same || picked.includes(t.name)) && <Check size={14} strokeWidth={2.5} />}
                                </span>
                                <span className="av-pop-day">{t.name}</span>
                                {same && <small>Same hours</small>}
                                {!same && !t.on && <small>Turns it on</small>}
                              </button>
                            )
                          })}

                          <p className="av-pop-note">Replaces the hours on the days you pick.</p>
                          <div className="av-pop-actions">
                            <button type="button" className="av-pop-cancel" onClick={() => setCopyFrom(null)}>Cancel</button>
                            <button type="button" className="av-pop-go" disabled={!picked.length} onClick={applyCopy}>
                              {copyLabel()}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="av-note">
              <Shield size={16} />
              <span>
                Changes to your hours only apply to new bookings — calls already booked won’t
                change. Every request needs your approval, and unanswered requests expire after
                48h or 2h before the call.
              </span>
            </div>
          </section>

          <aside className="av-side">
            <section className="av-card av-small">
              <h2>Unavailable days</h2>
              <p className="av-desc">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>
              {blocked.map((b) => {
                const l = label(b)
                return (
                  <div className="av-chip" key={b.id}>
                    <div className="av-date"><small>{l.month}</small><strong>{l.range}</strong></div>
                    <div className="av-chip-text"><strong>{b.title}</strong><span>Unavailable all day</span></div>
                    <button type="button" aria-label="Remove"
                            onClick={() => change(() => setBlocked(blocked.filter((x) => x.id !== b.id)))}>
                      <X size={16} />
                    </button>
                  </div>
                )
              })}
              <button type="button" className="av-outline" onClick={() => setModal(true)}>
                Add unavailable days
              </button>
            </section>

            <section className="av-card av-small">
              <h2>Booking rules</h2>
              <p className="av-desc">Recommended settings — most creators keep these.</p>
              {[
                ['gap', 'Break between calls'],
                ['notice', 'Notice before a booking'],
                ['ahead', 'Book up to'],
              ].map(([key, text]) => (
                <div className="av-rule" key={key}>
                  <span>{text}</span>
                  <Select value={rules[key]} options={OPTIONS[key]}
                          onChange={(v) => change(() => setRules({ ...rules, [key]: v }))} />
                </div>
              ))}
              <button type="button" className="av-reset"
                      onClick={() => change(() => setRules(RECOMMENDED))}>Reset to recommended</button>
            </section>

            <section className="av-card av-small">
              <h2>Barter collaborations</h2>
              <p className="av-desc">
                Whether brands can offer you a product-exchange deal instead of a paid one — based
                on your Instagram follower count.
              </p>
              <p className="av-barter"><i /> Available to you — under 10,000 Instagram followers</p>
              <p className="av-desc av-last">
                AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
              </p>
            </section>
          </aside>
        </div>
      )}

      <div className="av-float">
        <Globe size={18} />
        <div><small>Your booking page</small><strong>creator.link/aisha</strong></div>
        <button type="button" className="av-f-copy"
                onClick={() => navigator.clipboard?.writeText('creator.link/aisha')}>Copy</button>
        <button type="button" className="av-f-open"><ArrowUpRight size={16} /> Open</button>
      </div>

      {modal && (
        <UnavailableModal
          blocked={blocked}
          onClose={() => setModal(false)}
          onAdd={({ start, end, title }) => {
            change(() => setBlocked([...blocked, { id: Date.now(), start, end, title }]))
            setModal(false)
          }}
        />
      )}

      {toast && (
        <div className="av-toast">
          <Check size={18} /> Availability saved · Your booked calls stay as they are
        </div>
      )}

      {leave && leave.kind === 'leave' && (
        <ConfirmModal
          title="Save changes to availability?"
          body="You changed your weekly hours. If you leave now, these changes won’t be saved."
          saveLabel="Save and leave" stayLabel="Keep editing" saving={saving}
          onDiscard={discard}
          onSave={() => { const n = leave.next; setLeave(null); save(n) }}
          onStay={() => setLeave(null)}
        />
      )}

      {leave && leave.kind === 'tab' && (
        <ConfirmModal
          title="Save changes to availability?"
          body="You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
          saveLabel="Save availability" stayLabel="Stay on Availability" saving={saving}
          onDiscard={discard}
          onSave={() => { const n = leave.next; setLeave(null); save(n) }}
          onStay={() => setLeave(null)}
        />
      )}
    </div>
  )
}