// The Instagram nurture: a free 15-lesson SaaS mini-course for instagram_leads (people who asked
// for the playbook on /book), one email every other day for 30 days. Same house design as the
// launch emails (emails/launch.ts): hero image, headline, subline, plain body, black link buttons.
// The Skool pitch sits mid-email and at the end of every lesson.

const JOIN_URL = 'https://www.buildsoftwaresolo.com/skool'
const HERO = 'https://www.buildsoftwaresolo.com/email/launch-hero.jpg'
const CLAUDE_LOGO = 'https://www.buildsoftwaresolo.com/logos/claude.png'

const c = { ink: '#08090a', body: '#3c4149', muted: '#62666d', faint: '#8a8f98', divider: '#efeff1' }
const font = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

export type NurtureEmail = { n: number; day: number; slug: string; subject: string; preview: string; headline: string; text: string }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// *italic* and **bold**, on escaped text
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, `<strong style="color:${c.ink};">$1</strong>`).replace(/\*(.+?)\*/g, '<em>$1</em>')

function bodyHtml(text: string) {
  const out: string[] = []
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n')
    const link = block.match(/^(.+): (https?:\/\/\S+)$/)
    if (lines[0].startsWith('PROMPT: ')) {
      // a copy-paste Claude prompt: first line names the job, the rest is the prompt
      const job = lines[0].slice(8)
      const prompt = lines.slice(1).map(esc).join('<br>')
      out.push(`<p style="margin:28px 0 10px;font-size:19px;line-height:26px;font-weight:600;letter-spacing:-0.015em;color:${c.ink};"><img src="${CLAUDE_LOGO}" width="18" height="18" alt="" style="display:inline-block;vertical-align:-2px;margin-right:8px;border:0;border-radius:4px;">Use this prompt to get ${esc(job)} done</p>
<p style="margin:0 0 8px;padding:14px 16px;background:#f5f5f4;border-radius:8px;color:${c.ink};">${prompt}</p>
<p style="margin:0 0 18px;font-size:14px;line-height:20px;color:${c.muted};">Paste it into Claude and fill in the brackets.</p>`)
    } else if (link) {
      out.push(`<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px;"><tr><td style="background:${c.ink};border-radius:8px;"><a href="${link[2]}" style="display:inline-block;padding:14px 22px;font-family:${font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">${inline(link[1])} &rarr;</a></td></tr></table>`)
    } else if (lines.length === 1 && /^\*\*[^*]+\*\*$/.test(block)) {
      // a line that is all bold is a section heading
      out.push(`<p style="margin:28px 0 10px;font-size:19px;line-height:26px;font-weight:600;letter-spacing:-0.015em;color:${c.ink};">${esc(block.slice(2, -2))}</p>`)
    } else if (lines.length === 1 && /^\*"[^*]+"\*$/.test(block)) {
      out.push(`<p style="margin:0 0 18px;padding:2px 0 2px 16px;border-left:3px solid ${c.ink};font-size:18px;line-height:28px;color:${c.ink};font-style:italic;">${esc(block.slice(1, -1))}</p>`)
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

const FOOTER = `--
Don't want these emails? Just reply "stop".
You're getting this because you asked for the free playbook on Instagram.`

export const nurtureText = (e: NurtureEmail) =>
  `${e.text.replace(/^PROMPT: (.+)$/gm, 'Use this prompt in Claude to get $1 done:')}\n\n${FOOTER}`

export function nurtureHtml(e: NurtureEmail) {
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
<p style="margin:6px 0 24px;font-size:15px;line-height:22px;color:${c.muted};">Lesson ${e.n} of 15 · Free SaaS mini-course</p>
${bodyHtml(e.text.trim())}
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid ${c.divider};font-size:12px;line-height:18px;color:${c.faint};">
Don&rsquo;t want these emails? Just reply &ldquo;stop&rdquo;.<br>
You&rsquo;re getting this because you asked for the free playbook on Instagram.
</p>
</div>
</body>
</html>`
}

// ───────────────────────────── the lessons ─────────────────────────────

const n2: NurtureEmail = {
  n: 2, day: 3, slug: 'copy-a-market',
  subject: 'Every Idea That Made Me Money, I COPIED',
  preview: 'The 60-minute way to find a SaaS idea people already pay for.',
  headline: 'Copy a market that already pays.',
  text: `Hey there,

Today's lesson is the ideas chapter of the playbook, cut down to 10 minutes.

*"Every single idea that's ever made me money, I copied."*

Want me to check your idea for you? I do it live every week inside my private community. You also get 10M+ verified B2B leads to test it on.

Join the private community: ${JOIN_URL}

PROMPT: your idea research
I've worked in [your industries]. List 10 B2B software tools businesses in those industries already pay $29+/month for. For each: the job it does, 2 real competitors with their prices, and one way I could rebuild it for a single niche. Then pick the 3 best ideas for a solo founder and tell me why.

**Why copy?**

A competitor with paying customers has already proved the market for you, on their own Stripe account. So you don't copy their product. You copy the market, then change one thing: the industry, the audience or the price.

No competitors usually means no buyers.

**Where to look for proof**

- Pricing pages with a $29+/month business plan
- Google "software for [industry]" and see who's running ads
- Meta Ad Library: the same ad live for months means it's making money
- G2 and Capterra reviews that mention a price

One warning: check recent revenue, not all-time. A clone can show $28K all-time and $9 last month. That market paid once, then moved on.

**Do this tonight**

- Pick 3 industries you know from past jobs
- Pick 4 jobs they pay for (missed calls, quotes, reviews, invoices)
- Check each pair for 2 signs of paying proof

"Missed-call booking for plumbers" beats "AI assistant for small businesses" every time.

Reply with the one you pick. I read every reply.

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n1: NurtureEmail = {
  n: 1, day: 1, slug: 'welcome',
  subject: 'Your First 30 Days: Idea to Paying Customers ☄️',
  preview: 'What the next 15 lessons cover, and the one thing to do today.',
  headline: 'Idea to paying customers in 30 days.',
  text: `Hey there,

You grabbed the playbook yesterday. Over the next 30 days I'll send you one short lesson every other day that turns it into action: find an idea, build it with AI, put it live and get your first customers.

*"Interest is fleeting, but a credit card is a commitment."*

If you'd rather do this with me than on your own, my private community is where I build alongside members every week. You get the full 40-lesson course and 10M+ verified B2B leads too.

Join the private community: ${JOIN_URL}

PROMPT: your unfair advantage mapped
Here's my background: [jobs you've had, industries you know, tools you've used, communities you're in]. List 5 industries where I understand the problems better than most software founders. For each, name 3 boring, repetitive jobs businesses there do every week that software could handle.

**Here's the plan**

- Days 1 to 7: find an idea people already pay for, and get money before you build
- Days 9 to 17: build it with Claude Code, Supabase, Stripe and Vercel
- Days 19 to 27: find leads, cold email them and close your first customers
- Day 29: how to grow it, and one day sell it

**Why this works**

I've built and sold 5 SaaS companies: Response AI, Comb, Seer, Paper and Capfern. 500+ businesses paid me across them. None of it needed a big team, funding or a clever idea. It needed a boring problem, a simple tool and a lot of outreach.

**Do this today**

Run the prompt above. Keep the list. Lesson 2 turns it into ideas that already make money.

Hit reply and tell me what you do now. I read every reply.

Olly

P.S. Inside the community you get weekly live calls with me, the 40-lesson course, 20+ apps to clone and unlimited DMs. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n3: NurtureEmail = {
  n: 3, day: 5, slug: 'validate',
  subject: '60 Waitlist Emails Mean Almost Nothing',
  preview: 'The only two signals that prove someone will pay.',
  headline: 'Only money or a signature counts.',
  text: `Hey there,

You've got an idea with paying competitors. Now prove that people will pay *you*, before you write a line of code.

*"Even after 100+ payments we didn't think we were validated."*

That's from my book, about Response AI. It went on to 300+ paying clients. If 100 payments left us unsure, 40 upvotes and a waitlist tell you very little.

Want me to sanity-check your idea live? That's what our weekly calls are for.

Join the private community: ${JOIN_URL}

PROMPT: your validation interviews planned
I'm validating a SaaS idea: [one sentence: who it's for and the job it does]. Write 8 interview questions that ask about past behaviour, not opinions (no "would you use this?"). Then write a 3-line DM I can send to [type of business] asking for 15 minutes.

**The signal ladder**

- Likes, praise, waitlist sign-ups: they cost nothing, so they count for nothing
- "I'd pay for that": still free to say, still nothing
- A second call or an intro to their boss: worth asking for
- A signed letter of intent with a price, a deposit or a paid founding plan: this counts

**The goal**

Get 3 businesses to pay or sign before you build. Under $100 a month? Ask for a founding plan paid up front. Higher than that? Ask for a refundable deposit or a paid pilot.

**Do this this week**

Have 10 conversations with your target buyers. Ask what the problem cost them last month. At the end of every call, ask for the next rung.

Reply and tell me how many calls you've booked.

Olly

P.S. Members get 10M+ verified B2B leads, so finding 10 people to talk to takes minutes, not days.

Join the community: ${JOIN_URL}`,
}

const n4: NurtureEmail = {
  n: 4, day: 7, slug: 'pre-sell',
  subject: 'Get Paid BEFORE You Build It',
  preview: 'How to send a founding offer people actually say yes to.',
  headline: 'Pre-sell it, then build it.',
  text: `Hey there,

The fastest way to know your idea works is to send someone a payment link before the app exists.

*"Train the monkey before you build its pedestal."*

Astro Teller said that about moonshots. For you, the pedestal is the app, which Claude Code can build in a week. The monkey is a payment.

Inside the community, members post their founding offers and I tear them apart (nicely) on our live calls.

Join the private community: ${JOIN_URL}

PROMPT: your founding offer written
Write a short founding offer email for [product] for [type of business]. The problem it solves: [their words from your calls]. Offer: [price] a month, locked for life for the first 10 customers, live on [date], with a full refund if I miss that date. Keep it under 120 words, plain text, and end by asking them to grab a spot.

**What goes in a founding offer**

- The problem, in their words, not yours
- What they get, and the date they get it
- A founding price, locked for as long as they stay
- A refund if you miss the date, so saying yes is safe
- A live Stripe payment link, not "let me know"

**Set yourself a kill line**

Write this down today: "If I have fewer than 3 payments or signed LOIs from 30 conversations in 21 days, I change the offer or drop the idea." It stops you spending months on something nobody wants.

**Do this tonight**

Send your founding offer to everyone who described the pain on a call.

Reply and tell me your price. I'll tell you if it's too low (it usually is).

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n5: NurtureEmail = {
  n: 5, day: 9, slug: 'setup',
  subject: 'The 5 Tools I Use to Build Every SaaS',
  preview: 'Set them up once, and the build week starts clean.',
  headline: 'Five tools, set up once.',
  text: `Hey there,

You've got an idea that people paid for. This week you build it, and it starts in an empty folder with five tools.

*"I spent most of it in the browser... configuring and gluing a monster."*

That's Andrej Karpathy on building an app with AI. The code was fast. The logins, keys and settings ate the time. So set them up once, before you start.

On our live calls I set this stack up from scratch with members watching, and I answer every question in the community within 24 hours.

Join the private community: ${JOIN_URL}

PROMPT: your build setup checked
I'm building a SaaS with Claude Code, GitHub, Supabase, Stripe and Vercel. Walk me through setting up each one for a new Next.js app, step by step, for someone who has never used a terminal. Tell me which keys go where, and which ones must never be committed to GitHub.

**One job per tool**

- **Claude Code** writes the code. You describe, it builds.
- **GitHub** stores it, so you can always roll back.
- **Supabase** handles logins and your database.
- **Stripe** takes the money.
- **Vercel** puts it live on the internet.

All of them have free plans while you build.

**Do this today**

Make an account on all five and connect each one to Claude Code. Then open an empty folder and ask Claude to create a blank Next.js app and push it to a private GitHub repo.

Reply "done" when it's live on a Vercel link. I'll send you the next step.

Olly

P.S. Members get 7 deep-dive guides on these exact tools, plus the codebases of my real apps.

Join the community: ${JOIN_URL}`,
}

const n6: NurtureEmail = {
  n: 6, day: 11, slug: 'plan',
  subject: '"Build Me a CRM for Gyms" Is a Terrible Prompt',
  preview: 'One page of plan beats one hundred prompts.',
  headline: 'Plan before you prompt.',
  text: `Hey there,

Claude Code will build whatever you describe. Describe something vague and you get a wide, shallow app that does 10 things badly.

*"Claude Code can rebuild an app from a good PRD. It can't rebuild a good PRD from the app."*

Want me to review your PRD before you build? Members post theirs and I go through them on our live calls.

Join the private community: ${JOIN_URL}

PROMPT: your PRD written
Interview me one question at a time to write a PRD.md for my SaaS. It's for [customer], who currently [workaround they use today]. The one core job is [verb + outcome]. Ask about the users, the one main screen, what it must do on day one and what is NOT in version 1. Then write the PRD in under one page.

**The four files**

- **PRD.md**: what you're building, and what you're not
- **SPEC.md**: the details Claude interviews out of you
- **PLAN.md**: the build order, with a check after every step
- **CLAUDE.md**: loads the PRD into every session, so Claude never starts blind

**The one-sentence test**

Write your core job like this: one customer, one verb, a time and the workaround you replace. "Help a plumber reply to every missed call within 60 seconds, instead of calling back at 6pm." If you can't write that sentence, you're not ready to build.

**Do this today**

Run the prompt, save PRD.md in your repo and cut anything your 3 founding customers didn't pay for.

Reply with your one sentence. I'll tell you if it's sharp enough.

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n7: NurtureEmail = {
  n: 7, day: 13, slug: 'build',
  subject: 'Build the ONE Screen They Paid For',
  preview: 'How to work with Claude Code without losing a week.',
  headline: 'Build one screen, then stop.',
  text: `Hey there,

Today you build the core feature: the one screen that does the job your customers paid for. Nothing else.

*"The build was the easy part."*

That's from a founder who built an all-in-one tool in under a week, listed it everywhere and got zero paying customers. Building is fast now. Building the right small thing is the skill.

Stuck on a bug at midnight? Members post it in the community and get an answer within 24 hours, 7 days a week.

Join the private community: ${JOIN_URL}

PROMPT: your first feature built
Read @PRD.md and @PLAN.md. Build only step 1 of the plan. Before writing code, tell me which files you'll create and why. After building, give me a 3-step check I can run myself in the browser to prove it works. Don't touch anything outside step 1.

**How I work with Claude Code**

- One step at a time, from PLAN.md, never "build the whole thing"
- Check every step yourself in the browser before moving on
- Commit to GitHub after every working step, so you can always go back
- When it goes wrong, paste the exact error, not "it's broken"
- Use /voice and talk it through like you would to a developer

**Ship ugly, then polish**

Your 3 founding customers want the job done, not animations. Make it work first. Design comes after someone uses it.

**Do this today**

Build step 1 and check it. Then step 2. Stop when the core job works end to end.

Reply with a screenshot of your first working screen.

Olly

P.S. Members get 20+ profitable apps to clone, each with the code, so you're never starting from nothing.

Join the community: ${JOIN_URL}`,
}

const n8: NurtureEmail = {
  n: 8, day: 15, slug: 'auth-data',
  subject: 'Logins, Data and Security in One Afternoon',
  preview: 'Supabase does the hard part. Here is the one check you cannot skip.',
  headline: 'Logins and data, done safely.',
  text: `Hey there,

Your core screen works on your laptop. Now give each customer their own login and their own private data. Supabase does most of it for you.

*"Every private table must print []."*

That line is from my course, and it's the security check most AI-built apps fail: a stranger should get an empty list from every private table.

Want me to look over your setup? I review members' apps live on our calls.

Join the private community: ${JOIN_URL}

PROMPT: your Supabase setup secured
Using Supabase in my Next.js app, add email login and a [main thing] table where each user only sees their own rows. Turn on Row Level Security for every table and write the policies. Then give me a script that tries to read each table with only the public key, so I can prove a stranger gets nothing back.

**The three rules**

- Row Level Security on for every table, no exceptions
- Only the publishable key ever goes in the browser
- Secret keys live in .env.local and Vercel, never in GitHub

**Why it matters**

One leaked customer list ends a small SaaS. Buyers check this when you sell, too. Ten minutes now saves you a very bad week later.

**Do this today**

Add login, add your main table, turn on RLS and run the stranger test. Every private table should come back empty.

Reply when your stranger test passes.

Olly

P.S. Live calls, a 40-lesson course, 7 tool guides and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n9: NurtureEmail = {
  n: 9, day: 17, slug: 'stripe-vercel',
  subject: 'Take Your First Real Payment ☄️',
  preview: 'Stripe, Vercel and a real domain. You are live today.',
  headline: 'Go live and take real money.',
  text: `Hey there,

Today your app gets a real address and takes real money. This is the day it stops being a project and becomes a business.

*"$45 a month is the price of being allowed to charge. One customer on a $49 plan covers it."*

Inside the community, members post "first payment!" screenshots most weeks. I'd love yours to be next.

Join the private community: ${JOIN_URL}

PROMPT: your payments set up
Add Stripe subscriptions to my Next.js + Supabase app. One plan at [price] a month. Use Stripe Checkout, and a webhook that saves the subscription to a subscriptions table linked to the user. Block the main screen for anyone without an active subscription. List every environment variable I need in Vercel, and how to test it with a test card first.

**The go-live checklist**

- Test the whole flow with Stripe's test card first
- Buy a short domain and connect it in Vercel
- Switch Stripe to live mode
- Upgrade Vercel to Pro ($20/month) the same day: taking payments on the free plan breaks their terms
- Move your Supabase production project to Pro ($25/month), so it never pauses

**Then send it to your founders**

Email your 3 founding customers the live link. Ask them to log in today. Watch them use it if you can, on a call. You'll learn more in 20 minutes than in a week of building.

**Do this today**

Go live and send the link.

Reply and tell me when the first real payment lands.

Olly

P.S. Members get the codebases of my real apps, with Stripe already wired up.

Join the community: ${JOIN_URL}`,
}

const n10: NurtureEmail = {
  n: 10, day: 19, slug: 'customer',
  subject: 'Who EXACTLY Are You Selling To?',
  preview: 'A sharp customer profile makes every email easier to write.',
  headline: 'Name your ideal customer.',
  text: `Hey there,

You're live. Now you need more customers than your three founders, and that starts with knowing exactly who to sell to.

*"If you sell to everyone, you sell to no one."*

"Small businesses" isn't a customer. "Plumbing companies with 3 to 15 vans in the UK, where the owner still answers the phone" is.

Members get 10M+ verified B2B leads to filter by exactly this kind of profile.

Join the private community: ${JOIN_URL}

PROMPT: your ideal customer profile
My SaaS [what it does] has these paying customers: [describe your 3 founders: industry, size, role of the buyer, why they bought]. Write an ideal customer profile: industry, company size, job title of the buyer, the trigger that makes them look for a fix, and 5 signals I can spot from outside (job posts, reviews, tech they use).

**What to write down**

- The industry, and the size of company
- Who signs: the owner, an ops manager, a head of sales?
- The trigger: what just happened that makes them need you now?
- The words they use for the problem (steal them for your emails)

**Use your founders**

Your best customer profile is already paying you. Ask your 3 founders why they said yes and what almost stopped them. Their answers are your sales copy.

**Do this today**

Run the prompt with your real founders, and keep the profile on one page.

Reply with your one-line customer. I'll make it sharper.

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n11: NurtureEmail = {
  n: 11, day: 21, slug: 'lead-list',
  subject: 'Own a List of 500, Not a Database of Millions',
  preview: 'Why a small, scored list beats a 5,000-row export.',
  headline: 'Build a list of 500 good leads.',
  text: `Hey there,

Most founders export 5,000 random contacts and blast them. A list of 500 people who fit your profile beats it every time.

*"A full month of sending is 500 to 1,000 people."*

Here's the maths: 4 inboxes at 25 emails a day, on weekdays, is about 2,200 emails a month. On a 3-step sequence, that reaches roughly 730 new people. Anything bigger goes stale.

Inside the community you get 10M+ verified B2B leads, with mobiles and emails, filtered by industry, title and size.

Join the private community: ${JOIN_URL}

PROMPT: your lead list scored
Here is my ideal customer profile: [paste it]. I'll paste a list of companies below. Score each one from 1 to 3 on how well it fits, give a one-line reason, and note any signal that they need this now (hiring, bad reviews, new location). Sort the best fits to the top. [paste list]

**What makes a good list**

- Every row fits your profile, and you could say why
- Verified work emails only: bounces wreck your sending
- A signal column: something true about them this month
- Tier 1 gets a personal line, tier 3 gets cut

**Do this this week**

Build your first 200 rows. Score them. Read 20 rows yourself to check they're real fits.

Reply with how many tier 1 leads you found.

Olly

P.S. Members can export up to 5,000 verified leads a month from our 10M+ database, straight to CSV.

Join the community: ${JOIN_URL}`,
}

const n12: NurtureEmail = {
  n: 12, day: 23, slug: 'cold-email',
  subject: 'The Cold Email That Booked 4-6 Meetings a Week',
  preview: 'My exact Response AI template, and how I would rewrite it today.',
  headline: 'Write a cold email people reply to.',
  text: `Hey there,

This is the cold email that booked 4 to 6 meetings a week for Response AI. 300+ businesses ended up paying us, mostly from cold outreach.

*"Greeting, hook, evidence, ask."*

Every good cold email has that shape. One pain, one line of proof, one small ask.

Members get my full script packs, and I review your emails live on our calls before you send them.

Join the private community: ${JOIN_URL}

PROMPT: your cold email written
Write a cold email under 60 words for [ideal customer] about [product]. Open with a signal about their company this month: [signal]. One line on the pain, one line on what my tool does, one proof point: [proof]. End with a one-word-yes question, not a meeting ask. Give me 3 versions and 3 subject lines under 4 words.

**The 2026 version**

*"{{firstname}}, {{company}} has three SDR roles open this month."*

- Open with something true about them, not about you
- Name the pain in their words
- Offer something small and free ("Want me to send it over?")
- No meeting ask in the first email

**Sending safely**

Use 2 or 3 separate domains, warm them up for about 30 days and send 15 to 25 emails per inbox a day. Never send cold from your main domain.

**Do this this week**

Write your email, load your 200 leads and send.

Reply with your email. I'll send you back a sharper one.

Olly

P.S. Live calls, a 40-lesson course, 10M+ leads and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n13: NurtureEmail = {
  n: 13, day: 25, slug: 'close',
  subject: 'They Said "Sure, Show Me." Now What?',
  preview: 'When to book a demo, when to send a link, and how to close.',
  headline: 'Turn replies into customers.',
  text: `Hey there,

Replies are coming in. This is where most first-time founders lose the deal: a 45-minute screen share, then "let me know what you think". Then silence.

*"For any SaaS priced above about $100 a month, a sales demo is often a necessary step."*

Under $100 a month and one person can pay? Skip the call. Send a trial link with one line on what to try first. Comb got to 200+ customers that way, and nobody needed a call.

On our weekly calls I role-play sales calls with members so you're ready for the real one.

Join the private community: ${JOIN_URL}

PROMPT: your sales call planned
I have a sales call with [role] at [company type] for my [product] at [price] a month. Write me: 5 questions to open with about their current problem and what it costs them, a 3-minute demo that only shows the core job, answers to the 3 objections they'll likely raise, and a closing line that asks for the sale on the call.

**How to run the call**

- Spend the first half asking, not showing
- Write down what the problem costs them, in their words
- Demo only the one job they care about
- Ask for the sale before the call ends, and send the payment link while you're still talking

**Do this this week**

Reply to every "interested" within an hour. Trial link or a call, based on your price.

Reply and tell me how many calls you've got booked.

Olly

P.S. Members get my demo and closing scripts, plus unlimited DMs with me when a deal stalls.

Join the community: ${JOIN_URL}`,
}

const n14: NurtureEmail = {
  n: 14, day: 27, slug: 'price-churn',
  subject: "You're Probably Charging Too Little",
  preview: 'The 10x rule for pricing, and the churn fix Stripe does for you.',
  headline: 'Charge more, keep them longer.',
  text: `Hey there,

You've got customers. Two numbers now decide whether this becomes $10K a month: your price and how many people leave.

*"$1,000/month saved makes $100/month an easy, logical decision."*

That's the 10x rule from my book. Your tool should save or make a customer at least 10 times what it costs.

Inside the community we go through members' pricing and churn numbers live, every week.

Join the private community: ${JOIN_URL}

PROMPT: your price checked
My SaaS [what it does] costs [price] a month. My customers told me the problem cost them: [their words, in hours or money a month]. Work out the monthly value, the 10x ceiling, and whether I'm underpriced. Then suggest 2 or 3 plans with names and prices, and the one thing that separates each plan.

**Pricing**

If a tool saves an agency 20 hours a month at £40 an hour, that's £800 of value. You could charge up to £80. Charging £19 leaves most of it on the table, and tells them it's a toy.

**Churn**

About a third of the customers a typical SaaS loses each month never chose to leave. Their card failed. Turn on Stripe's smart retries and failed-payment emails today. It's free money.

For the rest, call everyone who cancels and ask one question: "What made you leave?"

**Do this this week**

Run the prompt, raise your price for new customers if you're under, and switch on Stripe's recovery settings.

Reply with your old price and your new one.

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

const n15: NurtureEmail = {
  n: 15, day: 29, slug: 'exit',
  subject: 'How I Sold 5 SaaS Companies (Last Lesson ☄️)',
  preview: 'What buyers pay for, and what to do next.',
  headline: 'Build something you could sell.',
  text: `Hey there,

Last lesson. You've gone from an idea to a live product with paying customers, or you've got the full map for it. Here's where it ends up.

*"Price your SaaS on profit, not on ARR."*

I've built and sold 5 SaaS products for cash, through marketplaces like Microns and Acquire.com. Small SaaS sells on what it earns its owner each year, so every customer you keep and every cost you cut makes it worth more.

If you want to do all of this with me, from your idea to your first 10 paying customers and beyond, this is the moment.

Join the private community: ${JOIN_URL}

PROMPT: your business made sellable
My SaaS makes [MRR] a month with [number] customers. Costs: [list them]. Work out my yearly profit (SDE), a realistic sale price range for a small SaaS, and the 5 changes that would raise it most in the next 6 months. Then list what a buyer will ask to see, and how to have it ready.

**What buyers pay for**

- Steady revenue, shown in your Stripe dashboard
- Low churn and one channel that keeps bringing customers
- Clean code in GitHub that someone else could run
- A business that doesn't need you every day

**What to do next**

Go back to lesson 1 and do whichever step you skipped. Most people stall at outreach, not at building. Send the emails.

Thanks for reading all 15. Hit reply and tell me where you've got to. I read every one.

Olly

P.S. Weekly live calls, the 40-lesson course, 10M+ verified leads, 20+ apps to clone and unlimited DMs with me. Try it for 30 days. If it isn't for you, you get your money back.

Join the community: ${JOIN_URL}`,
}

export const NURTURE_EMAILS: NurtureEmail[] = [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, n12, n13, n14, n15]
