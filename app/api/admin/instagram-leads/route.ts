import { adminGuard } from '@/lib/vault-admin'
import { listInstagramLeads } from '@/lib/instagram-leads'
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
