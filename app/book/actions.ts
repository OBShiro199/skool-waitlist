'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { hashIp } from '@/lib/store'
import { limited } from '@/lib/rate-limit'
import { markBookSent, saveInstagramLead } from '@/lib/instagram-leads'
import { sendBookEmail } from '@/lib/email'

const utm = z.string().trim().max(200).optional().nullable()
const Input = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  company: z.string().optional(),
  renderedAt: z.number(),
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_content: utm,
})

export type BookResult = { status: 'ok' | 'invalid' | 'rate_limited' | 'error' }

export async function requestBook(input: z.input<typeof Input>): Promise<BookResult> {
  const parsed = Input.safeParse(input)
  if (!parsed.success) return { status: 'invalid' }
  const d = parsed.data
  // bots: honeypot filled or submitted faster than a person can type
  if (d.company || Date.now() - d.renderedAt < 1200) return { status: 'ok' }

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || '0.0.0.0'
  const ipHash = hashIp(ip)
  if (limited(`book:${ipHash}`, 5, 10 * 60_000) || limited(`book:${d.email}`, 3, 60 * 60_000)) return { status: 'rate_limited' }

  // the email is what they came for: send it even if saving the lead fails
  const [saved, sent] = await Promise.allSettled([
    saveInstagramLead({
      email: d.email,
      utm_source: d.utm_source ?? 'instagram',
      utm_medium: d.utm_medium ?? null,
      utm_campaign: d.utm_campaign ?? null,
      utm_content: d.utm_content ?? null,
      country: h.get('x-vercel-ip-country'),
      ip_hash: ipHash,
      user_agent: h.get('user-agent')?.slice(0, 300) ?? null,
    }),
    sendBookEmail(d.email),
  ])
  if (saved.status === 'rejected') console.error('instagram lead save failed', saved.reason instanceof Error ? saved.reason.message : saved.reason)
  if (sent.status === 'rejected') {
    console.error('book email failed', sent.reason instanceof Error ? sent.reason.message : sent.reason)
    return { status: 'error' }
  }
  if (saved.status === 'fulfilled' && saved.value) await markBookSent(saved.value).catch(() => {})
  return { status: 'ok' }
}
