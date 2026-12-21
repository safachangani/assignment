import { useState, useEffect, useRef } from 'react'
import arrowIcon from '../assets/arrow-left.svg'

export default function Otp({ phone = '+91 98765 43210', onBack, onVerify }) {
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(30)
  const refs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = d
    setDigits(next)
    if (d && i < 5) refs.current[i + 1].focus()
  }

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1].focus()
  }

  const onPaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = ['', '', '', '', '', '']
    text.split('').forEach((c, i) => (next[i] = c))
    setDigits(next)
    refs.current[Math.min(text.length, 5)].focus()
  }

  const complete = digits.every(Boolean)
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="backdrop">
      <div className="card card-otp">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Back">
          <img src={arrowIcon} width="20" height="20" alt="" />
        </button>

        <div className="otp-heading">
          <h2>Enter verification code</h2>
          <p className="sub">We sent a 6-digit code to {phone}.</p>
        </div>

        <div className="otp-row" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              className="otp-box"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
            />
          ))}
        </div>

        <p className="resend">
          Didn't get a code?{' '}
          {seconds > 0 ? (
            <span>Resend in {mm}:{ss}</span>
          ) : (
            <button type="button" className="resend-btn" onClick={() => setSeconds(30)}>
              Resend code
            </button>
          )}
        </p>

        <button
          type="button"
          className="btn-main"
          disabled={!complete}
          onClick={() => onVerify(digits.join(''))}
        >
          Verify
        </button>
      </div>
    </div>
  )
}