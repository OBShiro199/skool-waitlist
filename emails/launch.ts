import { offer, usd } from '../content/offer'

// The 5-day waitlist launch sequence (6 emails), 27 to 31 December 2026: founding price closes
// 23:59 UK on 31 December. Minimal, personal-email HTML in the house type (emails/confirmation.ts
// colours and font), built from the plain-text version so the two always match. scripts/launch-drafts.ts renders previews and
// creates them as Resend broadcast drafts; nothing here sends anything.
//
// Personalisation uses Resend broadcast variables: {{{FIRST_NAME|there}}} and
// {{{RESEND_UNSUBSCRIBE_URL}}}. Square-bracket placeholders are highlighted yellow and must be
// filled before scheduling: 31 December, [X] spots left, [27] lessons live, [POSTAL ADDRESS].

/** Where every "join" button goes. Change it here if the join link is different. */
export const JOIN_URL = offer.skoolUrl

const c = {
  ink: '#08090a', body: '#3c4149', muted: '#62666d', faint: '#8a8f98', hairline: '#e6e6e9', divider: '#efeff1',
  blue: '#5f86e0', blueSoft: '#f1f5fd', blueEdge: '#c4d4f5', success: '#27a644',
}
const font = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

// ───────────────────────────── minimal renderer ─────────────────────────────
// Deliverability first: the HTML is the plain-text email, set in the house type. No card, no
// boxes, no images, one plain link. Bullets ("- ") become a list; "Label: URL" becomes the link;
// [PLACEHOLDERS] are highlighted yellow so none slips through unfilled.

type Email = { key: string; name: string; day: string; sendAt: string; subject: string; preview: string; text: string }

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
      out.push(`<p style="margin:0 0 18px;"><a href="${link[2]}" style="color:${c.blue};font-weight:500;">${inline(link[1])} &rarr;</a></p>`)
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
  const [body, footer] = e.text.split(FOOTER_SPLIT)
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
${bodyHtml(body.trim())}
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid ${c.divider};font-size:12px;line-height:18px;color:${c.faint};">
You&rsquo;re getting this because you joined the waitlist at buildsoftwaresolo.com. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.faint};">Unsubscribe</a>.<br>
${inline(footer.trim().split('\n').pop() ?? '')}
</p>
</div>
</body>
</html>`
}

// ───────────────────────────── the six emails ─────────────────────────────


const FOOTER_SPLIT = '\n\n--\n'
const footerText = `--
You're getting this because you joined the waitlist at buildsoftwaresolo.com.
Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}
Build Software Solo, [POSTAL ADDRESS]`

const day1: Email = {
  key: 'day-1', name: 'Launch Day 1: doors open', day: 'Day 1', sendAt: '10:00 UK',
  subject: 'Doors are open (founding price inside)',
  preview: '$49 a month, locked for as long as you stay. First 100 only.',
  text: `Hey {{{FIRST_NAME|there}}},

You joined the waitlist, so you get in first. Doors to ${offer.name} are open now.

Here's the deal for founding members:
- $49 a month instead of $99, or $397 a year instead of $776
- Locked at that price for as long as you stay
- Only for the first 100 people, and only until 23:59 UK on 31 December

After that it goes to $99 a month for everyone.

What you get the moment you join:
- A live call with me every weekday at 5pm UK. Bring your app, your numbers and your questions
- The course: [27] of the 40 lessons are live, from finding an idea to your first 10 paying customers, plus 20+ hours of private lessons that aren't on my YouTube channel
- Nearly 10M verified B2B leads, and a Claude connector that finds and exports them whenever you ask
- 20+ production-grade apps ready to clone, each with the PRDs and code files
- My cold email and outreach scripts, the ones behind 500+ clients
- A monthly "First Customer" challenge, with prizes
- Unlimited DM access to me, for as long as you're a member
- A front-row seat while I build a brand new SaaS to $10K a month, every cold email and sales call included

You don't need to know how to code. Most of the course is about getting customers, because that's where most apps die.

And if it's not for you, email me within 30 days and you get every penny back.

Claim your founding spot: ${JOIN_URL}

See you inside,
Olly

P.S. Reply and tell me what you're building, or what's stopping you. I read every one.

${footerText}`,
}

const day2: Email = {
  key: 'day-2', name: 'Launch Day 2: the story', day: 'Day 2', sendAt: '10:00 UK',
  subject: "5 SaaS exits later, here's the bit nobody films",
  preview: "It's never the code.",
  text: `Hey {{{FIRST_NAME|there}}},

Before I built anything, I was an SDR. Cold calls, cold emails and a quota every month. Most days the connection rates were bad and getting enough dials in was a grind.

That job taught me the thing that every SaaS I've built since has proven: the app is the easy part. Getting strangers to pay for it is the hard part.

Since then I've built and sold 5 SaaS companies, landed 500+ clients with cold outreach, and taught 33k+ builders on YouTube and 1,000 private clients.

A few examples:
- Comb showed you startup leads the moment you logged in. I got it to 200+ customers paying upfront, and I sold it.
- Response AI, which I co-founded and sold, needed a 40-minute setup and we charged upfront. Churn was brutal. We switched to a free trial and rebuilt onboarding, and conversion doubled.
- Seer got 0 signups in its first 30 days. I changed one thing, how people started, and it got 65 trials the next week.

None of those wins came from better code. They came from outreach, pricing and onboarding, and that's what most YouTube tutorials skip, because it's not fun to film.

So that's what I'm filming.

Inside the community I'm building a brand new SaaS from $0 to $10K a month, in front of members. Every cold email, every sales call, every ad and every churned customer I try to save. You'll see what works and what doesn't, while it happens.

And you build yours alongside it, with the course, the leads and a live call with me every weekday.

Founding price is still $49 a month, until 23:59 UK on 31 December or until the 100 spots go. [X] are left right now.

Join as a founding member: ${JOIN_URL}

Olly

${footerText}`,
}


const day3: Email = {
  key: 'day-3', name: "Launch Day 3: what's inside", day: 'Day 3', sendAt: '10:00 UK',
  subject: "What's actually inside (screenshots)",
  preview: 'Type "plumbers in the UK with a mobile" and get the CSV.',
  text: `Hey {{{FIRST_NAME|there}}},

Yesterday was the why. Today is what you actually get, because "community" can mean anything.

1. Leads, inside Claude. There are nearly 10M verified B2B leads in the Vault. You can also connect them to Claude and ask in plain English. I typed "find me plumbers in the UK with a mobile number" and got 270 matches and a CSV of 50 in one message.

2. The course. [27] lessons are live, with new ones every week. Week 3 alone takes you from an empty list to your first 10 paying customers: lead lists, cold email setup, the cold email template that booked me 4 to 6 meetings a week, DMs, cold calling and closing on the call.

3. 20+ apps to clone. A CRM with a dialler built in, an AI help desk, a cold email tool, a proposal builder and more. They're production-grade builds with the PRDs and code files, a launch template, and the price you could charge.

4. 75+ design systems. So your app stops looking like every other AI-built app.

5. Me, every weekday. A live call at 5pm UK, Monday to Friday. Every post in the community gets an answer within 24 hours, and you get unlimited DM access to me.

6. 20+ hours of private lessons. These aren't on my YouTube channel, along with my code templates, scripts and playbooks.

7. A monthly "First Customer" challenge. First to land a paying customer that month wins a prize.

That's $49 a month while you're a founding member. It goes to $99 after 31 December, and [X] of the 100 founding spots are left.

See it for yourself: ${JOIN_URL}

Olly

P.S. Not sure which app to build? Reply with what you're into and who you know, and I'll point you at one.

${footerText}`,
}


const day4: Email = {
  key: 'day-4', name: 'Launch Day 4: objections', day: 'Day 4', sendAt: '10:00 UK',
  subject: '"I can\'t code" and 3 other reasons people wait',
  preview: 'Straight answers, then a 30-day guarantee.',
  text: `Hey {{{FIRST_NAME|there}}},

When someone's on the waitlist and hasn't joined, it's usually one of these four. Here are straight answers.

"I can't code." You don't need to. Every build step gives you the exact prompt to paste into Claude Code. Most of the course isn't about code anyway. It's about finding customers, because that's where most apps die.

"I don't have time." The calls are recorded, so you can watch them later. Members with day jobs do the outreach before work and build in the evenings. Week 3 has a schedule for exactly that.

"I don't have an idea yet." Good. Week 1 is finding and testing one, and there are 20 apps you can clone if you'd rather skip ahead. Pick one this week and you can switch later.

"I've bought courses before and didn't finish them." That's fair, and it's why this isn't just a course. It's a live call every weekday, and me answering every post within 24 hours. It's hard to drift when someone's asking for your numbers on Friday.

One member, Edward, posted this in the community after a couple of weeks: "The prd alone has changed my app build my stuff it's insane."

And if you join and it's not for you, email me within 30 days and you get your money back. No forms, no hoops.

Founding price is $49 a month until 23:59 UK tomorrow. [X] spots left.

Join before the price goes up: ${JOIN_URL}

Olly

P.S. Got a reason that's not on this list? Hit reply. I'll answer it straight, even if the answer is "this isn't for you yet".

${footerText}`,
}


const day5am: Email = {
  key: 'day-5-morning', name: 'Launch Day 5 morning: closes tonight', day: 'Day 5', sendAt: '10:00 UK',
  subject: 'Founding price ends tonight',
  preview: '$49 becomes $99 at 23:59 UK.',
  text: `Hey {{{FIRST_NAME|there}}},

Quick one. The founding price closes at 23:59 UK tonight.

- Join today: $49 a month or $397 a year, locked for as long as you stay
- Join tomorrow: $99 a month or $776 a year

Over a year that's $600 difference on monthly, for exactly the same membership.

Here's everything you get, one more time:
- A live call with me every weekday at 5pm UK
- The course, plus 20+ hours of private lessons
- Nearly 10M verified B2B leads, with a Claude connector to pull them
- 20+ production-grade apps ready to clone
- My cold email and outreach scripts
- The monthly "First Customer" challenge
- Unlimited DM access to me
- A front-row seat while I build a new SaaS to $10K a month
- 30-day money-back guarantee

[X] of the 100 founding spots are left.

Lock in $49 a month: ${JOIN_URL}

Olly

${footerText}`,
}

const day5pm: Email = {
  key: 'day-5-evening', name: 'Launch Day 5 evening: last call', day: 'Day 5', sendAt: '19:00 UK',
  subject: '5 hours left',
  preview: "Then it's $99 a month.",
  text: `{{{FIRST_NAME|Hi}}},

The founding price closes at 23:59 UK tonight, about 5 hours from now.

After that it's $99 a month, and I won't reopen it.

If you've been meaning to start building something people pay for, this is the cheapest it'll ever be, and you've got 30 days to change your mind.

Join for $49 a month: ${JOIN_URL}

Olly

P.S. This is the last email about the launch. If it's not the right time, no hard feelings. You'll still get my new videos.

${footerText}`,
}

export const LAUNCH_EMAILS = [day1, day2, day3, day4, day5am, day5pm].map((e) => ({ ...e, html: shell(e) }))
