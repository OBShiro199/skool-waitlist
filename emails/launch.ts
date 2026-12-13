import { offer, usd } from '../content/offer'

// The waitlist launch sequence (15 emails, 14 to 31 December, 17:00 UK; the last at 22:00 on
// 31 December). Founding price closes 23:59 UK on 31 December. Minimal, personal-email HTML in the house type (emails/confirmation.ts
// colours and font), built from the plain-text version so the two always match. scripts/launch-drafts.ts renders previews and
// creates them as Resend broadcast drafts; nothing here sends anything.
//
// Personalisation uses Resend broadcast variables: {{{FIRST_NAME|there}}} and
// {{{RESEND_UNSUBSCRIBE_URL}}}. Square-bracket placeholders, if any, are highlighted yellow and must be
// filled before scheduling.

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
Don&rsquo;t want launch emails? Just reply &ldquo;stop&rdquo;.<br>
You&rsquo;re getting this because you joined the waitlist at buildsoftwaresolo.com. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.faint};">Unsubscribe</a>.
</p>
</div>
</body>
</html>`
}

// ───────────────────────────── the six emails ─────────────────────────────


const FOOTER_SPLIT = '\n\n--\n'
const footerText = `--
Don't want launch emails? Just reply "stop".
You're getting this because you joined the waitlist at buildsoftwaresolo.com.
Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`

const OPEN = 'Founding price $49 a month, first 100 members, until 31 December'
const mk = (n: number, slug: string, title: string, sendAt: string, e: Omit<Email, 'key' | 'name' | 'day' | 'sendAt'>): Email =>
  ({ key: `${String(n).padStart(2, '0')}-${slug}`, name: `Launch ${n}/15: ${title}`, day: `Email ${n}`, sendAt, ...e })

const e1 = mk(1, 'doors-open', 'doors open', 'Mon 14 Dec, 17:00 UK', {
  subject: "WE'RE LIVE. Doors are OPEN ☄️",
  headline: 'Doors are open. ☄️', subline: OPEN,
  preview: 'Founding price is live: $49 a month, locked in. First 100 members only.',
  text: `Hey {{{FIRST_NAME|there}}},

It's live. You're on the waitlist, so you're first through the door. Founding members pay $49 a month instead of $99, locked in for as long as you stay. First 100 members only, until 23:59 UK on 31 December.

Grab your founding spot: ${JOIN_URL}

Here's what you get the second you join:
- Live calls with me every Monday, Wednesday and Friday at 3pm UK
- A live workshop every Tuesday: churn, getting customers, finding ideas
- 40+ lessons, from idea to your first 10 paying customers
- Nearly 10M B2B leads, searchable straight from Claude
- 20+ apps to clone, with PRDs and code
- Unlimited DMs with me

No coding needed, and there's a 30-day money-back guarantee. You've got nothing to lose.

Let's build,
Olly

P.S. Reply and tell me what you're building. I read every single one.

${footerText}`,
})

const e2 = mk(2, 'the-story', 'the story', 'Tue 15 Dec, 17:00 UK', {
  subject: "5 SaaS EXITS later, here's the bit NOBODY films",
  headline: 'Doors are open. 🔥', subline: OPEN,
  preview: "Spoiler: it's never the code.",
  text: `Hey {{{FIRST_NAME|there}}},

I've built and sold 5 SaaS companies. Not one of them won on code. Every single one won on outreach, pricing and onboarding.

Join as a founding member: ${JOIN_URL}

- Comb: 200+ customers paying upfront, then sold
- Response AI: 400+ paying customers, six figures, then sold
- Seer: 0 signups in 30 days, then 65 trials in ONE week after a single onboarding change

That's the part YouTube skips, so that's exactly what I'm filming. I'm building a brand-new SaaS to $10K a month, live, in front of members, and you build yours right alongside it.

$49 a month until 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e3 = mk(3, 'whats-inside', "what's inside", 'Wed 16 Dec, 17:00 UK', {
  subject: "Here's EVERYTHING you get (it's a LOT)",
  headline: 'Doors are open. 👀', subline: OPEN,
  preview: 'Type "plumbers in the UK with a mobile" into Claude. Get the CSV.',
  text: `Hey {{{FIRST_NAME|there}}},

People keep asking what's actually inside. Here it is, all for $49 a month until 31 December.

See it for yourself: ${JOIN_URL}

- 40+ lessons, from idea to your first 10 paying customers
- Live calls with me every Monday, Wednesday and Friday at 3pm UK
- A live workshop every Tuesday: churn, getting customers, finding ideas
- Nearly 10M B2B leads. Ask Claude for "plumbers in the UK with a mobile" and get the CSV in seconds
- 20+ apps to clone, with PRDs and code
- 75+ design systems, so your app looks premium from day one
- A monthly "First Customer" challenge, with prizes

First 100 members only. After 31 December it's $99.

Olly

P.S. No idea what to build? Reply and I'll point you at one.

${footerText}`,
})

const e4 = mk(4, 'leads-in-claude', 'leads in Claude', 'Thu 17 Dec, 17:00 UK', {
  subject: '200 plumbers in 10 SECONDS',
  headline: 'Doors are open. ⚡', subline: OPEN,
  preview: 'The part of getting customers everyone hates, gone.',
  text: `Hey {{{FIRST_NAME|there}}},

The hardest part of getting your first customers isn't the pitch. It's finding the people to pitch. So I fixed it.

Get access as a founding member: ${JOIN_URL}

Members connect our lead database to Claude and just ask:

"Find me 200 plumbers in the UK with a mobile number."

Ten seconds later: a list, then a CSV with names, companies, emails and mobiles. Nearly 10M B2B leads across the UK, Europe and the US.

No scraping tools. No $300-a-month data subscriptions. It's included.

$49 a month until 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e5 = mk(5, 'objections', 'objections', 'Fri 18 Dec, 17:00 UK', {
  subject: '"I can\'t code" and 3 other excuses (BUSTED)',
  headline: 'Doors are open until 31 December. ⏳', subline: OPEN,
  preview: 'Straight answers. Then a 30-day guarantee. Zero risk.',
  text: `Hey {{{FIRST_NAME|there}}},

The four things that stop people, and why they shouldn't stop you. Join, and if it's not for you, email me within 30 days for a full refund. Zero risk.

Lock in $49 a month: ${JOIN_URL}

"I can't code." You don't need to. Every step gives you the exact prompt to paste into Claude Code.

"I don't have time." Calls are recorded. Members do outreach before work and build in the evenings.

"I don't have an idea." Week 1 finds you one. Or clone one of 20+ proven apps.

"I never finish courses." This isn't a course you watch alone. It's live calls three times a week plus a Tuesday workshop, and I'll be asking for your numbers.

$49 a month until 23:59 UK on 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e6 = mk(6, 'response-ai', 'Response AI story', 'Sun 20 Dec, 17:00 UK', {
  subject: 'How Response AI hit 400+ PAYING customers',
  headline: 'Doors are open. 📈', subline: OPEN,
  preview: 'Six figures, 400+ customers, then an exit.',
  text: `Hey {{{FIRST_NAME|there}}},

Response AI went to six figures and 400+ paying customers, and then I sold it. Not because the code was clever. Because I got three boring things right.

Learn the exact playbook: ${JOIN_URL}

- Outreach every day, to a tight list of people with the problem
- A free trial instead of a demo call, which doubled conversion
- Onboarding that got people to the "aha" in minutes, not days

That's the playbook inside the community, step by step, with me on live calls to keep you honest.

$49 a month until 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e7 = mk(7, 'what-to-build', 'what to build', 'Tue 22 Dec, 17:00 UK', {
  subject: "Don't know what to build? STEAL one of these",
  headline: 'Doors are open. 💡', subline: OPEN,
  preview: '20+ apps with the PRD and code, ready to clone.',
  text: `Hey {{{FIRST_NAME|there}}},

"I don't have an idea" is the number one reason people never start. So inside, you don't need one.

Pick your app: ${JOIN_URL}

There are 20+ proven B2B apps ready to clone, each with a PRD and the code. Pick one, make it yours for a niche, and you're building on day one.

Want your own idea instead? Week 1 and the Tuesday workshops walk you through finding one people will actually pay for.

$49 a month until 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e8 = mk(8, 'christmas', 'Christmas', 'Wed 23 Dec, 17:00 UK', {
  subject: 'The BEST present you could give yourself this year',
  headline: 'Doors are open. 🎄', subline: OPEN,
  preview: 'Start 2027 with an app, not another resolution.',
  text: `Hey {{{FIRST_NAME|there}}},

Most people will spend the next week saying "next year I'll finally build something". You could start 2027 with it already underway.

Give yourself the head start: ${JOIN_URL}

Join now and you'll have the lessons, the clone library and the leads ready to go over the holidays, then live calls from the first week of January.

$49 a month, locked in, for the first 100 members. Doors close 31 December.

Merry Christmas,
Olly

${footerText}`,
})

const e9 = mk(9, '2027-plan', '2027 plan', 'Sat 26 Dec, 17:00 UK', {
  subject: 'Your 2027 PLAN (in 4 lines)',
  headline: 'Doors are open. 🗓️', subline: OPEN,
  preview: 'January: build. February: first customer.',
  text: `Hey {{{FIRST_NAME|there}}},

Here's a simple plan for 2027:

- January: pick an idea and build it with Claude Code
- February: land your first paying customer
- March: get to 10 paying customers
- By the summer: a real, growing monthly income

That's exactly the path the community is built around. Join before 31 December and you lock in the founding price for the whole year and beyond.

Start your 2027 plan: ${JOIN_URL}

Olly

${footerText}`,
})

const e10 = mk(10, 'faq', 'FAQ', 'Sun 27 Dec, 17:00 UK', {
  subject: 'Your questions, ANSWERED',
  headline: 'Doors are open. ❓', subline: OPEN,
  preview: 'Price, calls, refunds, coding. All of it.',
  text: `Hey {{{FIRST_NAME|there}}},

The questions I keep getting, answered quickly.

Join here: ${JOIN_URL}

Does the $49 price go up later? No. It's locked in for as long as you stay.

When are the calls? Monday, Wednesday and Friday at 3pm UK, plus a workshop every Tuesday. All recorded.

Do I need to code? No. You build with Claude Code, and every step gives you the prompt.

What if it's not for me? Email me within 30 days for a full refund.

How long is it open? Until 23:59 UK on 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e11 = mk(11, '4-days-left', '4 days left', 'Mon 28 Dec, 17:00 UK', {
  subject: '4 DAYS LEFT at $49',
  headline: '4 days left. ⏳', subline: OPEN,
  preview: 'Then it doubles to $99.',
  text: `Hey {{{FIRST_NAME|there}}},

Quick one. The founding price closes in 4 days, at 23:59 UK on 31 December. After that it's $99 a month.

Lock in $49 a month: ${JOIN_URL}

Same community, same calls, same leads. Half the price, for as long as you stay. First 100 members only.

Olly

${footerText}`,
})

const e12 = mk(12, 'inside-a-workshop', 'inside a workshop', 'Tue 29 Dec, 17:00 UK', {
  subject: "What REALLY happens on a Tuesday workshop",
  headline: 'Doors are open. 🎙️', subline: OPEN,
  preview: 'Churn, customers, ideas. Live, with your numbers.',
  text: `Hey {{{FIRST_NAME|there}}},

Every Tuesday we run a live workshop on one thing that actually moves revenue: churn, getting customers, or finding ideas.

Join before the price goes up: ${JOIN_URL}

You bring your numbers, we work through them live, and you leave with one thing to do that week. Then Monday, Wednesday and Friday at 3pm UK, there are live calls to keep you moving.

It's the opposite of watching a course alone.

$49 a month until 31 December, for the first 100 members only.

Olly

${footerText}`,
})

const e13 = mk(13, 'closes-tomorrow', 'closes tomorrow', 'Wed 30 Dec, 17:00 UK', {
  subject: 'Doors CLOSE TOMORROW',
  headline: 'Doors close tomorrow. ⏰', subline: OPEN,
  preview: '$49 a month ends at 23:59 UK on 31 December.',
  text: `Hey {{{FIRST_NAME|there}}},

Tomorrow at 23:59 UK the founding price is gone. $49 a month becomes $99, and it won't come back.

Get in at $49: ${JOIN_URL}

If you've been meaning to join, do it today so it's done. You're covered by the 30-day money-back guarantee either way.

Olly

${footerText}`,
})

const e14 = mk(14, 'closes-tonight', 'closes tonight', 'Thu 31 Dec, 17:00 UK', {
  subject: '⏰ Founding price ENDS TONIGHT',
  headline: 'Doors close tonight. ⏰',
  subline: '31 December: $49 a month becomes $99 at 23:59 UK',
  preview: '$49 becomes $99 at midnight. This is it.',
  text: `Hey {{{FIRST_NAME|there}}},

This is it. The founding price closes at 23:59 UK tonight.

Lock in $49 a month now: ${JOIN_URL}

- Today: $49 a month, locked in for good
- Tomorrow: $99 a month

Same membership at half the price. 30-day money-back guarantee. First 100 members only.

Olly

${footerText}`,
})

const e15 = mk(15, 'last-call', 'last call', 'Thu 31 Dec, 22:00 UK', {
  subject: '🚨 2 HOURS LEFT',
  headline: 'Last call. 2 hours left. 🚨',
  subline: '31 December: $49 a month becomes $99 at 23:59 UK',
  preview: "Then it's $99 a month. For good.",
  text: `{{{FIRST_NAME|Hi}}},

2 hours left. At 23:59 UK the price goes to $99 a month, and the founding price is gone for good.

Join for $49 a month: ${JOIN_URL}

If you've been on the fence, this is your moment.

See you inside,
Olly

P.S. This is the last launch email. You'll still get my videos.

${footerText}`,
})

export const LAUNCH_EMAILS = [e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12, e13, e14, e15].map((e) => ({ ...e, html: shell(e), text: `${e.headline.toUpperCase()}\n${e.subline}\n\n${e.text}` }))
