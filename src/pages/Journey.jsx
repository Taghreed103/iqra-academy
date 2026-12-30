// My journey: continue reading, daily wird, day streak, memorisation map and certificates.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img } from '../lib/data'
import { hasDB } from '../lib/db'
import { SURAHS, SETS } from '../lib/surahs'
import { useJourney, setGoal, setHifz, isMemorised, memorisedCount, streak, today, dayKey, GOALS } from '../lib/journey'
import { useStudent } from '../lib/student'
import { displayName } from '../lib/names'
import { Ring, ResumeCard, daysWord } from '../components/Journey'
import { drawCertificate, toBlob } from '../lib/certificate'

const surahName = (n, isAr) => (isAr ? `سورة ${SURAHS[n - 1][0]}` : `Surah ${SURAHS[n - 1][1]}`)
const setDone = (j, s) => { for (let n = s.from; n <= s.to; n++) if (!isMemorised(j, n)) return false; return true }

function Wird() {
  const { L, isAr } = usePrefs(); const j = useJourney()
  const d = today(j), mins = Math.floor(d.s / 60), run = streak(j)
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return x }), [])
  return (
    <div className="card grid gap-8 p-6 sm:grid-cols-[auto_1fr] sm:items-center md:p-8">
      <div className="mx-auto"><Ring value={d.ok ? 1 : d.s / (j.goal * 60)} size={168}><b className="block text-4xl font-black leading-none">{mins}</b><span className="muted text-sm">{L({ ar: `من ${j.goal} ${j.goal <= 10 ? 'دقايق' : 'دقيقة'}`, en: `of ${j.goal} min` })}</span></Ring></div>
      <div className="space-y-5">
        <div><h2 className="text-2xl font-black">{d.ok ? L({ ar: 'وردك تم النهارده، ما شاء الله', en: 'Your wird is done today' }) : L({ ar: 'ورد النهارده', en: "Today's wird" })}</h2>
          <p className="muted mt-1 text-sm">{L({ ar: 'الوقت بيتحسب لوحده وإنت بتقرا أو بتسمع من المصحف.', en: 'Time counts by itself while you read or listen in the Quran.' })}</p></div>
        <fieldset><legend className="mb-2 text-sm font-bold">{L({ ar: 'هدفك كل يوم', en: 'Your daily goal' })}</legend><div className="flex flex-wrap gap-2">{GOALS.map((g) => <button key={g} type="button" onClick={() => setGoal(g)} aria-pressed={j.goal === g} className={`min-h-11 rounded-xl border-2 px-4 text-sm font-bold transition ${j.goal === g ? 'border-brand bg-brand text-white' : 'border-[var(--line)] hover:border-brand-300'}`}>{L({ ar: `${g} ${g <= 10 ? 'دقايق' : 'دقيقة'}`, en: `${g} min` })}</button>)}</div></fieldset>
        <div>
          <p className="flex items-center gap-2 font-bold"><img src={img('3d-badge')} alt="" width="32" height="32" className="size-8" />{run ? L({ ar: `${daysWord(run, true)} ورا بعض`, en: `${daysWord(run, false)} in a row` }) : L({ ar: 'ابدأ أول يوم النهارده', en: 'Start your first day today' })}</p>
          <ol className="mt-3 flex max-w-sm justify-between gap-1">{week.map((x) => { const ok = j.days[dayKey(x)]?.ok, now = dayKey(x) === dayKey(); return <li key={dayKey(x)} className="text-center text-xs"><span aria-label={ok ? L({ ar: 'تم', en: 'Done' }) : L({ ar: 'لسه', en: 'Not done' })} className={`mx-auto grid size-9 place-items-center rounded-full font-black ${ok ? 'bg-gold text-deep' : now ? 'border-2 border-brand' : 'bg-[var(--subtle)]'}`}>{ok ? '✓' : ''}</span><span className={`mt-1 block ${now ? 'font-bold' : 'muted'}`}>{x.toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { weekday: 'short' })}</span></li> })}</ol>
        </div>
      </div>
    </div>)
}

function HifzMap({ onCert }) {
  const { L, isAr } = usePrefs(); const j = useJourney()
  const [from, setFrom] = useState(true) // short surahs first, the way most learners start
  const [last, setLastDone] = useState(0); const [all, setAll] = useState(false)
  const count = memorisedCount(j), ayahs = SURAHS.reduce((a, s, i) => a + (isMemorised(j, i + 1) ? s[2] : 0), 0)
  const order = Array.from({ length: all ? 114 : 40 }, (_, i) => (from ? 114 - i : i + 1))
  const toggle = (n) => { const on = !isMemorised(j, n); setHifz(n, on); setLastDone(on ? n : 0) }
  return (
    <div id="map" className="card scroll-mt-28 p-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-2xl font-black">{L({ ar: 'خريطة الحفظ', en: 'Memorisation map' })}</h2><p className="muted mt-1 text-sm">{L({ ar: 'دوس على السورة اللي حفظتها ولوّن خريطتك.', en: 'Tap a surah you memorised to colour your map.' })}</p></div>
        <div className="flex rounded-2xl bg-[var(--subtle)] p-1">{[[true, { ar: 'من قصار السور', en: 'Short first' }], [false, { ar: 'من البقرة', en: 'From the start' }]].map(([k, l]) => <button key={String(k)} type="button" onClick={() => setFrom(k)} aria-pressed={from === k} className={`rounded-xl px-4 py-2 text-sm font-bold ${from === k ? 'bg-[var(--surface)] shadow' : 'muted'}`}>{L(l)}</button>)}</div>
      </div>
      <div className="mt-5"><div className="flex justify-between text-sm font-bold"><span>{L({ ar: `${count} من 114 سورة`, en: `${count} of 114 surahs` })}</span><span className="muted">{L({ ar: `${ayahs} من 6236 آية`, en: `${ayahs} of 6236 ayahs` })}</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--subtle)]" role="progressbar" aria-valuemin="0" aria-valuemax="6236" aria-valuenow={ayahs} aria-label={L({ ar: 'تقدّم الحفظ', en: 'Memorisation progress' })}><div className="h-full rounded-full bg-gold transition-all duration-700" style={{ width: `${(ayahs / 6236) * 100}%`, minWidth: ayahs ? 12 : 0 }} /></div></div>
      {last > 0 && <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl bg-mint p-4 text-center text-deep sm:flex-row sm:text-start" role="status"><img src={img('3d-trophy')} alt="" width="56" height="56" className="size-14" /><p className="flex-1 font-bold">{L({ ar: `مبروك! حفظت ${surahName(last, true)}. احتفل بشهادتك.`, en: `Well done! You memorised ${surahName(last, false)}. Celebrate with a certificate.` })}</p><button type="button" className="btn btn-cta" onClick={() => onCert(String(last))}>{L({ ar: 'اعمل الشهادة', en: 'Make my certificate' })}</button></div>}
      <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10">{order.map((n) => { const on = isMemorised(j, n); return <li key={n}><button type="button" onClick={() => toggle(n)} aria-pressed={on} className={`flex min-h-16 w-full flex-col items-center justify-center rounded-xl border-2 px-1 py-2 text-center transition ${on ? 'border-brand bg-brand text-white' : 'border-[var(--line)] hover:border-brand-300'}`}><span className={`text-[11px] ${on ? 'text-white/80' : 'muted'}`}>{on ? '✓ ' : ''}{n}</span><b className="text-[13px] leading-tight">{SURAHS[n - 1][isAr ? 0 : 1]}</b></button></li> })}</ul>
      <div className="mt-6 text-center"><button type="button" className="btn btn-ghost" aria-expanded={all} onClick={() => setAll(!all)}>{all ? L({ ar: 'اعرض أقل', en: 'Show less' }) : L({ ar: 'اعرض كل السور', en: 'Show all surahs' })}</button></div>
    </div>)
}

function Certificate({ pick, setPick }) {
  const { L, isAr } = usePrefs(); const j = useJourney(); const me = useStudent()
  const cv = useRef(null); const [name, setName] = useState(''); const [girl, setGirl] = useState(false); const [note, setNote] = useState('')
  useEffect(() => { if (me) setName((x) => x || displayName(me, isAr) || '') }, [me, isAr])
  const options = [...SETS.filter((s) => setDone(j, s)).map((s) => [s.id, isAr ? s.ar : s.en]), ...Array.from({ length: 114 }, (_, i) => 114 - i).filter((n) => isMemorised(j, n)).map((n) => [String(n), surahName(n, isAr)])]
  const chosen = options.find(([k]) => k === pick) || options[0]
  const sample = !chosen
  const what = chosen ? chosen[1] : surahName(112, isAr)
  const shown = name.trim() || L({ ar: girl ? 'اسم البطلة' : 'اسم البطل', en: 'Your name' })
  useEffect(() => {
    if (cv.current) drawCertificate(cv.current, { name: shown, what, girl, avatar: girl ? 'avatar-little-girl' : 'avatar-boy', ar: isAr, date: new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) })
  }, [shown, what, girl, isAr])
  const ready = !sample && name.trim().length > 1
  const check = () => { if (ready) { setNote(''); return true } setNote(sample ? L({ ar: 'علّم الأول على سورة حفظتها من الخريطة.', en: 'First mark a surah you memorised on the map.' }) : L({ ar: 'اكتب الاسم اللي هيظهر على الشهادة.', en: 'Write the name for the certificate.' })); return false }
  const save = (blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'iqra-certificate.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  const download = async () => { if (check()) save(await toBlob(cv.current)) }
  const share = async () => {
    if (!check()) return
    const blob = await toBlob(cv.current), file = new File([blob], 'iqra-certificate.png', { type: 'image/png' })
    const text = L({ ar: `الحمد لله، أتممت حفظ ${what} مع أكاديمية اقرأ`, en: `Alhamdulillah, I memorised ${what} with Iqra Academy` }) + '\nhttps://iqra-academy-one.vercel.app'
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text }) } catch { /* closed by the user */ } return }
    save(blob); window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    setNote(L({ ar: 'الصورة نزلت على جهازك. أرفقها في واتساب مع الرسالة.', en: 'The picture was saved. Attach it to the WhatsApp message.' }))
  }
  return (
    <div id="certificate" className="card scroll-mt-28 p-6 md:p-8">
      <h2 className="text-2xl font-black">{L({ ar: 'شهادتك', en: 'Your certificate' })}</h2><p className="muted mt-1 text-sm">{L({ ar: 'حمّلها صورة وشاركها مع أصحابك وعيلتك.', en: 'Save it as a picture and share it with friends and family.' })}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative"><canvas ref={cv} width="1600" height="1200" role="img" aria-label={L({ ar: `شهادة ${shown} على حفظ ${what}`, en: `Certificate for ${shown}: ${what}` })} className="h-auto w-full rounded-2xl shadow-lg" />{sample && <span className="absolute start-4 top-4 rounded-full bg-deep px-3 py-1 text-xs font-bold text-white">{L({ ar: 'مثال', en: 'Example' })}</span>}</div>
        <div className="space-y-5">
          <div><label htmlFor="c-name" className="mb-1.5 block text-sm font-bold">{L({ ar: 'الاسم على الشهادة', en: 'Name on the certificate' })}</label><input id="c-name" className="field" maxLength={40} value={name} onChange={(e) => { setName(e.target.value); setNote('') }} /></div>
          <fieldset><legend className="mb-2 text-sm font-bold">{L({ ar: 'الشهادة لمين؟', en: 'Who is it for?' })}</legend><div className="grid grid-cols-2 gap-2">{[[false, 'avatar-boy', { ar: 'ولد', en: 'Boy' }], [true, 'avatar-little-girl', { ar: 'بنت', en: 'Girl' }]].map(([g, a, l]) => <button key={a} type="button" onClick={() => setGirl(g)} aria-pressed={girl === g} className={`card flex items-center gap-3 p-3 font-bold ${girl === g ? 'border-brand ring-2 ring-brand' : ''}`}><img src={img(a)} alt="" width="40" height="40" className="size-10 rounded-full bg-mint" />{L(l)}</button>)}</div></fieldset>
          {!sample && <div><label htmlFor="c-what" className="mb-1.5 block text-sm font-bold">{L({ ar: 'على حفظ', en: 'For memorising' })}</label><select id="c-what" className="field" value={chosen[0]} onChange={(e) => setPick(e.target.value)}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"><button type="button" className="btn btn-cta" onClick={share}>{L({ ar: 'شارك على واتساب', en: 'Share on WhatsApp' })}</button><button type="button" className="btn btn-ghost" onClick={download}>{L({ ar: 'حمّل الصورة', en: 'Save picture' })}</button></div>
          {note && <p className="text-sm font-bold text-[var(--link)]" role="status">{note}</p>}
        </div>
      </div>
    </div>)
}

export function Journey() {
  const { L, t } = usePrefs(); const me = useStudent(); const j = useJourney()
  const [sp] = useSearchParams(); const [pick, setPick] = useState(sp.get('cert') || '')
  const toCert = (id) => { setPick(id); document.getElementById('certificate')?.scrollIntoView({ behavior: 'smooth' }) }
  useEffect(() => { if (sp.get('cert')) setTimeout(() => document.getElementById('certificate')?.scrollIntoView(), 700) }, [sp])
  return (
    <section className="wrap max-w-6xl space-y-6 py-12 md:py-16">
      <header><h1 className="text-3xl font-black md:text-4xl">{t('journey')}</h1><p className="muted mt-2">{L({ ar: 'خطوة صغيرة كل يوم. هنا بتشوف وصلت لفين.', en: 'A small step every day. See how far you have come.' })}</p></header>
      {j.last ? <ResumeCard /> : <Link to="/quran/78" className="card flex items-center gap-4 p-5 transition hover:border-brand"><img src={img('3d-mushaf')} alt="" width="56" height="56" className="size-14" /><span className="flex-1"><b className="block text-lg">{L({ ar: 'ابدأ القراءة', en: 'Start reading' })}</b><span className="muted text-sm">{L({ ar: 'هنحفظ مكانك لوحده وتكمّل منه المرة الجاية.', en: 'We save your place, so you can continue next time.' })}</span></span><span className="btn btn-primary">{L({ ar: 'افتح المصحف', en: 'Open the Quran' })}</span></Link>}
      <Wird />
      <HifzMap onCert={toCert} />
      <div className="relative overflow-hidden rounded-3xl bg-deep pattern p-6 text-white md:p-8"><div className="flex flex-col items-start gap-5 md:flex-row md:items-center"><img src={img('3d-audio')} alt="" width="72" height="72" className="size-18" /><div className="flex-1"><h2 className="text-xl font-black md:text-2xl">{L({ ar: 'عايز معلم يسمّعلك ويصحّحلك؟', en: 'Want a teacher to listen and correct you?' })}</h2><p className="mt-1 text-white/80">{L({ ar: 'أول حصة 20 دقيقة مجانًا، من غير دفع ومن غير بطاقة.', en: 'Your first 20-minute session is free. No payment, no card.' })}</p></div><Link to="/trial?path=hifz" className="btn btn-cta">{t('book')}</Link></div></div>
      <Certificate pick={pick} setPick={setPick} />
      {hasDB && me === null && <p className="card p-5 text-sm">{L({ ar: 'رحلتك محفوظة على الجهاز ده بس. ', en: 'Your journey is saved on this device only. ' })}<Link to="/account?mode=up" className="font-bold text-[var(--link)] underline">{L({ ar: 'اعمل حساب مجاني', en: 'Create a free account' })}</Link>{L({ ar: ' عشان تلاقيها على أي جهاز.', en: ' to find it on any device.' })}</p>}
    </section>)
}
