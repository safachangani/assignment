import { useState } from 'react'
import arrowIcon from '../assets/arrow-left.svg'
import eyeIcon from '../assets/eye.svg'
import FieldError from './FieldError'

export default function PasswordStep({ mode, email, onBack, onSubmit, onForgot }) {
  const isNew = mode === 'new'
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const valid = isNew
    ? pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)
    : pw.length > 0

  const submit = () => {
    const ok = onSubmit(pw)
    if (ok === false) setError('Incorrect password. Try again or reset it.')
  }

  return (
    <div className="backdrop">
      <div className="card card-otp">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Back">
          <img src={arrowIcon} width="20" height="20" alt="" />
        </button>

        <div className="email-chip">
          <span>{email}</span>
          <button type="button" onClick={onBack}>Edit</button>
        </div>

        <div className="otp-heading">
          <h2>{isNew ? 'Create a password' : 'Enter your password'}</h2>
          <p className="sub">
            {isNew
              ? "You're creating a new Creators.app account."
              : 'Welcome back! Enter your password to continue.'}
          </p>
        </div>

        <div className="pw-field">
          <input
            className={`input${error ? ' input-error' : ''}`}
            type={show ? 'text' : 'password'}
            placeholder={isNew ? 'Create a password' : 'Enter your password'}
            value={pw}
            onChange={(e) => { setPw(e.target.value); setError('') }}
          />
          <button type="button" className="eye-btn" onClick={() => setShow(!show)} aria-label="Show password">
            <img src={eyeIcon} width="20" height="20" alt="" />
          </button>
        </div>

        {error && <FieldError className="field-error-tight">{error}</FieldError>}

        {isNew ? (
          <p className="helper">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
        ) : (
          <button type="button" className="forgot" onClick={onForgot}>Forgot password?</button>
        )}

        <button type="button" className="btn-main" disabled={!valid} onClick={submit}>
          {isNew ? 'Create Account' : 'Log In'}
        </button>
      </div>
    </div>
  )
}