import { useState } from 'react'
import preview from '../assets/website-preview.png'

const COLORS = [
  { name: 'Purple', value: '#5B2EFF' },
  { name: 'Charcoal', value: '#0A0A0A' },
  { name: 'Orange', value: '#FF4D00' },
  { name: 'Red', value: '#E8261F' },
]

const FONTS = [
  { name: 'Geist', family: "'Geist', sans-serif" },
  { name: 'Figtree', family: "'Figtree', sans-serif" },
  { name: 'DM Sans', family: "'DM Sans', sans-serif" },
  { name: 'Urbanist', family: "'Urbanist', sans-serif" },
]

const ImageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.5" />
    <path d="m3 17 5-4 4 3 3-2 6 4" />
  </svg>
)
const CardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h4" />
  </svg>
)
const LinkIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
)

export default function Website({ onComplete, onSkip }) {
  const [color, setColor] = useState('Purple')
  const [font, setFont] = useState('Geist')

  const choice = { color, font }

  return (
    <div className="ws-page">
      <div className="ws-inner">
        <header className="ws-head">
          <h1>Here's your website</h1>
          <p>Preview and customize the look — you can always change this later.</p>
        </header>

        <div className="ws-grid">
          <img className="ws-preview" src={preview} alt="Website preview" />

          <aside className="ws-side">
            <section className="ws-panel">
              <h2>Make it yours</h2>
              <p className="ws-hint">Pick a look for your site. You can change this anytime.</p>

              <h3>Color</h3>
              <div className="ws-swatches">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className="ws-swatch"
                    onClick={() => setColor(c.name)}
                    aria-pressed={color === c.name}
                  >
                    <span
                      className={`ws-dot${color === c.name ? ' ws-dot-on' : ''}`}
                      style={{ background: c.value }}
                    />
                    <span className="ws-swatch-name">{c.name}</span>
                  </button>
                ))}
              </div>

              <h3>Font</h3>
              <div className="ws-fonts">
                {FONTS.map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    className={`ws-font${font === f.name ? ' ws-font-on' : ''}`}
                    style={{ fontFamily: f.family }}
                    onClick={() => setFont(f.name)}
                    aria-pressed={font === f.name}
                  >
                    <span className="ws-aa">Aa</span>
                    <span>{f.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="ws-panel ws-perks">
              <p><ImageIcon /> Post exclusive content for your subscribers</p>
              <p><CardIcon /> Sell memberships &amp; one-off unlocks</p>
              <p><LinkIcon /> Replace every other bio link with this one</p>
            </section>
          </aside>
        </div>

        <div className="ws-actions">
          <button type="button" className="ws-primary" onClick={() => onComplete(choice)}>
            Complete Building the Website
          </button>
          <button type="button" className="ws-secondary" onClick={() => onSkip(choice)}>
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}