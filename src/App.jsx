import { useState, useEffect } from 'react'
import Landing from './components/Landing'
import SignIn from './components/SignIn'
import Otp from './components/Otp'
import PasswordStep from './components/PasswordStep'
import { accountExists, createAccount, checkPassword } from './auth'
import ForgotPassword from './components/ForgotPassword'
import Profile from './components/Profile'
import Website from './components/Website'
import Dashboard from './components/Dashboard'

// Screens that sit on top of the landing page as a modal
const MODALS = ['signin', 'phone', 'otp', 'email-existing', 'email-new', 'forgot', 'profile']

export default function App() {
  // Normal start: landing. For testing, open /?screen=dashboard (or profile, website, ...) to jump ahead.
  const [screen, setScreen] = useState(
    () => new URLSearchParams(window.location.search).get('screen') || 'landing'
  )
  const [email, setEmail] = useState('')
  const [profile, setProfile] = useState(null) // { firstName, lastName, username, avatar }

  useEffect(() => {
    document.body.style.overflow = MODALS.includes(screen) ? 'hidden' : 'auto'
  }, [screen])

  return (
    <>
      {/* Landing page stays behind the sign-in / registration modals */}
      {screen !== 'dashboard' && screen !== 'website' && (
        <Landing onJoin={() => setScreen('signin')} />
      )}

      {(screen === 'signin' || screen === 'phone') && (
        <SignIn
          key={screen}
          mode={screen === 'phone' ? 'phone' : 'email'}
          onSwitch={() => setScreen(screen === 'phone' ? 'signin' : 'phone')}
          onContinue={(value) => {
            if (screen === 'phone') return setScreen('otp')
            setEmail(value)
            setScreen(accountExists(value) ? 'email-existing' : 'email-new')
          }}
        />
      )}

      {screen === 'otp' && (
        <Otp onBack={() => setScreen('phone')} onVerify={() => setScreen('profile')} />
      )}

      {(screen === 'email-existing' || screen === 'email-new') && (
        <PasswordStep
          key={screen}
          mode={screen === 'email-new' ? 'new' : 'existing'}
          email={email}
          onBack={() => setScreen('signin')}
          onForgot={() => setScreen('forgot')}
          onSubmit={(pw) => {
            if (screen === 'email-new') {
              createAccount(email, pw)
              setScreen('profile')
              return true
            }
            if (checkPassword(email, pw)) {
              setScreen('profile')
              return true
            }
            return false
          }}
        />
      )}

      {screen === 'forgot' && (
        <ForgotPassword
          email={email}
          onBack={() => setScreen('email-existing')}
          onEdit={() => setScreen('signin')}
          onBackToLogin={() => setScreen('email-existing')}
        />
      )}

      {screen === 'profile' && (
        <Profile
          onSubmit={(data) => {
            setProfile(data)
            setScreen('website')
          }}
        />
      )}

      {screen === 'website' && (
        <Website
          onComplete={() => setScreen('dashboard')}
          onSkip={() => setScreen('dashboard')}
        />
      )}

      {screen === 'dashboard' && (
        <Dashboard start="bookings" username={(profile && profile.username) || 'aanya'} />
      )}
    </>
  )
}