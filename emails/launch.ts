import { offer, usd } from '../content/offer'

// The waitlist launch sequence (6 emails): Days 1 to 4 from 11 December, the two last-day emails on
// 31 December. Founding price closes 23:59 UK on 31 December. Minimal, personal-email HTML in the house type (emails/confirmation.ts
// colours and font), built from the plain-text version so the two always match. scripts/launch-drafts.ts renders previews and
// creates them as Resend broadcast drafts; nothing here sends anything.
//
// Personalisation uses Resend broadcast variables: {{{FIRST_NAME|there}}} and
// {{{RESEND_UNSUBSCRIBE_URL}}}. Square-bracket placeholders are highlighted yellow and must be
// filled before scheduling: [27] lessons live.

/** Where every "join" button goes. Change it here if the join link is different. */
export const JOIN_URL = offer.skoolUrl
/** The one picture at the top of every email (public/email/launch-hero.jpg). */
const HERO = 'https://www.buildsoftwaresolo.com/email/launch-hero.jpg'

const c = {
  ink: '#08090a', body: '#3c4149', muted: '#62666d', faint: '#8a8f98', hairline: '#e6e6e9', divider: '#efeff1',
  blue: '#5f86e0', blueSoft: '#f1f5fd', blueEdge: '#c4d4f5', success: '#27a644',
}
const font = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

// ───────────────────────────── minimal renderer ─────────────────────────────
// Deliverability first: the HTML is the plain-text email, set in the house type. No card, no
// boxes, no images, one plain link. Bullets ("- ") become a list; "Label: URL" becomes the link;
// [PLACEHOLDERS] are highlighted yellow so none slips through unfilled.

type Email = { key: string; name: string; day: string; sendAt: string; subject: string; preview: string; headline: string; subline: string; text: string }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s: string) =>
  esc(s)
    .replace(/\{\{\{([A-Z_]+)\|([^}]*)\}\}\}/g, '{{{$1|$2}}}')
    .replace(/\[([A-Z0-9][A-Z0-9 ]*)\]/g, `<span style="background:#fff3bf;color:#7a5600;padding:0 2px;border-radius:3px;">[$1]</span>`)

function bodyHtml(text: string) {
  const out: string[] = []
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n')
    const link = block.match(/^(.+): (https?:\/\/\S+)$/)
    if (link) {
      out.push(`<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px;"><tr><td style="background:${c.ink};border-radius:8px;"><a href="${link[2]}" style="display:inline-block;padding:14px 22px;font-family:${font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">${inline(link[1])} &rarr;</a></td></tr></table>`)
    } else if (lines.some((l) => l.startsWith('- '))) {
      const intro = lines.filter((l) => !l.startsWith('- '))
      const items = lines.filter((l) => l.startsWith('- ')).map((l) => `<li style="margin:0 0 6px;">${inline(l.slice(2))}</li>`)
      if (intro.length) out.push(`<p style="margin:0 0 8px;">${intro.map(inline).join('<br>')}</p>`)
      out.push(`<ul style="margin:0 0 18px;padding-left:20px;">${items.join('')}</ul>`)
    } else {
      out.push(`<p style="margin:0 0 18px;">${lines.map(inline).join('<br>')}</p>`)
    }
  }
  return out.join('\n')
}

function shell(e: Email) {
  const [body] = e.text.split(FOOTER_SPLIT)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(e.preview)}</div>
<div style="max-width:560px;padding:24px 20px;font-family:${font};font-size:16px;line-height:26px;color:${c.body};">
<img src="${HERO}" width="560" alt="Start a profitable app and get 10 paying customers, with Olly" style="display:block;width:100%;max-width:560px;height:auto;margin:0 0 24px;border-radius:8px;border:0;">
<p style="margin:0;font-size:30px;line-height:36px;font-weight:600;letter-spacing:-0.03em;color:${c.ink};">${esc(e.headline)}</p>
<p style="margin:6px 0 24px;font-size:15px;line-height:22px;color:${c.muted};">${esc(e.subline)}</p>
${bodyHtml(body.trim())}
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid ${c.divider};font-size:12px;line-height:18px;color:${c.faint};">
You&rsquo;re getting this because you joined the waitlist at buildsoftwaresolo.com. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.faint};">Unsubscribe</a>.
</p>
</div>
</body>
</html>`
}

// ───────────────────────────── the six emails ─────────────────────────────


const FOOTER_SPLIT = '\n\n--\n'
const footerText = `--
You're getting this because you joined the waitlist at buildsoftwaresolo.com.
Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`

const day1: Email = {
  key: 'day-1', name: 'Launch Day 1: doors open', day: 'Day 1', sendAt: '11 Dec, 10:00 UK',
  subject: "We're live. Doors are open 🚀",
  headline: 'Doors are open. 🚀',
  subline: 'Founding price $49 a month, until 23:59 UK on 31 December',
  preview: 'Founding price is live: $49 a month, locked in. First 100 members only.',
  text: `Hey {{{FIRST_NAME|there}}},

It's live. You're on the waitlist, so you're first through the door.

Founding members pay $49 a month instead of $99, locked in for as long as you stay. It's for the first 100 members only, and only until 23:59 UK on 31 December.

Here's what you get the second you join:
- Live calls with me every Monday, Wednesday and Friday at 3pm UK
- A live workshop every Tuesday: churn, getting customers, finding ideas
- The full course, plus 20+ hours of private lessons
- Nearly 10M B2B leads, searchable straight from Claude
- 20+ apps to clone, with PRDs and code
- Unlimited DMs with me

No coding needed, and there's a 30-day money-back guarantee. You've got nothing to lose.

Grab your founding spot: ${JOIN_URL}

Let's build,
Olly

P.S. Reply and tell me what you're building. I read every single one.

${footerText}`,
}

const day2: Email = {
  key: 'day-2', name: 'Launch Day 2: the story', day: 'Day 2', sendAt: '12 Dec, 10:00 UK',
  subject: "5 SaaS exits later, here's the bit nobody films",
  headline: 'Doors are open. 🔥',
  subline: 'Founding price $49 a month, until 23:59 UK on 31 December',
  preview: "Spoiler: it's never the code.",
  text: `Hey {{{FIRST_NAME|there}}},

I've built and sold 5 SaaS companies. Not one of them won on code. Every single one won on outreach, pricing and onboarding.

- Comb: 200+ customers paying upfront, then sold
- Response AI: switched to a free trial and conversion doubled
- Seer: 0 signups in 30 days, then 65 trials in ONE week after a single onboarding change

That's the part YouTube skips. So that's exactly what I'm filming. I'm building a brand-new SaaS to $10K a month, live, in front of members, and you build yours right alongside it.

$49 a month until 31 December, for the first 100 members only.

Get in as a founding member: ${JOIN_URL}

Olly

${footerText}`,
}

const day3: Email = {
  key: 'day-3', name: "Launch Day 3: what's inside", day: 'Day 3', sendAt: '13 Dec, 10:00 UK',
  subject: "Here's everything you get (it's a lot)",
  headline: 'Doors are open. 👀',
  subline: 'Founding price $49 a month, until 23:59 UK on 31 December',
  preview: 'Type "plumbers in the UK with a mobile" into Claude. Get the CSV.',
  text: `Hey {{{FIRST_NAME|there}}},

People keep asking what's actually inside. Here it is:

- Nearly 10M B2B leads. Ask Claude for "plumbers in the UK with a mobile" and get the CSV in seconds
- [27] lessons live, from idea to your first 10 paying customers
- 20+ apps to clone, with PRDs and code
- 75+ design systems, so your app looks premium from day one
- Live calls with me every Monday, Wednesday and Friday at 3pm UK
- A live workshop every Tuesday: churn, getting customers, finding ideas
- A monthly "First Customer" challenge, with prizes

All for $49 a month until 31 December, for the first 100 members only. After that it's $99.

See it for yourself: ${JOIN_URL}

Olly

P.S. No idea what to build? Reply and I'll point you at one.

${footerText}`,
}

const day4: Email = {
  key: 'day-4', name: 'Launch Day 4: objections', day: 'Day 4', sendAt: '14 Dec, 10:00 UK',
  subject: '"I can\'t code" and 3 other excuses (busted)',
  headline: 'Doors are open until 31 December. ⏳',
  subline: 'Founding price $49 a month, until 23:59 UK on 31 December',
  preview: 'Straight answers. Then a 30-day guarantee. Zero risk.',
  text: `Hey {{{FIRST_NAME|there}}},

The four things that stop people, and why they shouldn't stop you:

"I can't code." You don't need to. Every step gives you the exact prompt to paste into Claude Code.

"I don't have time." Calls are recorded. Members do outreach before work and build in the evenings.

"I don't have an idea." Week 1 finds you one. Or clone one of 20 proven apps.

"I never finish courses." This isn't a course you watch alone. It's live calls three times a week plus a Tuesday workshop, and I'll be asking for your numbers.

Still not sure? Join, and if it's not for you, email me within 30 days for a full refund. Zero risk.

$49 a month until 23:59 UK on 31 December, for the first 100 members only.

Lock in your spot before the price doubles: ${JOIN_URL}

Olly

${footerText}`,
}

const day5am: Email = {
  key: 'day-5-morning', name: 'Launch Day 5 morning: closes tonight', day: 'Day 5', sendAt: '31 Dec, 10:00 UK',
  subject: '⏰ Founding price ends TONIGHT',
  headline: 'Doors close tonight. ⏰',
  subline: '31 December: $49 a month becomes $99 at 23:59 UK',
  preview: '$49 becomes $99 at midnight. This is it.',
  text: `Hey {{{FIRST_NAME|there}}},

This is it. The founding price closes at 23:59 UK tonight.

- Today: $49 a month, locked in for good
- Tomorrow: $99 a month

Same membership at half the price. 30-day money-back guarantee. First 100 members only.

Lock in $49 a month now: ${JOIN_URL}

Olly

${footerText}`,
}

const day5pm: Email = {
  key: 'day-5-evening', name: 'Launch Day 5 evening: last call', day: 'Day 5', sendAt: '31 Dec, 19:00 UK',
  subject: '🚨 5 hours left',
  headline: 'Last call. 5 hours left. 🚨',
  subline: '31 December: $49 a month becomes $99 at 23:59 UK',
  preview: "Then it's $99 a month. For good.",
  text: `{{{FIRST_NAME|Hi}}},

5 hours left. At 23:59 UK the price goes to $99 a month, and the founding price is gone for good.

If you've been on the fence, this is your moment.

Join for $49 a month: ${JOIN_URL}

See you inside,
Olly

P.S. This is the last launch email. You'll still get my videos.

${footerText}`,
}

export const LAUNCH_EMAILS = [day1, day2, day3, day4, day5am, day5pm].map((e) => ({ ...e, html: shell(e), text: `${e.headline.toUpperCase()}\n${e.subline}\n\n${e.text}` }))
