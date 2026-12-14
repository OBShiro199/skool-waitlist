'use server'

import { z } from 'zod'
import { notifyWelcome } from '@/lib/email'

const Input = z.object({
  name: z.string().trim().min(1).max(80),
  experience: z.string().trim().max(120),
  idea: z.string().trim().max(600),
})

/** Emails Olly the answers so he knows who's booking before the call. Never fails the flow. */
export async function saveWelcome(input: z.input<typeof Input>) {
  const parsed = Input.safeParse(input)
  if (!parsed.success) return { ok: false }
  try {
    await notifyWelcome(parsed.data)
    return { ok: true }
  } catch {
    return { ok: false }
  }
}
