import type { Metadata } from 'next'
import { BookPage } from './BookPage'

export const metadata: Metadata = {
  title: 'Free 100-page SaaS playbook · Olly Rosewell',
  description: 'Start, scale and exit a profitable SaaS. The exact scripts, methods and tactics, free.',
  robots: { index: false, follow: false },
}

// No header, menu or footer: one page, one job (get the email, send the playbook).
export default function Book() {
  return (
    <main id="main" className="min-h-dvh bg-surface">
      <BookPage />
    </main>
  )
}
