import 'server-only'
import { Resend } from 'resend'
import { offer } from '@/content/offer'
import { confirmationHtml, confirmationSubject, confirmationText } from '@/emails/confirmation'
import { bookHtml, bookSubject, bookText } from '@/emails/book'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null
// Sent from the subdomain verified in Resend; replies go to the main address.
const from = process.env.EMAIL_FROM ?? 'Olly <olly@waitlist.buildsoftwaresolo.com>'

export async function sendConfirmation(email: string) {
  const text = confirmationText()
  if (!resend) {
    console.log(`\n[email:dev] to ${email}\nSubject: ${confirmationSubject}\n\n${text}\n`)
    return
  }
  const { error } = await resend.emails.send({
    from,
    to: email,
    replyTo: offer.contactEmail,
    subject: confirmationSubject,
    text,
    html: confirmationHtml(),
  })
  if (error) throw new Error(error.message)
  // Every signup goes into the Resend segment the launch broadcasts are sent to. A failure here
  // must not fail the signup; it can be backfilled from waitlist_signups later.
  await addToWaitlistSegment(email).catch(() => {})
}

/** The thank-you email from /book, with the playbook link. */
export async function sendBookEmail(email: string) {
  const text = bookText()
  if (!resend) {
    console.log(`\n[email:dev] to ${email}\nSubject: ${bookSubject}\n\n${text}\n`)
    return
  }
  const { error } = await resend.emails.send({ from, to: email, replyTo: offer.contactEmail, subject: bookSubject, text, html: bookHtml() })
  if (error) throw new Error(error.message)
}

const notifyTo = process.env.NOTIFY_EMAIL ?? 'oburt5669@gmail.com'

/** Tells Olly about each new signup. */
export async function notifyOwner(s: { email: string; location: string; ref?: string | null; source?: string | null; campaign?: string | null; country?: string | null; total: number | null }) {
  const lines = [
    `Email: ${s.email}`,
    `Form: ${s.location}`,
    `Source: ${s.ref || s.source || 'direct'}${s.campaign ? ` (${s.campaign})` : ''}`,
    s.country ? `Country: ${s.country}` : null,
    s.total ? `Total on the waitlist: ${s.total}` : null,
    '',
    'See everyone: https://buildsoftwaresolo.com/waitlist',
  ].filter((l) => l !== null)
  const text = lines.join('\n')
  if (!resend) {
    console.log(`\n[email:dev] to ${notifyTo}\nSubject: New waitlist signup\n\n${text}\n`)
    return
  }
  const { error } = await resend.emails.send({
    from,
    to: notifyTo,
    subject: `New waitlist signup${s.total ? ` (#${s.total})` : ''}: ${s.email}`,
    text,
  })
  if (error) throw new Error(error.message)
}

/** The Resend segment the waitlist broadcasts go to ("General"). */
export const WAITLIST_SEGMENT_ID = process.env.RESEND_SEGMENT_ID ?? 'a5d5f507-4fc5-431b-b8cd-506dd46fa149'

/** Adds an email to the waitlist segment. Returns 'added', 'exists' or the error message. */
/** Takes someone off the launch emails' segment (they've joined, so the "join now" emails stop). */
export async function removeFromWaitlistSegment(email: string): Promise<string> {
  if (!process.env.RESEND_API_KEY) return 'no RESEND_API_KEY'
  const r = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${WAITLIST_SEGMENT_ID}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
  })
  return r.ok ? 'removed' : r.status === 404 ? 'not on the list' : `resend ${r.status}`
}

export async function addToWaitlistSegment(email: string): Promise<string> {
  if (!resend) return 'no RESEND_API_KEY'
  const { error } = await resend.contacts.create({ email, unsubscribed: false, segments: [{ id: WAITLIST_SEGMENT_ID }] })
  if (!error) return 'added'
  if (/exist/i.test(error.message)) return 'exists'
  return error.message
}

/** Tells Olly what a new member said in the /welcome flow. */
export async function notifyWelcome(a: { handle: string; name: string; experience: string; idea: string }) {
  const text = [`Name: ${a.name}`, `Skool: https://www.skool.com/@${a.handle}`, `Experience: ${a.experience}`, `What they want to build: ${a.idea || '(left blank)'}`].join('\n')
  if (!resend) {
    console.log(`\n[email:dev] to ${notifyTo}\nSubject: New member onboarding: ${a.name}\n\n${text}\n`)
    return
  }
  const { error } = await resend.emails.send({ from, to: notifyTo, subject: `New member onboarding: ${a.name}`, text })
  if (error) throw new Error(error.message)
}

/** One lesson of the Instagram nurture (emails/nurture.ts). */
export async function sendNurtureEmail(email: string, lesson: import('@/emails/nurture').NurtureEmail) {
  const { nurtureHtml, nurtureText } = await import('@/emails/nurture')
  if (!resend) {
    console.log(`\n[email:dev] to ${email}\nSubject: ${lesson.subject}\n`)
    return
  }
  const { error } = await resend.emails.send({ from, to: email, replyTo: offer.contactEmail, subject: lesson.subject, text: nurtureText(lesson), html: nurtureHtml(lesson) })
  if (error) throw new Error(error.message)
}
