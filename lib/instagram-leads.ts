import 'server-only'
import { siteDb } from '@/lib/store'

export type InstagramLead = {
  email: string
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  country: string | null
  ip_hash: string
  user_agent: string | null
}

/** Saves the lead (a repeat request bumps `requests`). Returns the row id, or null without a database. */
export async function saveInstagramLead(lead: InstagramLead): Promise<string | null> {
  const db = siteDb()
  if (!db) {
    console.log(`[instagram-lead:dev] ${lead.email}`)
    return null
  }
  const { data: existing, error: readErr } = await db.from('instagram_leads').select('id, requests').eq('email', lead.email).maybeSingle()
  if (readErr) throw new Error(readErr.message)
  if (existing) {
    const { error } = await db.from('instagram_leads').update({ requests: existing.requests + 1, updated_at: new Date().toISOString() }).eq('id', existing.id)
    if (error) throw new Error(error.message)
    return existing.id as string
  }
  const { data, error } = await db.from('instagram_leads').insert(lead).select('id').single()
  if (error) throw new Error(error.message)
  return data.id as string
}

export async function markBookSent(id: string) {
  const db = siteDb()
  if (!db) return
  await db.from('instagram_leads').update({ email_sent_at: new Date().toISOString() }).eq('id', id)
}

export type InstagramLeadRow = { email: string; created_at: string; country: string | null; utm_source: string | null; utm_campaign: string | null; requests: number; email_sent_at: string | null; nurture_sent?: number; nurture_stopped_at?: string | null }

/** Every Instagram lead, newest first (admin page). */
export async function listInstagramLeads(): Promise<InstagramLeadRow[]> {
  const db = siteDb()
  if (!db) return []
  const out: InstagramLeadRow[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('instagram_leads')
      // '*' so the page still loads before the nurture columns migration has run
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, from + 999)
    if (error) throw new Error(error.message)
    out.push(...((data ?? []) as InstagramLeadRow[]).map(({ email, created_at, country, utm_source, utm_campaign, requests, email_sent_at, nurture_sent, nurture_stopped_at }) => ({ email, created_at, country, utm_source, utm_campaign, requests, email_sent_at, nurture_sent, nurture_stopped_at })))
    if (!data || data.length < 1000) return out
  }
}

const DAY = 86_400_000
const utcDay = (d: Date) => Math.floor(d.getTime() / DAY)

/**
 * Sends each lead the next nurture lesson once it's due: lesson n goes out on day `lesson.day` after
 * opt-in (UK/UTC calendar days), never within 36 hours of the previous one, so a lead who opted in
 * before the sequence existed catches up at the same every-other-day pace. One lesson per lead per run.
 */
export async function runNurture(now = new Date()) {
  const { NURTURE_EMAILS } = await import('@/emails/nurture')
  const { sendNurtureEmail } = await import('@/lib/email')
  const db = siteDb()
  if (!db) return { due: 0, sent: 0, failed: 0, skipped: 0 }
  const leads: { id: string; email: string; created_at: string; nurture_sent: number; nurture_last_at: string | null }[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('instagram_leads')
      .select('id, email, created_at, nurture_sent, nurture_last_at')
      .is('nurture_stopped_at', null)
      .lt('nurture_sent', NURTURE_EMAILS.length)
      .order('created_at')
      .range(from, from + 999)
    if (error) throw new Error(error.message)
    leads.push(...(data ?? []))
    if (!data || data.length < 1000) break
  }
  // Never send the Instagram lessons to anyone on the waitlist or with a Vault login: they get
  // the launch emails, or they're already members. If either list fails to load, send nothing.
  const skip = new Set<string>()
  for (const table of ['waitlist_signups', 'vault_members']) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from(table).select('email').range(from, from + 999)
      if (error) throw new Error(`${table}: ${error.message}`)
      for (const r of data ?? []) if (r.email) skip.add(String(r.email).trim().toLowerCase())
      if (!data || data.length < 1000) break
    }
  }
  let due = 0, sent = 0, failed = 0, skipped = 0
  for (const l of leads) {
    if (skip.has(l.email.trim().toLowerCase())) {
      skipped++
      continue
    }
    const lesson = NURTURE_EMAILS[l.nurture_sent]
    if (utcDay(now) - utcDay(new Date(l.created_at)) < lesson.day) continue
    if (l.nurture_last_at && now.getTime() - new Date(l.nurture_last_at).getTime() < 36 * 3_600_000) continue
    due++
    try {
      // claim the lesson first, so an overlapping run can't send it twice
      const { data: claimed, error } = await db
        .from('instagram_leads')
        .update({ nurture_sent: l.nurture_sent + 1, nurture_last_at: now.toISOString() })
        .eq('id', l.id)
        .eq('nurture_sent', l.nurture_sent)
        .select('id')
      if (error) throw new Error(error.message)
      if (!claimed?.length) continue
      await sendNurtureEmail(l.email, lesson)
      sent++
    } catch (e) {
      failed++
      console.error('nurture send', lesson.n, e instanceof Error ? e.message : e)
      // put it back so tomorrow's run retries this lesson
      await db.from('instagram_leads').update({ nurture_sent: l.nurture_sent, nurture_last_at: l.nurture_last_at }).eq('id', l.id)
    }
    await new Promise((r) => setTimeout(r, 120)) // Resend allows 10 requests a second
  }
  return { due, sent, failed, skipped }
}

/** "Reply stop": no more nurture lessons for this email. */
export async function stopNurture(email: string) {
  const db = siteDb()
  if (!db) return
  const { error } = await db.from('instagram_leads').update({ nurture_stopped_at: new Date().toISOString() }).eq('email', email.trim().toLowerCase())
  if (error) throw new Error(error.message)
}
