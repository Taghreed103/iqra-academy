// Small journey pieces shared by the Quran, home and journey pages.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img } from '../lib/data'
import { useJourney, streak, today } from '../lib/journey'

export const daysWord = (n, isAr) => (isAr ? (n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`) : `${n} day${n === 1 ? '' : 's'}`)

export function Ring({ value, size = 120, width = 11, children, track = 'var(--line)' }) {
  const r = 50 - width / 2, c = 2 * Math.PI * r
  return <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
    <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="50" cy="50" r={r} fill="none" stroke={track} strokeWidth={width} /><circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-gold)" strokeWidth={width} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value))} style={{ transition: 'stroke-dashoffset .6s', opacity: value > 0 ? 1 : 0 }} /></svg>
    <span className="relative text-center">{children}</span></span>
}

/** "Continue where you stopped": only for people who already read something. */
export function ResumeCard({ className = '' }) {
  const { L } = usePrefs(); const j = useJourney()
  if (!j.last) return null
  const { n, a, name, en } = j.last
  return <Link to={`/quran/${n}?a=${a}`} className={`card group flex items-center gap-4 p-4 transition hover:border-brand sm:p-5 ${className}`}>
    <img src={img('3d-mushaf')} alt="" width="56" height="56" className="size-14" />
    <span className="min-w-0 flex-1"><span className="muted block text-sm">{L({ ar: 'كمّل من حيث وقفت', en: 'Continue where you stopped' })}</span><b className="block text-lg">{L({ ar: `سورة ${name} · آية ${a}`, en: `${en} · ayah ${a}` })}</b></span>
    <span className="btn btn-primary shrink-0 !px-4">{L({ ar: 'كمّل', en: 'Continue' })}</span></Link>
}

/** Floating progress of today's wird while reading or listening. */
export function WirdPill() {
  const { L, isAr } = usePrefs(); const j = useJourney()
  const d = today(j), mins = Math.floor(d.s / 60); const was = useRef(d.ok); const [party, setParty] = useState(false)
  useEffect(() => { if (d.ok && !was.current) { setParty(true); const id = setTimeout(() => setParty(false), 9000); was.current = true; return () => clearTimeout(id) } was.current = d.ok }, [d.ok])
  return createPortal(<Link to="/journey" className="fixed bottom-4 start-4 z-40 flex max-w-[calc(100vw-6rem)] items-center gap-3 rounded-full border border-[var(--line)] bg-[var(--surface)] py-1.5 pe-4 ps-1.5 text-sm font-bold shadow-xl sm:bottom-6 sm:start-6" aria-label={L({ ar: `ورد النهارده: ${mins} من ${j.goal} دقايق`, en: `Today's wird: ${mins} of ${j.goal} minutes` })}>
    <Ring value={d.ok ? 1 : d.s / (j.goal * 60)} size={40} width={12}><span className="text-xs">{d.ok ? '✓' : mins}</span></Ring>
    <span role="status">{party ? L({ ar: `خلّصت ورد النهارده، ما شاء الله! ${daysWord(streak(j), true)} ورا بعض`, en: `Today's wird is done! ${daysWord(streak(j), false)} in a row` }) : d.ok ? L({ ar: 'وردك تم النهارده', en: 'Wird done today' }) : L({ ar: `وردك: ${mins} من ${j.goal} ${j.goal <= 10 ? 'دقايق' : 'دقيقة'}`, en: `Wird: ${mins} of ${j.goal} min` })}</span></Link>, document.body)
}
