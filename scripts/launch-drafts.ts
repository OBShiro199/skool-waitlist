// Creates the 5-day launch sequence (emails/launch.ts) as Resend broadcast DRAFTS. Nothing is
// sent: broadcasts created without `send: true` stay drafts until sent or scheduled in Resend.
//
//   RESEND_API_KEY=... npx tsx scripts/launch-drafts.ts            → lists segments
//   RESEND_API_KEY=... npx tsx scripts/launch-drafts.ts <segmentId> → creates the 15 drafts
//   RESEND_API_KEY=... npx tsx scripts/launch-drafts.ts update      → updates the existing drafts
import { Resend } from 'resend'
import { LAUNCH_EMAILS } from '../emails/launch'
import { offer } from '../content/offer'

const resend = new Resend(process.env.RESEND_API_KEY)
const from = process.env.EMAIL_FROM ?? 'Olly <olly@waitlist.buildsoftwaresolo.com>'

async function main() {
const segmentId = process.argv[2]
if (!segmentId) {
  const { data, error } = await resend.segments.list()
  if (error) throw new Error(error.message)
  console.log(JSON.stringify(data, null, 2))
  return
}
// "update": rewrite the existing drafts in place (matched by name) instead of making new ones
if (segmentId === 'update') {
  const { data, error } = await resend.broadcasts.list()
  if (error) throw new Error(error.message)
  for (const e of LAUNCH_EMAILS) {
    const found = (data?.data ?? []).find((b) => b.name?.startsWith(e.name) && b.status === 'draft')
    if (!found) { console.log(`no draft found for ${e.name}`); continue }
    const r = await resend.broadcasts.update(found.id, { subject: e.subject, previewText: e.preview, html: e.html, text: e.text, name: `${e.name} (${e.day} ${e.sendAt})` })
    if (r.error) throw new Error(`${e.key}: ${r.error.message}`)
    console.log(`draft updated: ${e.name} → ${found.id}`)
  }
  return
}
for (const e of LAUNCH_EMAILS) {
  const { data, error } = await resend.broadcasts.create({
    segmentId,
    from,
    replyTo: offer.contactEmail,
    subject: e.subject,
    previewText: e.preview,
    name: `${e.name} (${e.day} ${e.sendAt})`,
    html: e.html,
    text: e.text,
  })
  if (error) throw new Error(`${e.key}: ${error.message}`)
  console.log(`draft created: ${e.name} → ${data?.id}`)
}
}

main().catch((e) => { console.error(e); process.exit(1) })
