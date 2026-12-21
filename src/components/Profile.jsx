import { useState, useRef, useEffect } from 'react'
import './profile.css'
import CropModal from './CropModel'

const MAX_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED = ['image/png', 'image/jpeg']

// mock data: swap for an API check once there is a backend
const TAKEN = ['aanya']

const clean = (value) => value.toLowerCase().replace(/[^a-z0-9._]/g, '')

function WarnIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.2 14.4 13.3a.6.6 0 0 1-.52.9H2.12a.6.6 0 0 1-.52-.9L8 2.2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M8 6.6v3.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="8" cy="11.7" r=".75" fill="currentColor" />
    </svg>
  )
}

export default function Profile({ onSubmit }) {
  const [first, setFirst] = useState('')
  const [last, setLast] = useState('')
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState(null)
  const [error, setError] = useState('')
  const [source, setSource] = useState(null) // picked file, waiting to be cropped
  const fileRef = useRef(null)

  // free the temporary URL once the popup closes
  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source)
  }, [source])

  const pickFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same file be picked again
    if (!file) return
    if (!ALLOWED.includes(file.type)) return setError('Please use a PNG or JPG image.')
    if (file.size > MAX_SIZE) return setError('This file is too large. Please use one under 5MB.')
    setError('')
    setSource(URL.createObjectURL(file))
  }

  const fieldsFilled = first.trim() && last.trim() && username.trim()

  const savePhoto = (photo) => {
    setAvatar(photo)
    setError('')
    setSource(null)
  }

  const taken = TAKEN.includes(username)
  const lastName = clean(last)
  const suggestions = [
    lastName && `${username}.${lastName}`,
    lastName && `${username}_${lastName[0]}`,
    `its${username}`,
  ].filter((name) => name && !TAKEN.includes(name))

  const submit = (e) => {
    e.preventDefault()
    if (!fieldsFilled || taken) return
    if (!avatar) {
      setError('A profile photo is required')
      return
    }
    onSubmit &&
      onSubmit({
        firstName: first.trim(),
        lastName: last.trim(),
        username,
        avatar,
      })
  }

  return (
    <div className="backdrop">
      <form className="pf-card" onSubmit={submit} noValidate>
        <h2 className="pf-title">Complete your profile</h2>
        <p className="pf-sub">This is how fans will see you.</p>

        <div className="pf-avatar-wrap">
          <button
            type="button"
            className={`pf-avatar${error ? ' pf-avatar-error' : ''}`}
            onClick={() => fileRef.current?.click()}
            aria-label={avatar ? 'Change profile photo' : 'Upload profile photo'}
          >
            {avatar ? (
              <img src={avatar} alt="" className="pf-avatar-img" />
            ) : (
              <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
                <circle cx="26" cy="17" r="7.5" stroke="#888" strokeWidth="3" />
                <path
                  d="M12 41v-1.5c0-4.1 3.4-6.5 7.5-6.5h13c4.1 0 7.5 2.4 7.5 6.5V41a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2Z"
                  stroke="#888"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
          <span className="pf-plus" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M5 1v8M1 5h8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={pickFile} />
        </div>

        {avatar && (
          <button type="button" className="pf-remove" onClick={() => setAvatar(null)}>
            Remove photo
          </button>
        )}

        {error && (
          <p className="pf-error" role="alert">
            <WarnIcon />
            <span>{error}</span>
          </p>
        )}

        <div className="pf-row">
          <div className="pf-field">
            <label htmlFor="pf-first">First Name</label>
            <input
              id="pf-first"
              className="pf-input"
              placeholder="First name"
              value={first}
              onChange={(e) => setFirst(e.target.value)}
            />
          </div>
          <div className="pf-field">
            <label htmlFor="pf-last">Last Name</label>
            <input
              id="pf-last"
              className="pf-input"
              placeholder="Last name"
              value={last}
              onChange={(e) => setLast(e.target.value)}
            />
          </div>
        </div>

        <div className="pf-field pf-username">
          <label htmlFor="pf-user">Username</label>
          <input
            id="pf-user"
            className={`pf-input${taken ? ' pf-input-error' : ''}`}
            aria-invalid={taken}
            aria-describedby={taken ? 'pf-user-error' : undefined}
            placeholder="Choose a username"
            value={username}
            onChange={(e) => setUsername(clean(e.target.value))}
          />
        </div>

        {taken && (
          <div className="pf-taken">
            <p id="pf-user-error" className="pf-taken-msg" role="alert">
              <WarnIcon />
              <span>This username is already taken.</span>
            </p>
            <div className="pf-suggest">
              <span>Try:</span>
              {suggestions.map((name) => (
                <button key={name} type="button" className="pf-chip" onClick={() => setUsername(name)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="pf-url">creators.app/{username || 'username'}</p>

        <button
          type="submit"
          className={`pf-btn${fieldsFilled && avatar && !taken ? ' pf-btn-ready' : error ? ' pf-btn-muted' : ''}`}
          disabled={!fieldsFilled}
        >
          Continue
        </button>
      </form>

      {source && <CropModal src={source} onSave={savePhoto} onCancel={() => setSource(null)} />}
    </div>
  )
}