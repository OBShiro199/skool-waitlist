import 'server-only'
import { siteDb } from '@/lib/store'
import { removeFromWaitlistSegment } from '@/lib/email'

// What the waitlist has been sent, from Resend: every launch broadcast (sent and scheduled) with
// who it went to and how delivery went, plus the "You're on the list" confirmations.
// Resend allows 10 requests a second; a full read is one request per 100 emails, cached a minute.

const API = 'https://api.resend.com'
const SEGMENT = process.env.RESEND_SEGMENT_ID || 'a5d5f507-4fc5-431b-b8cd-506dd46fa149'

type ResendEmail = { id: string; to: string[]; from: string; subject: string; created_at: string; last_event: string | null }
type Broadcast = { id: string; name: string | null; subject?: string | null; status: string; created_at: string; scheduled_at: string | null; sent_at: string | null }

export type Recipient = { email: string; status: string; at: string }
export type EmailGroup = {
  id: string
  kind: 'broadcast' | 'confirmation'
  name: string
  subject: string
  status: 'sent' | 'scheduled' | 'draft' | 'sending'
  at: string | null
  stats: { total: number; delivered: number; bounced: number; complained: number; other: number }
  recipients: Recipient[]
}
export type EmailReport = { generatedAt: string; waitlist: { contacts: number; unsubscribed: number }; membersOnList: string[]; groups: EmailGroup[] }

const ts = (s: string | null) => (s ? new Date(s.replace(' ', 'T').replace(/\+00$/, 'Z')).toISOString() : null)

async function get<T>(path: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, cache: 'no-store' })
    if (r.status === 429 && attempt < 4) { await new Promise((res) => setTimeout(res, 1100)); continue }
    if (!r.ok) throw new Error(`resend ${path.split('?')[0]} ${r.status}`)
    return (await r.json()) as T
  }
}

async function all<T extends { id: string }>(path: string): Promise<T[]> {
  const out: T[] = []
  let after = ''
  for (let page = 0; page < 500; page++) {
    const sep = path.includes('?') ? '&' : '?'
    const r = await get<{ data: T[]; has_more: boolean }>(`${path}${sep}limit=100${after ? `&after=${after}` : ''}`)
    out.push(...r.data)
    if (!r.has_more || !r.data.length) break
    after = r.data[r.data.length - 1].id
  }
  return out
}

function stats(recipients: Recipient[]) {
  const s = { total: recipients.length, delivered: 0, bounced: 0, complained: 0, other: 0 }
  for (const r of recipients) {
    if (r.status === 'delivered' || r.status === 'opened' || r.status === 'clicked') s.delivered++
    else if (r.status === 'bounced') s.bounced++
    else if (r.status === 'complained') s.complained++
    else s.other++
  }
  return s
}

const toRecipients = (list: ResendEmail[]) =>
  list.map((e) => ({ email: e.to[0] ?? '', status: e.last_event ?? 'sent', at: ts(e.created_at)! })).sort((a, b) => a.email.localeCompare(b.email))

let cache: { at: number; report: EmailReport } | null = null

export async function emailReport(fresh = false): Promise<EmailReport> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.report
  const [emails, broadcastsRes, contacts] = await Promise.all([
    all<ResendEmail>('/emails'),
    get<{ data: Broadcast[] }>('/broadcasts'),
    all<{ id: string; email: string; unsubscribed: boolean }>(`/contacts?segment_id=${SEGMENT}`),
  ])
  const broadcasts = broadcastsRes.data.filter((b) => b.status !== 'draft' || (b.name ?? '').startsWith('Launch'))

  // the list call doesn't carry subjects, so read each sent or scheduled broadcast once
  const detailed = await Promise.all(broadcasts.map((b) => (b.subject ? b : get<Broadcast>(`/broadcasts/${b.id}`))))

  const groups: EmailGroup[] = detailed.map((b) => {
    const sentAt = ts(b.sent_at)
    const mine = b.status === 'sent' && sentAt
      ? emails.filter((e) => { const d = Date.parse(ts(e.created_at)!) - Date.parse(sentAt); return e.subject === b.subject && d > -5 * 60_000 && d < 3 * 3600_000 })
      : []
    const recipients = toRecipients(mine)
    return {
      id: b.id,
      kind: 'broadcast',
      name: (b.name ?? b.subject ?? 'Broadcast').replace(/\s*\(Email \d+.*\)$/, ''),
      subject: b.subject ?? '',
      status: (['sent', 'scheduled', 'draft', 'sending'].includes(b.status) ? b.status : 'draft') as EmailGroup['status'],
      at: sentAt ?? ts(b.scheduled_at),
      stats: stats(recipients),
      recipients,
    }
  })
  const confirmations = toRecipients(emails.filter((e) => e.subject === "You're on the list"))
  groups.push({ id: 'confirmation', kind: 'confirmation', name: 'Waitlist confirmation', subject: "You're on the list", status: 'sent', at: confirmations.reduce<string | null>((m, r) => (!m || r.at > m ? r.at : m), null), stats: stats(confirmations), recipients: confirmations })

  const order = { sent: 0, sending: 0, scheduled: 1, draft: 2 }
  groups.sort((a, b) => order[a.status] - order[b.status] || (a.status === 'sent' ? (b.at ?? '').localeCompare(a.at ?? '') : (a.at ?? '').localeCompare(b.at ?? '')))

  const report: EmailReport = {
    generatedAt: new Date().toISOString(),
    waitlist: { contacts: contacts.length, unsubscribed: contacts.filter((c) => c.unsubscribed).length },
    membersOnList: await membersOnList(contacts.map((c) => c.email)),
    groups,
  }
  cache = { at: Date.now(), report }
  return report
}

/** Vault members' emails (they have joined Skool), lowercased. */
async function memberEmails(): Promise<Set<string>> {
  const db = siteDb()
  if (!db) return new Set()
  const { data, error } = await db.from('vault_members').select('email')
  if (error) throw new Error(`vault_members ${error.message}`)
  return new Set((data ?? []).map((m: { email: string | null }) => (m.email ?? '').toLowerCase()).filter(Boolean))
}

async function membersOnList(listEmails: string[]) {
  const members = await memberEmails()
  return listEmails.filter((e) => members.has(e.toLowerCase())).sort()
}

/** Takes every Vault member off the launch emails' segment. Returns how many were removed. */
export async function removeMembersFromList(): Promise<number> {
  const contacts = await all<{ id: string; email: string }>(`/contacts?segment_id=${SEGMENT}`)
  const emails = await membersOnList(contacts.map((c) => c.email))
  let removed = 0
  for (const e of emails) {
    if ((await removeFromWaitlistSegment(e)) === 'removed') removed++
    await new Promise((res) => setTimeout(res, 120))
  }
  cache = null
  return removed
}
