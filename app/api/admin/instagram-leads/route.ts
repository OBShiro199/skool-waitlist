import { adminGuard } from '@/lib/vault-admin'
import { listInstagramLeads, stopNurture } from '@/lib/instagram-leads'
import { json } from '@/lib/leads/guard'

export const dynamic = 'force-dynamic'

// Admin only: emails collected on /book (the Instagram DM link).
export async function GET() {
  const g = await adminGuard()
  if ('res' in g) return g.res
  try {
    return json({ leads: await listInstagramLeads() })
  } catch (e) {
    console.error('admin instagram leads', e instanceof Error ? e.message : e)
    return json({ error: 'db_failed', message: 'Could not load Instagram leads. Try again in a moment.' }, 502)
  }
}

// Admin only: { email } stops the nurture lessons for that lead (they replied "stop").
export async function POST(req: Request) {
  const g = await adminGuard()
  if ('res' in g) return g.res
  const body = (await req.json().catch(() => ({}))) as { email?: unknown }
  if (typeof body.email !== 'string' || !body.email.includes('@')) return json({ error: 'invalid', message: 'Give an email.' }, 400)
  try {
    await stopNurture(body.email)
    return json({ ok: true })
  } catch (e) {
    console.error('admin stop nurture', e instanceof Error ? e.message : e)
    return json({ error: 'db_failed', message: 'Could not stop the emails. Has the nurture SQL been run?' }, 502)
  }
}
