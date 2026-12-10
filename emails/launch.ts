import { offer, usd } from '../content/offer'

// The 5-day waitlist launch sequence (6 emails), in the same Quiet Precision design as the
// confirmation email (emails/confirmation.ts). scripts/launch-drafts.ts renders previews and
// creates them as Resend broadcast drafts; nothing here sends anything.
//
// Personalisation uses Resend broadcast variables: {{{FIRST_NAME|there}}} and
// {{{RESEND_UNSUBSCRIBE_URL}}}. Square-bracket placeholders are highlighted yellow and must be
// filled before scheduling: [DAY 5 DATE], [X] spots left, [27] lessons live, [POSTAL ADDRESS].

const SITE = 'https://buildsoftwaresolo.com'
/** Where every "join" button goes. Change it here if the join link is different. */
export const JOIN_URL = offer.skoolUrl
const SCREENSHOT = `${SITE}/email/leads-in-claude.jpg`

const c = {
  ink: '#08090a', body: '#3c4149', muted: '#62666d', faint: '#8a8f98', hairline: '#e6e6e9', divider: '#efeff1',
  blue: '#5f86e0', blueSoft: '#f1f5fd', blueEdge: '#c4d4f5', success: '#27a644',
}
const font = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
const NAME = '{{{FIRST_NAME|there}}}'

// ───────────────────────────── building blocks ─────────────────────────────

/** A placeholder to fill before sending: yellow in the HTML, kept in brackets in the text. */
const fill = (s: string) => `<span style="background:#fff3bf;color:#7a5600;padding:0 3px;border-radius:3px;font-weight:500;">[${s}]</span>`
const P = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:26px;color:${c.body};${extra}">${html}</p>`
const B = (s: string) => `<strong style="color:${c.ink};font-weight:500;">${s}</strong>`
const check = `<span style="display:inline-block;width:16px;color:${c.success};font-weight:600">&#10003;</span>`
const list = (items: string[], label?: string) => `
    <tr><td style="padding:22px 28px 0;">
      ${label ? `<p style="margin:0 0 10px;font-size:13px;line-height:18px;color:${c.faint};">${label}</p>` : ''}
      ${items.map((b) => `<p style="margin:0;padding:9px 0;border-top:1px solid ${c.divider};font-size:14px;line-height:22px;color:${c.body};">${check}&nbsp; ${b}</p>`).join('\n      ')}
    </td></tr>`
const section = (html: string, pad = '22px 28px 0') => `\n    <tr><td style="padding:${pad};">${html}</td></tr>`
const priceBox = (note: string) => section(`
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.blueSoft};border:1px solid ${c.blueEdge};border-radius:6px;">
      <tr><td style="padding:16px 18px;">
        <p style="margin:0;font-size:13px;line-height:18px;color:${c.muted};">Founding price</p>
        <p style="margin:4px 0 0;font-size:24px;line-height:32px;letter-spacing:-0.03em;font-weight:500;color:${c.ink};">
          ${usd(offer.foundingMonthly)}<span style="font-size:14px;color:${c.muted};font-weight:400;"> / month</span>
          <span style="font-size:14px;color:${c.faint};font-weight:400;">&nbsp;or ${usd(offer.foundingAnnual)}/year</span>
        </p>
        <p style="margin:4px 0 0;font-size:13px;line-height:18px;color:${c.muted};">${note}</p>
      </td></tr>
      </table>`)
const button = (label: string) => `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;">
      <tr><td style="border:1px solid ${c.ink};border-radius:6px;background:${c.ink};">
        <a href="${JOIN_URL}" style="display:inline-block;padding:12px 20px;font-size:15px;font-weight:500;color:#ffffff;text-decoration:none;font-family:${font};">${label} &rarr;</a>
      </td></tr>
      </table>`
const signoff = (ps?: string) =>
  section(`${P(`${offer.host}`, `color:${c.ink};margin-top:18px;`)}${ps ? P(`<span style="color:${c.muted};">P.S. ${ps}</span>`, 'font-size:15px;line-height:24px;') : ''}`, '0 28px 28px')

type Email = {
  key: string
  name: string
  day: string
  sendAt: string
  subject: string
  preview: string
  eyebrow: string
  rows: string
  text: string
}

function shell(e: Omit<Email, 'text'>) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${e.subject}</title>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e.preview}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:${font};">

  <tr><td style="padding:0 0 20px;font-size:14px;font-weight:500;color:${c.ink};letter-spacing:-0.011em;">
    <span style="color:${c.blue};">&#9679;</span>&nbsp; ${offer.name}
  </td></tr>

  <tr><td style="border:1px solid ${c.hairline};padding:0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="padding:28px 28px 0;">
      <p style="margin:0;font-size:13px;line-height:18px;color:${c.blue};font-weight:500;">${e.eyebrow}</p>
    </td></tr>${e.rows}
    </table>
  </td></tr>

  <tr><td style="padding:20px 4px 0;font-size:12px;line-height:18px;color:${c.faint};">
    You&rsquo;re getting this because you joined the waitlist at <a href="${SITE}" style="color:${c.faint};">buildsoftwaresolo.com</a>.
    <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.faint};">Unsubscribe</a>.<br>
    Build Software Solo, ${fill('POSTAL ADDRESS')}
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`
}

const footerText = `You're getting this because you joined the waitlist at buildsoftwaresolo.com.
Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}
Build Software Solo, [POSTAL ADDRESS]`

// ───────────────────────────── the six emails ─────────────────────────────

const includedDay1 = [
  `A live call with me ${B(`every weekday at ${offer.callTime}`)}. Bring your app, your numbers and your questions`,
  `The course: ${fill('27')} of the 40 lessons are live, from finding an idea to your first 10 paying customers, plus 20+ hours of private lessons that aren&rsquo;t on my YouTube channel`,
  `${B('Nearly 10M verified B2B leads')}, and a Claude connector that finds and exports them whenever you ask`,
  `20+ production-grade apps ready to clone, each with the PRDs and code files`,
  `My cold email and outreach scripts, the ones behind ${offer.clients}+ clients`,
  `A monthly &ldquo;First Customer&rdquo; challenge, with prizes`,
  `Unlimited DM access to me, for as long as you&rsquo;re a member`,
  `A front-row seat while I build a brand new SaaS to $10K a month, every cold email and sales call included`,
]

const day1: Email = {
  key: 'day-1', name: 'Launch Day 1: doors open', day: 'Day 1', sendAt: '10:00 UK',
  subject: 'Doors are open (founding price inside)',
  preview: '$49 a month, locked for as long as you stay. First 100 only.',
  eyebrow: '&#9679;&nbsp; Doors are open',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">You&rsquo;re in first.</h1>
      ${P(`Hey ${NAME},`)}
      ${P(`You joined the waitlist, so you get in first. Doors to ${B(offer.name)} are open now.`)}`, '0 28px 0') +
    priceBox(`<s>${usd(offer.monthlyPrice)}/month</s> or <s>${usd(offer.annualPrice)}/year</s> after launch &middot; locked for as long as you stay &middot; first ${offer.foundingSeats} only, until 23:59 UK on ${fill('DAY 5 DATE')}`) +
    list(includedDay1, 'What you get the moment you join') +
    section(`${P(`You don&rsquo;t need to know how to code. Most of the course is about getting customers, because that&rsquo;s where most apps die.`, 'margin-top:0;')}
      ${P(`And if it&rsquo;s not for you, email me within 30 days and you get every penny back.`)}
      ${button('Claim your founding spot')}`) +
    signoff('Reply and tell me what you&rsquo;re building, or what&rsquo;s stopping you. I read every one.'),
  text: `Hey {{{FIRST_NAME|there}}},

You joined the waitlist, so you get in first. Doors to ${offer.name} are open now.

Here's the deal for founding members:
- $49 a month instead of $99, or $397 a year instead of $776
- Locked at that price for as long as you stay
- Only for the first 100 people, and only until 23:59 UK on [DAY 5 DATE]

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
  eyebrow: 'The bit nobody films',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">It&rsquo;s never the code.</h1>
      ${P(`Hey ${NAME},`)}
      ${P(`Before I built anything, I was an SDR. Cold calls, cold emails and a quota every month. Most days the connection rates were bad and getting enough dials in was a grind.`)}
      ${P(`That job taught me the thing that every SaaS I&rsquo;ve built since has proven: ${B('the app is the easy part. Getting strangers to pay for it is the hard part.')}`)}
      ${P(`Since then I&rsquo;ve built and sold 5 SaaS companies, landed 500+ clients with cold outreach, and taught 33k+ builders on YouTube and 1,000 private clients.`)}`, '0 28px 0') +
    list(
      [
        `${B('Comb')} showed you startup leads the moment you logged in. I got it to 200+ customers paying upfront, and I sold it.`,
        `${B('Response AI')}, which I co-founded and sold, needed a 40-minute setup and we charged upfront. Churn was brutal. We switched to a free trial and rebuilt onboarding, and conversion doubled.`,
        `${B('Seer')} got 0 signups in its first 30 days. I changed one thing, how people started, and it got 65 trials the next week.`,
      ],
      'A few examples',
    ) +
    section(`${P(`None of those wins came from better code. They came from outreach, pricing and onboarding, and that&rsquo;s what most YouTube tutorials skip, because it&rsquo;s not fun to film.`, 'margin-top:0;')}
      ${P(B('So that&rsquo;s what I&rsquo;m filming.'))}
      ${P(`Inside the community I&rsquo;m building a brand new SaaS from $0 to $10K a month, in front of members. Every cold email, every sales call, every ad and every churned customer I try to save. You&rsquo;ll see what works and what doesn&rsquo;t, while it happens.`)}
      ${P(`And you build yours alongside it, with the course, the leads and a live call with me every weekday.`)}`) +
    priceBox(`Until 23:59 UK on ${fill('DAY 5 DATE')} or until the ${offer.foundingSeats} spots go &middot; ${fill('X')} left right now`) +
    section(button('Join as a founding member'), '0 28px 0') +
    signoff(),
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

Founding price is still $49 a month, until 23:59 UK on [DAY 5 DATE] or until the 100 spots go. [X] are left right now.

Join as a founding member: ${JOIN_URL}

Olly

${footerText}`,
}

const num = (n: number, title: string, body: string) =>
  `<p style="margin:0;padding:14px 0;border-top:1px solid ${c.divider};font-size:15px;line-height:24px;color:${c.body};"><span style="display:inline-block;min-width:22px;color:${c.blue};font-weight:600;">${n}.</span>${B(title)} ${body}</p>`

const day3: Email = {
  key: 'day-3', name: "Launch Day 3: what's inside", day: 'Day 3', sendAt: '10:00 UK',
  subject: "What's actually inside (screenshots)",
  preview: 'Type "plumbers in the UK with a mobile" and get the CSV.',
  eyebrow: 'What&rsquo;s inside',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">What you actually get.</h1>
      ${P(`Hey ${NAME},`)}
      ${P(`Yesterday was the why. Today is what you actually get, because &ldquo;community&rdquo; can mean anything.`)}`, '0 28px 0') +
    section(`
      ${num(1, 'Leads, inside Claude.', 'There are nearly 10M verified B2B leads in the Vault. You can also connect them to Claude and ask in plain English. I typed &ldquo;find me plumbers in the UK with a mobile number&rdquo; and got 270 matches and a CSV of 50 in one message.')}
      <img src="${SCREENSHOT}" width="504" alt="Claude finding 270 UK plumbers with a mobile number using the BPA Leads connector" style="display:block;width:100%;max-width:504px;height:auto;margin:4px 0 14px;border:1px solid ${c.hairline};border-radius:6px;">
      ${num(2, 'The course.', `${fill('27')} lessons are live, with new ones every week. Week 3 alone takes you from an empty list to your first 10 paying customers: lead lists, cold email setup, the cold email template that booked me 4 to 6 meetings a week, DMs, cold calling and closing on the call.`)}
      ${num(3, '20+ apps to clone.', 'A CRM with a dialler built in, an AI help desk, a cold email tool, a proposal builder and more. They&rsquo;re production-grade builds with the PRDs and code files, a launch template, and the price you could charge.')}
      ${num(4, '75+ design systems.', 'So your app stops looking like every other AI-built app.')}
      ${num(5, 'Me, every weekday.', `A live call at ${offer.callTime}, Monday to Friday. Every post in the community gets an answer within 24 hours, and you get unlimited DM access to me.`)}
      ${num(6, '20+ hours of private lessons.', 'These aren&rsquo;t on my YouTube channel, along with my code templates, scripts and playbooks.')}
      ${num(7, 'A monthly &ldquo;First Customer&rdquo; challenge.', 'First to land a paying customer that month wins a prize.')}`) +
    priceBox(`Goes to ${usd(offer.monthlyPrice)} after ${fill('DAY 5 DATE')} &middot; ${fill('X')} of the ${offer.foundingSeats} founding spots left`) +
    section(button('See it for yourself'), '0 28px 0') +
    signoff('Not sure which app to build? Reply with what you&rsquo;re into and who you know, and I&rsquo;ll point you at one.'),
  text: `Hey {{{FIRST_NAME|there}}},

Yesterday was the why. Today is what you actually get, because "community" can mean anything.

1. Leads, inside Claude. There are nearly 10M verified B2B leads in the Vault. You can also connect them to Claude and ask in plain English. I typed "find me plumbers in the UK with a mobile number" and got 270 matches and a CSV of 50 in one message.

2. The course. [27] lessons are live, with new ones every week. Week 3 alone takes you from an empty list to your first 10 paying customers: lead lists, cold email setup, the cold email template that booked me 4 to 6 meetings a week, DMs, cold calling and closing on the call.

3. 20+ apps to clone. A CRM with a dialler built in, an AI help desk, a cold email tool, a proposal builder and more. They're production-grade builds with the PRDs and code files, a launch template, and the price you could charge.

4. 75+ design systems. So your app stops looking like every other AI-built app.

5. Me, every weekday. A live call at 5pm UK, Monday to Friday. Every post in the community gets an answer within 24 hours, and you get unlimited DM access to me.

6. 20+ hours of private lessons. These aren't on my YouTube channel, along with my code templates, scripts and playbooks.

7. A monthly "First Customer" challenge. First to land a paying customer that month wins a prize.

That's $49 a month while you're a founding member. It goes to $99 after [DAY 5 DATE], and [X] of the 100 founding spots are left.

See it for yourself: ${JOIN_URL}

Olly

P.S. Not sure which app to build? Reply with what you're into and who you know, and I'll point you at one.

${footerText}`,
}

const qa = (q: string, a: string) =>
  `<div style="padding:14px 0;border-top:1px solid ${c.divider};"><p style="margin:0;font-size:16px;line-height:24px;color:${c.ink};font-weight:500;">&ldquo;${q}&rdquo;</p><p style="margin:6px 0 0;font-size:15px;line-height:24px;color:${c.body};">${a}</p></div>`

const day4: Email = {
  key: 'day-4', name: 'Launch Day 4: objections', day: 'Day 4', sendAt: '10:00 UK',
  subject: '"I can\'t code" and 3 other reasons people wait',
  preview: 'Straight answers, then a 30-day guarantee.',
  eyebrow: 'Straight answers',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">Four reasons people wait.</h1>
      ${P(`Hey ${NAME},`)}
      ${P(`When someone&rsquo;s on the waitlist and hasn&rsquo;t joined, it&rsquo;s usually one of these four. Here are straight answers.`)}`, '0 28px 0') +
    section(`
      ${qa('I can&rsquo;t code.', 'You don&rsquo;t need to. Every build step gives you the exact prompt to paste into Claude Code. Most of the course isn&rsquo;t about code anyway. It&rsquo;s about finding customers, because that&rsquo;s where most apps die.')}
      ${qa('I don&rsquo;t have time.', 'The calls are recorded, so you can watch them later. Members with day jobs do the outreach before work and build in the evenings. Week 3 has a schedule for exactly that.')}
      ${qa('I don&rsquo;t have an idea yet.', 'Good. Week 1 is finding and testing one, and there are 20 apps you can clone if you&rsquo;d rather skip ahead. Pick one this week and you can switch later.')}
      ${qa('I&rsquo;ve bought courses before and didn&rsquo;t finish them.', 'That&rsquo;s fair, and it&rsquo;s why this isn&rsquo;t just a course. It&rsquo;s a live call every weekday, and me answering every post within 24 hours. It&rsquo;s hard to drift when someone&rsquo;s asking for your numbers on Friday.')}`) +
    section(`
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-left:3px solid ${c.blueEdge};">
      <tr><td style="padding:4px 0 4px 16px;">
        <p style="margin:0;font-size:15px;line-height:24px;color:${c.body};font-style:italic;">&ldquo;The prd alone has changed my app build my stuff it&rsquo;s insane.&rdquo;</p>
        <p style="margin:6px 0 0;font-size:13px;line-height:18px;color:${c.muted};">Edward, member, after a couple of weeks</p>
      </td></tr>
      </table>
      ${P(`And if you join and it&rsquo;s not for you, email me within 30 days and you get your money back. No forms, no hoops.`)}`) +
    priceBox(`${usd(offer.foundingMonthly)} a month until 23:59 UK tomorrow &middot; ${fill('X')} spots left`) +
    section(button('Join before the price goes up'), '0 28px 0') +
    signoff('Got a reason that&rsquo;s not on this list? Hit reply. I&rsquo;ll answer it straight, even if the answer is &ldquo;this isn&rsquo;t for you yet&rdquo;.'),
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

const compare = section(`
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${c.hairline};border-radius:6px;">
      <tr>
        <td width="50%" style="padding:16px 18px;background:${c.blueSoft};border-right:1px solid ${c.blueEdge};vertical-align:top;">
          <p style="margin:0;font-size:13px;line-height:18px;color:${c.blue};font-weight:500;">Join today</p>
          <p style="margin:4px 0 0;font-size:24px;line-height:32px;letter-spacing:-0.03em;font-weight:500;color:${c.ink};">${usd(offer.foundingMonthly)}<span style="font-size:14px;color:${c.muted};font-weight:400;"> / month</span></p>
          <p style="margin:2px 0 0;font-size:13px;line-height:18px;color:${c.muted};">or ${usd(offer.foundingAnnual)}/year, locked for as long as you stay</p>
        </td>
        <td width="50%" style="padding:16px 18px;vertical-align:top;">
          <p style="margin:0;font-size:13px;line-height:18px;color:${c.faint};font-weight:500;">Join tomorrow</p>
          <p style="margin:4px 0 0;font-size:24px;line-height:32px;letter-spacing:-0.03em;font-weight:500;color:${c.faint};">${usd(offer.monthlyPrice)}<span style="font-size:14px;font-weight:400;"> / month</span></p>
          <p style="margin:2px 0 0;font-size:13px;line-height:18px;color:${c.faint};">or ${usd(offer.annualPrice)}/year</p>
        </td>
      </tr>
      </table>`)

const day5am: Email = {
  key: 'day-5-morning', name: 'Launch Day 5 morning: closes tonight', day: 'Day 5', sendAt: '10:00 UK',
  subject: 'Founding price ends tonight',
  preview: '$49 becomes $99 at 23:59 UK.',
  eyebrow: 'Closes at 23:59 UK tonight',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">Founding price ends tonight.</h1>
      ${P(`Hey ${NAME},`)}
      ${P(`Quick one. The founding price closes at ${B('23:59 UK tonight')}.`)}`, '0 28px 0') +
    compare +
    section(P(`Over a year that&rsquo;s ${B('$600 difference')} on monthly, for exactly the same membership.`, 'margin-top:0;')) +
    list(
      [
        `A live call with me every weekday at ${offer.callTime}`,
        'The course, plus 20+ hours of private lessons',
        'Nearly 10M verified B2B leads, with a Claude connector to pull them',
        '20+ production-grade apps ready to clone',
        'My cold email and outreach scripts',
        'The monthly &ldquo;First Customer&rdquo; challenge',
        'Unlimited DM access to me',
        'A front-row seat while I build a new SaaS to $10K a month',
        '30-day money-back guarantee',
      ],
      'Everything you get, one more time',
    ) +
    section(`${P(`${fill('X')} of the ${offer.foundingSeats} founding spots are left.`, 'margin-top:0;')}${button(`Lock in ${usd(offer.foundingMonthly)} a month`)}`) +
    signoff(),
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
  eyebrow: 'Last call &middot; about 5 hours left',
  rows:
    section(`<h1 style="margin:8px 0 0;font-size:30px;line-height:1.15;letter-spacing:-0.035em;font-weight:500;color:${c.ink};">5 hours left.</h1>
      ${P(`{{{FIRST_NAME|Hi}}},`)}
      ${P(`The founding price closes at ${B('23:59 UK tonight')}, about 5 hours from now.`)}
      ${P(`After that it&rsquo;s ${usd(offer.monthlyPrice)} a month, and I won&rsquo;t reopen it.`)}
      ${P(`If you&rsquo;ve been meaning to start building something people pay for, this is the cheapest it&rsquo;ll ever be, and you&rsquo;ve got 30 days to change your mind.`)}
      ${button(`Join for ${usd(offer.foundingMonthly)} a month`)}`, '0 28px 0') +
    signoff('This is the last email about the launch. If it&rsquo;s not the right time, no hard feelings. You&rsquo;ll still get my new videos.'),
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
