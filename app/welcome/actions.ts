'use server'

import { z } from 'zod'
import { notifyWelcome } from '@/lib/email'
import { HANDLE, cleanHandle, markBooked, saveAnswers } from '@/lib/welcome'

const Handle = z.string().max(120).transform(cleanHandle).pipe(z.string().regex(HANDLE))

const Answers = z.object({
  handle: Handle,
  name: z.string().trim().min(1).max(80),
  experience: z.string().trim().min(1).max(120),
  idea: z.string().trim().min(1).max(600),
})

/** Saves the answers to Supabase and emails Olly. Returns ok:false only for bad input. */
export async function saveWelcome(input: z.input<typeof Answers>) {
  const parsed = Answers.safeParse(input)
  if (!parsed.success) return { ok: false }
  const a = parsed.data
  const [saved] = await Promise.allSettled([saveAnswers(a), notifyWelcome(a)])
  if (saved.status === 'rejected') console.error('welcome: save failed', saved.reason)
  return { ok: true }
}

const Booking = z.object({
  handle: Handle,
  provider: z.string().max(40),
  detail: z.record(z.string(), z.union([z.string().max(300), z.number(), z.boolean(), z.null()])).optional(),
})

/** Called by the page when the calendar embed reports a confirmed booking. */
export async function welcomeBooked(input: z.input<typeof Booking>) {
  const parsed = Booking.safeParse(input)
  if (!parsed.success) return { ok: false }
  try {
    await markBooked(parsed.data.handle, { provider: parsed.data.provider, ...(parsed.data.detail ?? {}) })
    return { ok: true }
  } catch (e) {
    console.error('welcome: booking not recorded', e)
    return { ok: false }
  }
}
