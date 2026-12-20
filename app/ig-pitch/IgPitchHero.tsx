'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { Check, MailCheck } from 'lucide-react'
import { offer, usd } from '@/content/offer'
import { WaitlistForm } from '@/components/ui/WaitlistForm'
import { confetti } from '@/lib/confetti'

const reasons = [
  ['Most people read the playbook and never start.', 'Inside, you build alongside me every week, so you actually ship.'],
  ['You won’t have to guess what to build.', '20 profitable apps ready to clone, and I’ll tell you honestly if your idea will sell.'],
  ['You won’t have to hunt for customers.', `${offer.leadsLabel} verified B2B leads plus my exact cold email and DM scripts.`],
] as const

export function IgPitchHero() {
  useEffect(() => {
    const t = setTimeout(() => confetti(innerWidth / 2, innerHeight * 0.25), 250)
    return () => clearTimeout(t)
  }, [])

  return (
    <section id="top" className="px-4 pt-10 md:px-8 md:pt-16">
      <div className="mx-auto flex max-w-[720px] flex-col items-center text-center">
        <p className="flex items-center gap-2 rounded-full border border-hairline bg-[#f6fbf7] px-4 py-2 text-14 text-ink" role="status">
          <MailCheck size={18} className="text-success" aria-hidden /> Your free playbook is on its way. Check your inbox.
        </p>
        <h1 className="mt-7 text-32 md:text-48">You’ve got the playbook. Now build it with me, live.</h1>
        <p className="mt-5 max-w-[58ch] text-16 text-body md:text-[18px]">
          I’ve built and sold {offer.products} SaaS companies and {offer.clients}+ businesses have paid me. In my private community you get the
          course, the leads and me in your corner, from idea to your first 10 paying customers.
        </p>

        <div id="join" className="laser mt-8 w-full max-w-[520px] border border-hairline bg-surface p-5 text-left md:p-6">
          <div className="mb-3 flex items-center justify-between text-13">
            <span className="font-medium text-ink">Doors are open</span>
            <span className="text-faint">
              {usd(offer.foundingMonthly)}/month instead of <s>{usd(offer.monthlyPrice)}</s>
            </span>
          </div>
          <WaitlistForm location="ig_pitch_hero" inputId="email-hero" />
        </div>

        <ul className="mt-10 grid w-full max-w-[620px] gap-4 text-left">
          {reasons.map(([a, b]) => (
            <li key={a} className="flex gap-3">
              <Check size={20} strokeWidth={2} className="mt-0.5 flex-none text-success" aria-hidden />
              <p className="text-16 text-body">
                <span className="font-semibold text-ink">{a}</span> {b}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <figure className="hero-scene relative mx-auto mt-12 max-w-[1040px] overflow-hidden rounded-t-box px-4 pt-4 sm:px-8 sm:pt-8 md:px-12 md:pt-12">
        <div className="aspect-[2000/960] overflow-hidden rounded-t-box shadow-[0_24px_60px_rgba(8,9,10,0.35),0_8px_20px_rgba(8,9,10,0.18),0_0_0_1px_rgba(8,9,10,0.06)]">
          <Image
            src="/hero.webp"
            alt="Start a profitable app and get 10 paying customers, with Olly and a rising revenue chart."
            width={2000}
            height={1062}
            priority
            sizes="(min-width: 1104px) 1040px, calc(100vw - 32px)"
            className="block h-auto w-full"
          />
        </div>
      </figure>
    </section>
  )
}
