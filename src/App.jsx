import { useState, useEffect } from 'react'
import Landing from './components/Landing'
import SignIn from './components/SignIn'
import Otp from './components/Otp'
import PasswordStep from './components/PasswordStep'
import { accountExists, createAccount, checkPassword } from './auth'
import ForgotPassword from './components/ForgotPassword'
import Profile from './components/Profile'
import Website from './components/Website'

export default function App() {
  const [screen, setScreen] = useState('landing')
  const [email, setEmail] = useState('')

  useEffect(() => {
    document.body.style.overflow = screen === 'landing' ? 'auto' : 'hidden'
  }, [screen])

  return (
    <>
      <Landing onJoin={() => setScreen('signin')} />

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
  <Profile onSubmit={() => setScreen('website')} />
)}
{screen === 'website' && (
  <Website
    onComplete={(choice) => { console.log(choice); setScreen('dashboard') }}
    onSkip={(choice) => { console.log(choice); setScreen('dashboard') }}
  />
)}
    </>
  )
}