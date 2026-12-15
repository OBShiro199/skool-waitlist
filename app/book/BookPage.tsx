'use client'

import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { ArrowRight, Check, MailCheck } from 'lucide-react'
import { confetti } from '@/lib/confetti'
import { offer, usd } from '@/content/offer'
import { requestBook } from './actions'

const COMMUNITY_URL = 'https://www.buildsoftwaresolo.com/skool'

const inside = [
  'How to find $1M ideas people already pay for',
  'How to build your SaaS from scratch, fast',
  'The exact cold email and DM scripts for your first customers',
  'How to find a buyer and sell your SaaS for $$$',
]

const quotes = [
  { q: "Holy moly I'm a self taught developer, this is a freaking Uranium Mine Olly", who: '@LiquidMamba' },
  { q: 'This is a masterclass wow.', who: '@denniskiunuhwa' },
  { q: 'Pure gold, thanks Olly, great work', who: '@EricFortune' },
]

const messages: Record<string, string> = {
  invalid: 'That email doesn’t look right. Check it and try again.',
  rate_limited: 'Too many tries. Give it a few minutes and try again.',
  error: 'Something went wrong sending it. Try again in a moment.',
}

export function BookPage() {
  const id = useId()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sent' | keyof typeof messages>('idle')
  const [pending, start] = useTransition()
  const [renderedAt, setRenderedAt] = useState(0)
  const [utm, setUtm] = useState<Record<string, string | null>>({})
  const done = useRef<HTMLDivElement>(null)

  // after opting in, bring the 'sent' note and the community invite into view (phones)
  useEffect(() => {
    if (state === 'sent') done.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [state])

  useEffect(() => {
    setRenderedAt(Date.now())
    const q = new URLSearchParams(location.search)
    setUtm({ utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign'), utm_content: q.get('utm_content') })
  }, [])

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const company = String(new FormData(e.currentTarget).get('company') ?? '')
    start(async () => {
      const r = await requestBook({ email, company, renderedAt, ...utm })
      setState(r.status === 'ok' ? 'sent' : r.status)
      if (r.status === 'ok') {
        setTimeout(() => confetti(innerWidth / 2, innerHeight * 0.35), 100)
        ;(window as unknown as { datafast?: (g: string) => void }).datafast?.('book_request')
      }
    })
  }

  return (
    <div className="mx-auto grid max-w-[1040px] items-center gap-10 px-5 py-10 md:grid-cols-[1.05fr_1fr] md:gap-14 md:px-8 md:py-20">
      <div className="order-2 md:order-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.rosewell.dev/lovable-uploads/b8970bf2-b0fe-4c58-a562-e6112ef33784.png"
          alt="Solo Founder: Idea to Exit, the 100-page SaaS playbook"
          className="w-full rounded-lg border border-hairline"
          width={1200}
          height={900}
        />
        <div className="mt-6 grid gap-3">
          {quotes.map(({ q, who }) => (
            <figure key={who} className="border-l-2 border-hairline pl-4">
              <blockquote className="text-14 text-body">“{q}”</blockquote>
              <figcaption className="mt-1 text-12 text-faint">{who}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="order-1 md:order-2">
        <p className="text-13 font-medium text-faint">Free · 100 pages · by Olly Rosewell</p>
        <h1 className="mt-3 text-[34px] leading-[1.06] tracking-[-0.035em] text-ink md:text-[48px]">
          Start, scale &amp; exit a profitable SaaS.
        </h1>
        <p className="mt-4 max-w-[48ch] text-16 text-body md:text-[18px]">
          The exact scripts, methods and tactics I used to build and sell 5 SaaS companies. Free, straight to your inbox.
        </p>

        <ul className="mt-6 grid gap-2.5">
          {inside.map((t) => (
            <li key={t} className="flex gap-2.5 text-16 text-ink">
              <Check size={18} strokeWidth={2} className="mt-0.5 flex-none text-success" aria-hidden /> {t}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          {state === 'sent' ? (
            <div className="grid gap-3" ref={done}>
              <div className="rounded-lg border border-hairline bg-[#f6fbf7] p-5" role="status">
                <p className="flex items-center gap-2 text-16 font-semibold text-ink">
                  <MailCheck size={20} className="text-success" aria-hidden /> Sent! Check your inbox.
                </p>
                <p className="mt-1.5 text-14 text-body">The playbook is on its way to {email}. Not there in a minute? Check promotions or spam.</p>
              </div>
              <div className="rounded-lg border border-ink p-5">
                <p className="text-13 font-medium text-faint">One more thing</p>
                <p className="mt-1.5 text-20 font-semibold tracking-[-0.02em] text-ink">Want to build it with me, live?</p>
                <p className="mt-1.5 text-14 text-body">
                  Join my private community: weekly live calls and workshops, a 40-lesson course and 10M+ verified B2B leads. {usd(offer.foundingMonthly)}/month for the first 100 members.
                </p>
                <a
                  href={COMMUNITY_URL}
                  className="btn btn-lg mt-4 w-full !h-14 !border-ink !bg-ink !text-16 !font-semibold !text-white transition-transform hover:-translate-y-px hover:!bg-[#1c1d1f]"
                  onClick={() => (window as unknown as { datafast?: (g: string) => void }).datafast?.('book_join_click')}
                >
                  <span className="btn-label inline-flex items-center gap-2 whitespace-nowrap">Join the community <ArrowRight size={18} aria-hidden /></span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label htmlFor={id} className="mb-2 block text-14 font-medium text-ink">Where should I send it?</label>
              <div className="flex flex-col gap-2">
                <input
                  id={id}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (state !== 'idle') setState('idle') }}
                  className="input !h-14 !text-16"
                  aria-describedby={`${id}-msg`}
                />
                <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <button
                  type="submit"
                  className="btn btn-lg w-full !h-14 !border-ink !bg-ink !text-16 !font-semibold !text-white transition-transform hover:-translate-y-px hover:!bg-[#1c1d1f]"
                  aria-busy={pending}
                  disabled={pending}
                >
                  <span className="btn-label">{pending ? 'Sending…' : 'Send me the free playbook →'}</span>
                </button>
              </div>
              <p id={`${id}-msg`} className="mt-2 min-h-[18px] text-13 text-faint" role={messages[state] ? 'alert' : undefined}>
                {messages[state] ? <span className="text-danger">{messages[state]}</span> : 'No spam. One email with the link, and the odd note from me.'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
