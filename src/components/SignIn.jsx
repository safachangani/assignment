import { useState } from 'react'
import mobileIcon from '../assets/Devicemobile.svg'
import mailIcon from '../assets/email.svg'
import googleIcon from '../assets/google.svg'
import appleIcon from '../assets/apple.svg'
import FieldError from './FieldError'

export default function SignIn({ mode = 'email', onSwitch, onContinue }) {
  const isPhone = mode === 'phone'
  const [value, setValue] = useState('')
const [error, setError] = useState('')

const filled = isPhone
  ? value.replace(/\D/g, '').length >= 10
  : value.trim().length > 0

const submit = () => {
  if (!isPhone && !/^\S+@\S+\.\S+$/.test(value.trim())) {
    setError('Please enter a valid email address.')
    return
  }
  onContinue(value.trim())
}

  return (
    <div className="backdrop">
      <div className={`card ${isPhone ? 'card-phone' : ''}`}>
        <div className="avatar" />

        <div className="heading-group">
          <h2>Welcome to Creators.app</h2>
          <p className="sub">Please sign in or sign up below.</p>
        </div>

        <div className="label-row">
          <label htmlFor="field">{isPhone ? 'Mobile number' : 'Email'}</label>
          <button type="button" className="alt-link" onClick={onSwitch}>
            <img
              src={isPhone ? mailIcon : mobileIcon}
              width="16"
              height="16"
              alt=""
            />
            {isPhone ? 'Use Email' : 'Use Mobile Number'}
          </button>
        </div>

       <input
  id="field"
  className={`input${error ? ' input-error' : ''}`}
  type={isPhone ? 'tel' : 'text'}
  placeholder={isPhone ? '+91 00000 00000' : 'you@email.com'}
  value={value}
  onChange={(e) => { setValue(e.target.value); setError('') }}
/>

{error && <FieldError>{error}</FieldError>}

<button type="button" className="btn-main" disabled={!filled} onClick={submit}>
  {isPhone ? 'Send Code' : 'Continue with Email'}
</button>

        {!isPhone && (
          <>
            <hr className="divider" />

            <button type="button" className="btn-social">
              <img src={googleIcon} width="20" height="20" alt="" />
              Sign in with Google
            </button>

            <button type="button" className="btn-social">
              <img src={appleIcon} width="20" height="20" alt="" />
              Sign in with Apple
            </button>
          </>
        )}
      </div>
    </div>
  )
}