'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, CalendarDays, Clock } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { saveWelcome } from './actions'
import { confetti } from './confetti'

/** The booking embed for the welcome call. Paste the calendar's embed URL here when it's ready. */
const CALENDAR_EMBED_URL = ''
const CALL = { title: 'Private Community - $10K MRR SaaS', minutes: 15 }

const EXPERIENCE = [
  { key: 'A', label: "I've built and launched apps before" },
  { key: 'B', label: "I've built a bit, but never launched" },
  { key: 'C', label: "I've never built an app and want to learn" },
]

type Step = 'intro' | 'name' | 'experience' | 'idea' | 'book'
const ORDER: Step[] = ['intro', 'name', 'experience', 'idea', 'book']

export function WelcomeFlow() {
  const [step, setStep] = useState<Step>('intro')
  const [dir, setDir] = useState<1 | -1>(1)
  const [name, setName] = useState('')
  const [experience, setExperience] = useState('')
  const [idea, setIdea] = useState('')
  const [error, setError] = useState('')
  const index = ORDER.indexOf(step)

  const go = (to: Step) => { setDir(ORDER.indexOf(to) > index ? 1 : -1); setError(''); setStep(to) }
  const back = () => index > 0 && step !== 'book' && go(ORDER[index - 1])

  const finish = (finalIdea: string) => {
    setIdea(finalIdea)
    go('book')
    void saveWelcome({ name, experience, idea: finalIdea })
  }

  useEffect(() => { if (step === 'book') confetti() }, [step])

  // A, B, C pick an experience option, like Typeform
  useEffect(() => {
    if (step !== 'experience') return
    const onKey = (e: KeyboardEvent) => {
      const opt = EXPERIENCE.find((o) => o.key === e.key.toUpperCase())
      if (opt) pick(opt.label)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pick = (label: string) => {
    setExperience(label)
    setTimeout(() => go('idea'), 320)
  }

  const first = name.trim().split(/\s+/)[0]

  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* progress */}
      <div className="fixed inset-x-0 top-0 z-10 h-[3px] bg-divider">
        <div className="h-full bg-blue transition-[width] duration-500 ease-out" style={{ width: `${(index / (ORDER.length - 1)) * 100}%` }} />
      </div>

      <header className="flex items-center justify-between px-5 pt-6 sm:px-8">
        <div className="flex items-center gap-2.5 text-14 font-medium text-ink"><Logo size={28} /> Build Software Solo</div>
        {index > 0 && step !== 'book' && (
          <button type="button" onClick={back} className="flex items-center gap-1.5 rounded-box px-2 py-1 text-13 text-muted hover:bg-hover hover:text-ink">
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden /> Back
          </button>
        )}
      </header>

      <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <Slide key={step} dir={dir} wide={step === 'book'}>
          {step === 'intro' && (
            <>
              <p className="mb-4 text-13 font-medium uppercase tracking-[0.08em] text-blue">Welcome to the Private Community</p>
              <h1 className="text-32 font-semibold text-ink sm:text-48">Welcome in. 👋</h1>
              <p className="mt-4 max-w-[520px] text-16 text-body sm:text-20 sm:leading-[30px]">
                Let&rsquo;s book your onboarding call, so I can help you get to your first paying customers. Three quick questions, under a minute.
              </p>
              <Primary onClick={() => go('name')} className="mt-8">Let&rsquo;s go</Primary>
              <Hint>press <Kbd>Enter ↵</Kbd></Hint>
              <EnterKey onEnter={() => go('name')} />
            </>
          )}

          {step === 'name' && (
            <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return setError('Pop your name in first.'); go('experience') }}>
              <Question n={1}>What&rsquo;s your first name?</Question>
              <AutoInput value={name} onChange={setName} placeholder="Type your name here" autoComplete="given-name" />
              {error && <p className="mt-3 text-14 text-danger">{error}</p>}
              <Primary type="submit" className="mt-8">OK <Check size={16} strokeWidth={2} aria-hidden /></Primary>
              <Hint>press <Kbd>Enter ↵</Kbd></Hint>
            </form>
          )}

          {step === 'experience' && (
            <>
              <Question n={2}>Nice to meet you, {first || 'friend'}. Have you built an app before?</Question>
              <div className="mt-8 flex max-w-[520px] flex-col gap-2.5" role="radiogroup">
                {EXPERIENCE.map((o) => {
                  const on = experience === o.label
                  return (
                    <button
                      key={o.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => pick(o.label)}
                      className={`group flex items-center gap-3 rounded-box border px-3 py-3 text-left text-16 transition-all duration-200 ${on ? 'border-blue bg-blue-soft text-ink' : 'border-btn-edge bg-surface text-body hover:border-blue-edge hover:bg-blue-soft/60'}`}
                    >
                      <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-pill border text-12 font-semibold ${on ? 'border-blue bg-blue text-white' : 'border-btn-edge text-muted group-hover:border-blue-edge'}`}>
                        {on ? <Check size={13} strokeWidth={2.5} aria-hidden /> : o.key}
                      </span>
                      <span className="flex-1">{o.label}</span>
                    </button>
                  )
                })}
              </div>
              <Hint>press <Kbd>A</Kbd> <Kbd>B</Kbd> or <Kbd>C</Kbd></Hint>
            </>
          )}

          {step === 'idea' && (
            <form onSubmit={(e) => { e.preventDefault(); if (!idea.trim()) return setError('Write a sentence, or just say "No".'); finish(idea.trim()) }}>
              <Question n={3}>In one sentence, do you know what you want to build?</Question>
              <p className="mt-3 text-16 text-muted">Say &ldquo;No&rdquo; if you don&rsquo;t have an idea yet. We&rsquo;ll help with this!</p>
              <AutoInput value={idea} onChange={setIdea} placeholder="e.g. A CRM for plumbers" />
              {error && <p className="mt-3 text-14 text-danger">{error}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Primary type="submit">OK <Check size={16} strokeWidth={2} aria-hidden /></Primary>
                <button type="button" onClick={() => finish('No idea yet')} className="rounded-box border border-btn-edge px-4 py-2.5 text-14 font-medium text-body hover:bg-hover">
                  No idea yet
                </button>
              </div>
              <Hint>press <Kbd>Enter ↵</Kbd></Hint>
            </form>
          )}

          {step === 'book' && (
            <div className="text-center">
              <p className="text-48">🎉</p>
              <h1 className="mt-3 text-32 font-semibold text-ink sm:text-48">Book your welcome call!</h1>
              <p className="mx-auto mt-4 max-w-[520px] text-16 text-body">
                {first ? `You're all set, ${first}. ` : ''}Pick a time that suits you and we&rsquo;ll plan your first steps together.
              </p>
              <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-box border border-hairline px-4 py-2 text-14 text-body">
                <span className="flex items-center gap-1.5 font-medium text-ink"><CalendarDays size={15} strokeWidth={1.75} aria-hidden /> {CALL.title}</span>
                <span className="flex items-center gap-1.5 text-muted"><Clock size={15} strokeWidth={1.75} aria-hidden /> {CALL.minutes} min</span>
              </div>
              <div className="mx-auto mt-8 w-full max-w-[760px] overflow-hidden rounded-box border border-hairline bg-surface shadow-float">
                {CALENDAR_EMBED_URL ? (
                  <iframe src={CALENDAR_EMBED_URL} title={`Book: ${CALL.title}`} className="h-[680px] w-full border-0" />
                ) : (
                  <div className="flex h-[420px] flex-col items-center justify-center gap-2 bg-row-hover text-14 text-faint">
                    <CalendarDays size={28} strokeWidth={1.5} aria-hidden />
                    The booking calendar appears here.
                  </div>
                )}
              </div>
            </div>
          )}
        </Slide>
      </div>
    </div>
  )
}

/** One question at a time, sliding up in and out. */
function Slide({ children, dir, wide }: { children: ReactNode; dir: 1 | -1; wide?: boolean }) {
  const [shown, setShown] = useState(false)
  useEffect(() => { const t = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(t) }, [])
  return (
    <section
      className={`w-full ${wide ? 'max-w-[820px]' : 'max-w-[640px]'} transition-all duration-500 ease-out motion-reduce:transition-none`}
      style={{ opacity: shown ? 1 : 0, transform: shown ? 'none' : `translateY(${dir * 28}px)` }}
    >
      {children}
    </section>
  )
}

function Question({ n, children }: { n: number; children: ReactNode }) {
  return (
    <h2 className="flex gap-3 text-24 font-semibold text-ink sm:text-32">
      <span className="mt-1.5 flex flex-none items-center gap-1 text-14 font-medium text-blue sm:mt-3">{n} <ArrowRight size={13} strokeWidth={2} aria-hidden /></span>
      <span>{children}</span>
    </h2>
  )
}

function AutoInput({ value, onChange, placeholder, autoComplete }: { value: string; onChange: (v: string) => void; placeholder: string; autoComplete?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { const t = setTimeout(() => ref.current?.focus(), 350); return () => clearTimeout(t) }, [])
  return (
    <input
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete ?? 'off'}
      maxLength={300}
      className="mt-8 w-full rounded-none border-0 border-b-2 border-blue-edge bg-transparent pb-2 text-24 text-ink outline-none focus:outline-none focus-visible:outline-none placeholder:text-ghost focus:border-blue sm:text-32"
    />
  )
}

function Primary({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center gap-2 rounded-box bg-ink px-5 py-2.5 text-16 font-medium text-white transition-transform duration-150 hover:-translate-y-px active:translate-y-0 ${className}`}
    >
      {children}
    </button>
  )
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-3 hidden text-12 text-faint sm:block">{children}</p>
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-check border border-hairline bg-row-hover px-1.5 py-0.5 font-sans text-12 text-muted">{children}</kbd>
}

function EnterKey({ onEnter }: { onEnter: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter') onEnter() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onEnter])
  return null
}
