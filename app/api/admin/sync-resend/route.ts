import { createHash, timingSafeEqual } from 'node:crypto'
import { listSignups } from '@/lib/store'
import { addToWaitlistSegment } from '@/lib/email'

// One-off backfill: copies waitlist signups into the Resend segment the launch broadcasts go to.
// Idempotent (existing contacts are skipped). Returns counts only, never emails.
//   curl -X POST -H "Authorization: Bearer <key>" "https://www.buildsoftwaresolo.com/api/admin/sync-resend?offset=0"
// Only the SHA-256 of the key is stored here.
const KEY_SHA256 = '8faba75ee48e1001bc0e8cab3c540ff5bad9ed4f19d4ea2fb34125af3d48847e'
const BATCH = 60

export const maxDuration = 60

function authorised(req: Request) {
  const key = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
  const got = createHash('sha256').update(key).digest()
  return timingSafeEqual(got, Buffer.from(KEY_SHA256, 'hex'))
}

export async function POST(req: Request) {
  if (!authorised(req)) return Response.json({ error: 'unauthorised' }, { status: 401 })
  const offset = Math.max(0, Number(new URL(req.url).searchParams.get('offset')) || 0)
  const all = (await listSignups()).map((s) => s.email.trim().toLowerCase())
  const emails = [...new Set(all)].sort()
  const tally: Record<string, number> = {}
  for (const email of emails.slice(offset, offset + BATCH)) {
    const r = await addToWaitlistSegment(email)
    const k = r === 'added' || r === 'exists' ? r : 'failed'
    tally[k] = (tally[k] ?? 0) + 1
    if (k === 'failed') tally[`error: ${r.slice(0, 80)}`] = (tally[`error: ${r.slice(0, 80)}`] ?? 0) + 1
    await new Promise((ok) => setTimeout(ok, 550))
  }
  const next = offset + BATCH < emails.length ? offset + BATCH : null
  return Response.json({ total: emails.length, offset, next, ...tally })
}
