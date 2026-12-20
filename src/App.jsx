import { useState } from 'react'
import Landing from './components/Landing'
import SignIn from './components/SignIn'

export default function App() {
  const [screen, setScreen] = useState('landing')

  return (
    <>
      <Landing onJoin={() => setScreen('signin')} />
      {screen === 'signin' && (
        <SignIn
          onContinue={(email) => setScreen('email-next')}
          onPhone={() => setScreen('phone')}
        />
      )}
    </>
  )
}