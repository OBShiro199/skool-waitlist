import 'server-only'
import { siteDb } from '@/lib/store'

// The /welcome flow's answers and welcome-call bookings
// (supabase/migrations/20261214000000_welcome_onboarding.sql), keyed by Skool handle.

export const HANDLE = /^[a-z0-9][a-z0-9._-]{1,59}$/

/** "@Jane.Doe", "skool.com/@jane.doe" or "jane.doe" → "jane.doe". */
export function cleanHandle(raw: string) {
  return raw.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^(www\.)?skool\.com\//, '').replace(/^@/, '').replace(/[/?#].*$/, '')
}

export type WelcomeAnswers = { handle: string; name: string; experience: string; idea: string }

/** Saves (or updates) a member's answers. A booking already recorded is kept. */
export async function saveAnswers(a: WelcomeAnswers) {
  const db = siteDb()
  if (!db) return
  const { error } = await db.from('welcome_onboarding').upsert(
    { skool_handle: a.handle, name: a.name, experience: a.experience, idea: a.idea, answered_at: new Date().toISOString() },
    { onConflict: 'skool_handle' },
  )
  if (error) throw new Error(error.message)
}

/** Records that the member booked their welcome call. */
export async function markBooked(handle: string, booking: Record<string, unknown>) {
  const db = siteDb()
  if (!db) return
  const { error } = await db.from('welcome_onboarding')
    .update({ booked_at: new Date().toISOString(), booking })
    .eq('skool_handle', handle)
    .is('booked_at', null)
  if (error) throw new Error(error.message)
}

/** Whether a member has answered the welcome questions and booked their call. Null if unknown. */
export async function welcomeStatus(handle: string): Promise<{ answered: boolean; booked: boolean } | null> {
  const db = siteDb()
  if (!db) return null
  const { data, error } = await db.from('welcome_onboarding').select('booked_at').eq('skool_handle', handle).maybeSingle()
  if (error) return null
  return { answered: !!data, booked: !!data?.booked_at }
}
