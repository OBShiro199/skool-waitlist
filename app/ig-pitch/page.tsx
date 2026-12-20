import type { Metadata } from 'next'
import { IgPitchHero } from './IgPitchHero'
import { Numbers } from '@/components/sections/Numbers'
import { Wall } from '@/components/sections/Wall'
import { Curriculum } from '@/components/sections/Curriculum'
import { Apps } from '@/components/sections/Apps'
import { Inside } from '@/components/sections/Inside'
import { CtaBand } from '@/components/sections/CtaBand'
import { Pricing } from '@/components/sections/Pricing'
import { Faq } from '@/components/sections/Faq'
import { FinalCta, StillDeciding } from '@/components/sections/Closing'
import { MobileBar } from '@/components/sections/MobileBar'
import { offer, usd } from '@/content/offer'

export const metadata: Metadata = {
  title: 'Your playbook is on its way · Build it with Olly, live',
  description: 'You have the playbook. Now build your SaaS with Olly, live, inside the private community.',
  robots: { index: false, follow: false },
}

// Where /book sends people after they opt in. No header or menu: one job, pitch the community.
export default function IgPitch() {
  return (
    <>
      <main id="main" className="rail">
        <IgPitchHero />
        <Numbers />
        <Wall />
        <Inside />
        <CtaBand label="Doors are open" title={`Join now at ${usd(offer.foundingMonthly)}/month. The founding price ends ${offer.foundingEnds}.`} location="ig_pitch_inside" />
        <Curriculum />
        <Apps />
        <Pricing />
        <Faq />
        <StillDeciding />
        <FinalCta />
      </main>
      <MobileBar />
    </>
  )
}
