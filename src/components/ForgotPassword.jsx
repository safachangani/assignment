import { useState } from 'react'
import arrowIcon from '../assets/arrow-left.svg'

export default function ForgotPassword({ email, onBack, onEdit, onBackToLogin, onSend }) {
  const [sent, setSent] = useState(true) // true = Check your inbox, false = Reset your password
  const [loading, setLoading] = useState(false)

  const send = async () => {
    setLoading(true)
    try {
      if (onSend) await onSend(email)
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="backdrop">
      <div className="card card-otp">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Back">
          <img src={arrowIcon} width="20" height="20" alt="" />
        </button>

        <div className="email-chip">
          <span>{email}</span>
          <button type="button" onClick={onEdit}>Edit</button>
        </div>

        <div className="otp-heading">
          <h2>{sent ? 'Check your inbox' : 'Reset your password'}</h2>
          <p className="sub">
            {sent
              ? `We've sent a password reset link to ${email}.`
              : "We'll send a reset link to the email above."}
          </p>
        </div>

        {sent ? (
          <>
            <button type="button" className="btn-main" onClick={onBackToLogin}>
              Back to Log In
            </button>
            <button type="button" className="fp-resend" onClick={() => setSent(false)}>
              Didn't get it? Resend link
            </button>
          </>
        ) : (
          <button type="button" className="btn-main" onClick={send} disabled={loading}>
            Send Reset Link
          </button>
        )}
      </div>
    </div>
  )
}