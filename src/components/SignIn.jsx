import { useState } from 'react'
import mobileIcon from '../assets/Devicemobile.svg'
const Google = () => (
  <svg width="16" height="16" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.45-3.45C17.96 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1C6.22 6.86 8.87 4.75 12 4.75z" />
  </svg>
)

const Apple = () => (
  <svg width="16" height="16" viewBox="0 0 24 24">
    <path d="M16.4 1.4c0 1.1-.5 2.2-1.2 3-.8.8-2.1 1.5-3.2 1.4-.1-1.1.4-2.2 1.1-3 .8-.9 2.2-1.5 3.3-1.4zM20.5 17.3c-.5 1.3-.8 1.8-1.5 3-1 1.6-2.4 3.5-4.1 3.5-1.5 0-1.9-1-4-1s-2.5 1-4.1 1c-1.7 0-3-1.8-4-3.4C-.1 15.900-.4 10.800 1.300 8.200c1.200-1.800 3.100-2.900 4.900-2.900 1.800 0 3 1 4.500 1 1.500 0 2.400-1 4.500-1 1.600 0 3.300.9 4.500 2.400-3.900 2.100-3.300 7.800.9 9.600z" />
  </svg>
)

export default function SignIn({ onContinue, onPhone }) {
  const [email, setEmail] = useState('')
  const valid = /^\S+@\S+\.\S+$/.test(email)

  return (
    <div className="backdrop">
      <div className="card">
        <div className="avatar" />
        <h2>Welcome to Creators.app</h2>
        <p className="sub">Please sign in or sign up below.</p>

        <div className="label-row">
          <label htmlFor="email">Email</label>
          <button className="alt-link" onClick={onPhone}>
            <img src={mobileIcon} width="16" height="16" alt="" />
            Use Mobile Number
          </button>
        </div>
        <input
          id="email"
          className="input"
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn-main" disabled={!valid} onClick={() => onContinue(email)}>
          Continue with Email
        </button>

        <hr className="divider" />

        <button className="btn-social"><Google /> Sign in with Google</button>
        <button className="btn-social"><Apple /> Sign in with Apple</button>
      </div>
    </div>
  )
}