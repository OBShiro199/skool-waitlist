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
      out.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px;border:1px solid #e6e4dd;border-radius:10px;background:#faf9f5;"><tr><td style="padding:16px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="vertical-align:middle;padding-right:10px;"><img src="${CLAUDE_LOGO}" width="22" height="22" alt="Claude" style="display:block;border:0;border-radius:5px;"></td><td style="vertical-align:middle;font-size:15px;line-height:22px;font-weight:600;color:${c.ink};">Use this prompt to get ${esc(job)} done</td></tr></table>
<div style="margin-top:12px;padding:12px 14px;background:#ffffff;border:1px solid #ecebe6;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:20px;color:${c.ink};">${prompt}</div>
<p style="margin:10px 0 0;font-size:13px;line-height:18px;color:${c.muted};">Copy it into Claude (claude.ai) and fill in the brackets.</p>
</td></tr></table>`)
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
  subject: 'Every idea that made me money, I COPIED',
  preview: 'The 60-minute way to find a SaaS idea people already pay for.',
  headline: 'Copy a market that already pays.',
  text: `Hey there,

Today's lesson is the ideas chapter of the playbook, cut down to 10 minutes.

*"Every single idea that's ever made me money, I copied."*

Want me to check your idea for you? I do it live every week inside my private community. You also get 10M+ verified B2B leads to test it on.

Join the private community: ${JOIN_URL}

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

PROMPT: your idea research
I've worked in [your industries]. List 10 B2B software tools businesses in those industries already pay $29+/month for. For each: the job it does, 2 real competitors with their prices, and one way I could rebuild it for a single niche. Then pick the 3 best ideas for a solo founder and tell me why.

"Missed-call booking for plumbers" beats "AI assistant for small businesses" every time.

Reply with the one you pick. I read every reply.

Olly

P.S. Live calls, a 40-lesson course, 20+ apps to clone and unlimited DMs with me. 30-day money-back guarantee.

Join the community: ${JOIN_URL}`,
}

export const NURTURE_EMAILS: NurtureEmail[] = [n2]
