import { useState, useRef } from 'react'
import {
  House, CalendarDays, MessageCircle, ChartColumn, Handshake, Zap,
  Image as ImageIcon, Wallet, BookOpen, ChevronRight, ChevronUp, ChevronDown,
} from 'lucide-react'
import BookingsIntro from './BookingsIntro'
import Availability from './Availability'
import './dashboard.css'
import BookingsHome from './BookingsHome'
import CallNotification from './CallNotification'
import { useCalls } from './calls'

const GROUPS = [
  { label: 'OVERVIEW', items: [
    { id: 'home', name: 'Home', icon: House },
    { id: 'bookings', name: 'Bookings', icon: CalendarDays },
    { id: 'messages', name: 'Messages', icon: MessageCircle },
    { id: 'analytics', name: 'Analytics', icon: ChartColumn },
  ]},
  { label: 'MAIN', items: [
    { id: 'brands', name: 'Brands & Work', icon: Handshake, badge: 3 },
    { id: 'dm', name: 'DM Automation', icon: Zap },
    { id: 'posts', name: 'Scheduling Posts', icon: ImageIcon },
  ]},
  { label: 'MORE', items: [
    { id: 'wallet', name: 'Wallet & Earnings', icon: Wallet },
    { id: 'learn', name: 'Learn & Earn', icon: BookOpen },
  ]},
]

export default function Dashboard({ start = 'bookings', username = 'aanya' }) {
  const [page, setPage] = useState(start)
  const [view, setView] = useState('intro') // intro | availability | calls
  const [ready, setReady] = useState(false) // true once availability was saved
  const home = ready ? 'calls' : 'intro'

  const calls = useCalls() // shared call data, so popups work on every page

  const guard = useRef(null)
  const go = (fn) => {
    if (guard.current && guard.current(fn)) return
    fn()
  }
  const setGuard = (fn) => { guard.current = fn }

  return (
    <div className="db">
      <aside className="db-side">
        <div className="db-brand"><span className="db-logo" />Creators.app</div>

        <div className="db-side-scroll">
          <div className="db-label">YOUR WEBSITE</div>
          <button type="button" className="db-site">
            <span className="db-avatar">AK</span>
            <span className="db-site-url">creators.app/{username}</span>
            <ChevronRight size={18} />
          </button>

          {GROUPS.map((g) => (
            <nav key={g.label} className="db-group">
              <div className="db-label">{g.label}</div>
              {g.items.map(({ id, name, icon: Icon, badge }) => (
                <button
                  key={id}
                  type="button"
                  className={`db-item${page === id ? ' db-item-on' : ''}`}
                  onClick={() => go(() => { setPage(id); setView(home) })}
                >
                  <Icon size={18} strokeWidth={1.5} />
                  <span>{name}</span>
                  {badge && <span className="db-badge">{badge}</span>}
                </button>
              ))}
            </nav>
          ))}
        </div>

        <div className="db-user">
          <span className="db-avatar">KD</span>
          <span className="db-user-text">
            <strong>Karina Dang</strong>
            <small>karinadang.design@gmail.com</small>
          </span>
          <span className="db-chev"><ChevronUp size={16} /><ChevronDown size={16} /></span>
        </div>
      </aside>

      <main className="db-main">
        {page === 'bookings' && view === 'intro' && (
          <BookingsIntro onSetup={() => setView('availability')} />
        )}
        {page === 'bookings' && view === 'availability' && (
          <Availability
            setGuard={setGuard}
            onSaved={() => setReady(true)}
            onBack={() => setView(ready ? 'calls' : 'intro')}
          />
        )}
        {page === 'bookings' && view === 'calls' && (
          <BookingsHome calls={calls} onManage={() => setView('availability')} />
        )}
        {page !== 'bookings' && <h1 className="db-title">{page}</h1>}
      </main>

      {/* Call popup: shows on every page except the Bookings calls page itself */}
      <CallNotification
        calls={calls}
        hidden={page === 'bookings' && view === 'calls'}
        onOpenLobby={() => go(() => { setPage('bookings'); setView('calls') })}
      />
    </div>
  )
}