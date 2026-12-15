// The thank-you email for buildsoftwaresolo.com/book: the free 100-page playbook link.
export const BOOK_URL = 'https://docs.google.com/document/d/1gXQ7vXX5XP_3CqRojcBrA26pWclcNCX4uBfNd5Knmrk/edit?tab=t.0'
const COMMUNITY_URL = 'https://www.buildsoftwaresolo.com/skool'

const c = { ink: '#08090a', body: '#3c4149', muted: '#62666d', faint: '#8a8f98', hairline: '#e6e6e9' }
const font = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

export const bookSubject = 'Your 100-page SaaS playbook 📘'
const preview = 'Idea to exit, in one document. Here it is.'

export function bookText() {
  return `Hey,

Thanks for grabbing the playbook. Here it is:

${BOOK_URL}

It's 100 pages on how I find ideas, build fast, get the first paying customers and sell the company at the end. I've built and sold 5 SaaS companies this way.

Start with the ideas chapter. Then hit reply and tell me what you're building (or want to build). I read every one.

If you want to build it with me, live, every week: ${COMMUNITY_URL}

Olly

You're getting this because you asked for the playbook on Instagram. Don't want emails from me? Just reply "stop".`
}

export function bookHtml() {
  const p = `margin:0 0 16px;font-size:16px;line-height:26px;color:${c.body};`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${bookSubject}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:${font};">
  <tr><td style="padding:0 0 24px;">
    <h1 style="margin:0;font-size:30px;line-height:1.15;letter-spacing:-0.03em;font-weight:600;color:${c.ink};">Your playbook is here.</h1>
  </td></tr>
  <tr><td>
    <p style="${p}">Hey,</p>
    <p style="${p}">Thanks for grabbing the playbook. 100 pages on how I find ideas, build fast, get the first paying customers and sell the company at the end. I've built and sold 5 SaaS companies this way.</p>
  </td></tr>
  <tr><td style="padding:8px 0 24px;">
    <a href="${BOOK_URL}" style="display:inline-block;background:${c.ink};color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:15px 26px;border-radius:8px;">Open the 100-page playbook &rarr;</a>
  </td></tr>
  <tr><td>
    <p style="${p}">Start with the ideas chapter. Then hit reply and tell me what you're building (or want to build). I read every one.</p>
    <p style="${p}">If you want to build it with me, live, every week: <a href="${COMMUNITY_URL}" style="color:${c.ink};">join the community</a>.</p>
    <p style="${p}">Olly</p>
  </td></tr>
  <tr><td style="padding-top:20px;border-top:1px solid ${c.hairline};font-size:12px;line-height:18px;color:${c.faint};">
    You're getting this because you asked for the playbook on Instagram. Don't want emails from me? Just reply "stop".
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}
