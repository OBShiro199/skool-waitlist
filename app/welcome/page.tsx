import type { Metadata } from 'next'
import { WelcomeFlow } from './WelcomeFlow'

export const metadata: Metadata = {
  title: 'Welcome · Book your onboarding call',
  robots: { index: false, follow: false },
}

export default function Welcome() {
  return (
    <main id="main" className="min-h-dvh bg-surface">
      <WelcomeFlow />
    </main>
  )
}
