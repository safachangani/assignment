import { useEffect, useState } from 'react'

export const MIN = 60 * 1000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR

/* Join window opens this many minutes before the call starts */
export const JOIN_WINDOW_MIN = 10

/*
  DEMO TIMING (frontend only, no backend).
  Kabir's call starts this many minutes after the page loads.
    135 -> "Starts in 2h 15m" (join window not open yet, like the Landing design)
    8   -> "Starts in 8 min"  (join window open: green pill + Join, popup appears)
    -2  -> already started    (red "Live" / "Join now", live popup)
*/
export const DEMO_KABIR_STARTS_IN_MIN = 135

const at = (daysAhead, h, m = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  d.setHours(h, m, 0, 0)
  return +d
}

export function seedCalls(now = Date.now()) {
  return {
    requests: [
      {
        id: 'r1', name: 'Priya Sharma', handle: '@priya.wellness', note: 'First-time booking',
        type: 'video', durationMin: 30, price: 1500,
        startsAt: at(2, 16, 0), expiresAt: now + 22 * HOUR,
        conflicts: 1, // other requests for the same slot that aren't listed here
        since: 'Aug 2026', pronoun: 'her',
        blurb: 'Excited to chat about my wellness routine — first time booking!',
        message: 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
      },
      {
        id: 'r2', name: 'Rohan Mehta', handle: '@rohan.lifts', note: 'Booked 2 calls before',
        type: 'voice', durationMin: 15, price: 800,
        startsAt: at(3, 11, 0), expiresAt: now + 40 * HOUR,
        since: 'Mar 2026', pronoun: 'his',
        blurb: 'Quick fitness Q&A, following up on your last reel.',
        message: 'Quick fitness Q&A, following up on your last reel.',
      },
    ],
    upcoming: [
      {
        id: 'u1', name: 'Kabir Singh', type: 'video', durationMin: 30, price: 1500,
        startsAt: now + DEMO_KABIR_STARTS_IN_MIN * MIN,
      },
      { id: 'u2', name: 'Ananya Rao', type: 'voice', durationMin: 15, price: 800, startsAt: at(4, 18, 0) },
      { id: 'u3', name: 'Meera Iyer', type: 'video', durationMin: 30, price: 1500, startsAt: at(7, 12, 0) },
    ],
  }
}

/* ---------- helpers ---------- */
export const endOf = (c) => c.startsAt + c.durationMin * MIN

/* 'later' | 'soon' (join window open) | 'live' (started) | 'ended' */
export function phaseOf(c, now) {
  if (now >= endOf(c)) return 'ended'
  if (now >= c.startsAt) return 'live'
  if (c.startsAt - now <= JOIN_WINDOW_MIN * MIN) return 'soon'
  return 'later'
}

export const minsLeft = (c, now) => Math.max(1, Math.ceil((c.startsAt - now) / MIN))
export const minsAgo = (c, now) => Math.max(0, Math.floor((now - c.startsAt) / MIN))
export const firstName = (c) => c.name.split(' ')[0]
export const typeLabel = (c) => (c.type === 'video' ? 'Video' : 'Voice')
/* "IST" (falls back to "GMT+5:30" where the browser doesn't abbreviate) */
export const tzLabel = (ts) => {
  const p = new Intl.DateTimeFormat('en-IN', { timeZoneName: 'short' }).formatToParts(new Date(ts))
  const z = p.find((x) => x.type === 'timeZoneName')
  return z ? z.value : ''
}

export const money = (n) => '₹' + n.toLocaleString('en-IN')

const overlaps = (a, b) => a.startsAt < endOf(b) && b.startsAt < endOf(a)

/* how many OTHER requests compete for this request's time slot */
export const conflictsOf = (r, requests) =>
  (r.conflicts || 0) + requests.filter((x) => x.id !== r.id && overlaps(x, r)).length

const clock = (d) => {
  let h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  const ap = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return { text: `${h}:${m}`, ap }
}

/* "4:00 – 4:30 PM"  or  "11:30 AM – 12:15 PM" */
export function timeRange(c) {
  const a = clock(new Date(c.startsAt))
  const b = clock(new Date(endOf(c)))
  return a.ap === b.ap ? `${a.text} – ${b.text} ${b.ap}` : `${a.text} ${a.ap} – ${b.text} ${b.ap}`
}

export const timeOnly = (c) => {
  const a = clock(new Date(c.startsAt))
  return `${a.text} ${a.ap}`
}

/* "Thu, Oct 8" */
export const dateLabel = (c) =>
  new Date(c.startsAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export const isToday = (c) => new Date(c.startsAt).toDateString() === new Date().toDateString()

/* "3:50 PM" (when the join window opens), with the date if it isn't today */
export function opensAtLabel(c) {
  const t = clock(new Date(c.startsAt - JOIN_WINDOW_MIN * MIN))
  const time = `${t.text} ${t.ap}`
  return isToday(c) ? time : `${dateLabel(c)} at ${time}`
}

export const tile = (c) => {
  const d = new Date(c.startsAt)
  return {
    top: isToday(c) ? 'TODAY' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: d.getDate(),
  }
}

/* "Respond in 22h" */
export function respondIn(r, now) {
  const ms = r.expiresAt - now
  if (ms >= HOUR) return `${Math.floor(ms / HOUR)}h`
  return `${Math.max(1, Math.ceil(ms / MIN))}m`
}

/* "8 min", "3h 20m", "2d" */
export function inLabel(c, now) {
  const ms = c.startsAt - now
  if (ms < HOUR) return `${Math.max(1, Math.ceil(ms / MIN))} min`
  if (ms < DAY) {
    const h = Math.floor(ms / HOUR)
    const m = Math.floor((ms % HOUR) / MIN)
    return m ? `${h}h ${m}m` : `${h}h`
  }
  return `${Math.floor(ms / DAY)}d`
}

/* ---------- shared state (lives in Dashboard so popups work on every page) ---------- */
export function useCalls() {
  const [seed] = useState(() => seedCalls())
  const [requests, setRequests] = useState(seed.requests)
  const [upcoming, setUpcoming] = useState(seed.upcoming)
  const [declined, setDeclined] = useState([]) // { id, reason, message, sendLink, at }
  const [toast, setToast] = useState(null)       // { id, text, undo }
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])

  const accept = (id) => {
    const r = requests.find((x) => x.id === id)
    if (!r) return
    // first one you accept gets the slot: overlapping requests are removed
    setRequests((rs) => rs.filter((x) => x.id !== id && !overlaps(x, r)))
    setUpcoming((u) => [...u, r].sort((a, b) => a.startsAt - b.startsAt))
  }
  // toast auto-hides after 7s
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(t)
  }, [toast])

  const byStart = (a, b) => a.startsAt - b.startsAt
  const notify = (text, undo) =>
    setToast({ id: Date.now(), text, undo: () => { undo(); setToast(null) } })

  // info = { reason, message, sendLink } from the Decline modal. A real app would refund + notify here.
  const decline = (id, info = {}) => {
    const r = requests.find((x) => x.id === id)
    if (!r) return
    setRequests((rs) => rs.filter((x) => x.id !== id))
    setDeclined((d) => [...d, { id, ...info, at: Date.now() }])
    notify(`Request declined · ${firstName(r)} is refunded ${money(r.price)}`, () => {
      setRequests((rs) => [...rs, r].sort(byStart))
      setDeclined((d) => d.filter((x) => x.id !== id))
    })
  }

  // cancel one upcoming call
  const cancelCall = (id) => {
    const c = upcoming.find((x) => x.id === id)
    if (!c) return
    setUpcoming((u) => u.filter((x) => x.id !== id))
    notify(`Call with ${firstName(c)} cancelled · ${firstName(c)} is refunded ${money(c.price)}`, () =>
      setUpcoming((u) => [...u, c].sort(byStart)))
  }

  // universal: cancel every call that hasn't ended
  const cancelAll = () => {
    const active = upcoming.filter((c) => now < endOf(c))
    if (!active.length) return
    const total = active.reduce((sum, c) => sum + c.price, 0)
    setUpcoming((u) => u.filter((c) => !active.some((a) => a.id === c.id)))
    notify(
      `${active.length} upcoming call${active.length > 1 ? 's' : ''} cancelled · refunded ${money(total)}`,
      () => setUpcoming((u) => [...u, ...active].sort(byStart)),
    )
  }

  return {
    now,
    // unanswered requests expire (48h, or 2h before the call) and drop off the list
    requests: requests.filter((r) => r.expiresAt > now && r.startsAt - 2 * HOUR > now),
    upcoming: upcoming.filter((c) => now < endOf(c)).sort((a, b) => a.startsAt - b.startsAt),
    accept,
    decline,
    declined,
    cancelCall,
    cancelAll,
    toast,
  }
}