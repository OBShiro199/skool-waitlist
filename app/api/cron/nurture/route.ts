import { runNurture } from '@/lib/instagram-leads'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

// Vercel Cron, daily at 17:00 UTC (vercel.json). With CRON_SECRET set in Vercel, only Vercel's
// cron (which sends it as a Bearer token) can run it. Re-running is safe: only due lessons send.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  const ok = secret ? req.headers.get('authorization') === `Bearer ${secret}` : (req.headers.get('user-agent') ?? '').startsWith('vercel-cron')
  if (!ok) return new Response('Unauthorized', { status: 401 })
  try {
    const r = await runNurture()
    console.log('nurture', r)
    return Response.json(r)
  } catch (e) {
    console.error('nurture failed', e instanceof Error ? e.message : e)
    return Response.json({ error: e instanceof Error ? e.message : 'failed' }, { status: 500 })
  }
}
