import { ArrowUpRight, CalendarDays, Handshake } from 'lucide-react'

export default function BookingsIntro({ onSetup }) {
  return (
    <>
      <h1 className="db-title">Bookings</h1>
      <p className="db-subtitle">Get booked for 1:1 calls by fans and brands.</p>

      <section className="bk-hero">
        <div className="bk-copy">
          <div className="bk-eyebrow">BOOKINGS · 1:1 CALLS</div>
          <h2>Get paid for your time,<br />and let brands come to you</h2>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to talk
            collabs. You set the hours and prices — and approve every request.
          </p>
          <button type="button" className="bk-cta" onClick={onSetup}>
            Set up bookings <ArrowUpRight size={18} />
          </button>
          <div className="bk-note">Takes about 3 minutes. Nothing goes live until you share your link.</div>
        </div>

        <div className="bk-visual" aria-hidden="true">
          <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
          <div className="bk-req">
            <div className="bk-req-top">
              <span className="bk-p">P</span>
              <div>
                <strong>Priya Sharma</strong>
                <small>Video · 30 min · Thu 4:00 PM</small>
              </div>
              <b>₹1,500</b>
            </div>
            <div className="bk-req-btns">
              <span className="bk-decline">Decline</span>
              <span className="bk-accept">Accept</span>
            </div>
          </div>
          <div className="bk-pill"><Handshake size={14} /> Nike wants a collab call</div>
        </div>
      </section>

      <section className="gs">
        <header className="gs-head">
          <span>GET STARTED · 2 STEPS + 2 s OPTIONAL</span>
          <span className="gs-progress"><i /><i /> <em>0 of 2 done</em></span>
        </header>
        <div className="gs-cols">
          <div className="gs-col">
            <span className="gs-num">1</span>
            <h3>Set your hours &amp; prices</h3>
            <p>Pick when people can book you and what each call costs — all on one page.</p>
            <button type="button" className="gs-btn" onClick={onSetup}>
              <CalendarDays size={16} /> Set hours &amp; prices
            </button>
          </div>
          <div className="gs-col">
            <span className="gs-num">2</span>
            <h3>Let AI take brand calls <span className="gs-opt">Optional</span></h3>
            <p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </section>
    </>
  )
}