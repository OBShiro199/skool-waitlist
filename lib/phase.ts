import type { Phase } from '@/content/offer'

export function serverPhase(): Phase {
  const p = process.env.SITE_PHASE
  // Doors opened 14 December 2026. SITE_PHASE=waitlist or closed switches the page back.
  return p === 'waitlist' || p === 'closed' ? p : 'open'
}
