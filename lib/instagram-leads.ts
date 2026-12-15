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
