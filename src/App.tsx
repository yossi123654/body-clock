import { useState } from 'react'
import { Onboarding } from './components/Onboarding'
import { Dashboard } from './components/Dashboard'
import { clearBirth, loadBirth, saveBirth } from './lib/storage'

export default function App() {
  const [birth, setBirth] = useState<Date | null>(() => loadBirth())

  if (!birth) {
    return (
      <Onboarding
        onDone={(d) => {
          saveBirth(d)
          setBirth(d)
        }}
      />
    )
  }

  return (
    <Dashboard
      birth={birth}
      onReset={() => {
        clearBirth()
        setBirth(null)
      }}
    />
  )
}
