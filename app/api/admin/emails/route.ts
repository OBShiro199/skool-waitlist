import { adminGuard } from '@/lib/vault-admin'
import { emailReport, removeMembersFromList } from '@/lib/admin-emails'
import { json } from '@/lib/leads/guard'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Admin only: launch broadcasts and confirmations sent to the waitlist, with recipients and delivery.
export async function GET(req: Request) {
  const g = await adminGuard()
  if ('res' in g) return g.res
  try {
    return json(await emailReport(new URL(req.url).searchParams.has('fresh')))
  } catch (e) {
    console.error('admin emails', e instanceof Error ? e.message : e)
    return json({ error: 'resend_failed', message: 'Could not load emails from Resend. Try again in a moment.' }, 502)
  }
}

// Admin only: take every Vault member (they've joined Skool) off the launch emails.
export async function POST() {
  const g = await adminGuard()
  if ('res' in g) return g.res
  try {
    return json({ removed: await removeMembersFromList() })
  } catch (e) {
    console.error('admin remove members', e instanceof Error ? e.message : e)
    return json({ error: 'resend_failed', message: 'Could not update the list. Try again in a moment.' }, 502)
  }
}
