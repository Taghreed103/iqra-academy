import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'motion/react'
import { usePrefs } from '../lib/prefs'
import { img, teachers, paths } from '../lib/data'
import { saveRequest } from '../lib/db'
import { mailTrial } from '../lib/mail'
import { rememberMine } from './Extra'
import { Check } from '../components/Icons'

const ACADEMY_WA = 'https://wa.me/201021012724'

/* ---------- Free trial: one short form, then a confirmation. No payment here. ---------- */
export function Trial() {
  const { L, t, lang } = usePrefs()
  const [sp] = useSearchParams()
  const T = teachers.find((x) => x.id === sp.get('teacher'))
  const [f, setF] = useState({ name: '', phone: '', email: '', path: paths.some((p) => p.id === sp.get('path')) ? sp.get('path') : 'hifz', site: '' })
  const [err, setErr] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | failed
  const [done, setDone] = useState(null)
  const P = paths.find((p) => p.id === f.path)
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setErr((x) => ({ ...x, [k]: undefined })) }

  const submit = async (ev) => {
    ev.preventDefault()
    if (status === 'sending' || f.site) return
    const name = f.name.trim(), phone = f.phone.trim(), email = f.email.trim(), e = {}
    if (name.length < 2) e.name = L({ ar: 'اكتب الاسم', en: 'Enter your name' })
    if (!/^\+?[\d\s-]{8,20}$/.test(phone) || phone.replace(/\D/g, '').length < 8) e.phone = L({ ar: 'اكتب رقم واتساب صحيح', en: 'Enter a valid WhatsApp number' })
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = L({ ar: 'الإيميل مش صحيح', en: 'Enter a valid email' })
    setErr(e)
    const first = ['name', 'phone', 'email'].find((k) => e[k])
    if (first) return document.getElementById(first)?.focus()
    setStatus('sending')
    const row = await saveRequest({ type: 'trial', name, phone, email: email || null, path: f.path, teacher: T?.id || null, lang })
    const mailed = await mailTrial({ ref: row.ref, name, phone, email, path: P.title.ar, teacher: T?.name.ar, lang })
    if (!mailed && !row.online) return setStatus('failed') // it reached nobody, so never show a success screen
    rememberMine(row); setDone(row); setStatus('idle'); scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (done) return (
    <section className="wrap max-w-2xl py-14 text-center" aria-live="polite">
      <motion.img initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} src={img('scene-booking-success')} alt="" width="560" height="400" className="mx-auto w-full max-w-sm" />
      <h1 className="mt-6 text-3xl font-black">{L({ ar: 'طلبك وصلنا 🎉', en: 'We got your request 🎉' })}</h1>
      <p className="muted mx-auto mt-3 max-w-lg">{L({ ar: `هنكلمك على واتساب على رقم ${done.phone} عشان نحدد ميعاد حصتك المجانية.`, en: `We will message you on WhatsApp at ${done.phone} to set the time of your free session.` })}</p>
      <p className="mt-3 text-sm font-bold">{L({ ar: 'رقم الطلب', en: 'Request number' })}: <span dir="ltr">{done.ref}</span></p>
      <Link to="/" className="btn btn-primary mt-7">{t('home')}</Link>
      <div className="card mt-10 flex flex-col items-center gap-4 p-6 sm:flex-row sm:text-start">
        <div className="flex-1"><b>{L({ ar: 'خلصت حصتك المجانية؟', en: 'Finished your free session?' })}</b><p className="muted mt-1 text-sm">{L({ ar: 'ارجع واحجز باقي حصصك مع المعلم اللي ارتحت معاه.', en: 'Come back and book your sessions with the teacher you liked.' })}</p></div>
        <Link to={`/book?path=${f.path}${T ? `&teacher=${T.id}` : ''}`} className="btn btn-ghost">{t('bookPaid')}</Link>
      </div>
    </section>)

  const field = (id, label, props) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <input id={id} className={`field ${err[id] ? 'border-red-600' : ''}`} value={f[id]} onChange={set(id)} aria-invalid={!!err[id]} aria-describedby={err[id] ? `${id}-e` : undefined} {...props} />
      {err[id] && <p id={`${id}-e`} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">{err[id]}</p>}
    </div>)

  return (
    <section className="wrap py-12 md:py-16">
      <div className="card mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-[1fr_1.15fr]">
        <div className="bg-deep pattern flex flex-col gap-5 p-7 text-white md:p-10">
          <h1 className="text-3xl font-black leading-tight md:text-4xl">{L({ ar: 'احجز حصتك المجانية', en: 'Book your free session' })}</h1>
          <p className="text-white/80">{L({ ar: 'اكتب بياناتك وهنكلمك على واتساب نحدد الميعاد اللي يناسبك.', en: 'Leave your details and we will message you on WhatsApp to agree on a time.' })}</p>
          <ul className="space-y-3 text-sm font-bold">{[{ ar: '20 دقيقة مع معلم مجاز', en: '20 minutes with a certified teacher' }, { ar: 'من غير دفع ومن غير بطاقة', en: 'No payment and no card' }, { ar: 'للأطفال والكبار وغير الناطقين بالعربية', en: 'For kids, adults and non-Arabic speakers' }].map((x) => <li key={x.en} className="flex items-center gap-3"><span className="text-gold"><Check /></span>{L(x)}</li>)}</ul>
          <img src={img('3d-calendar')} alt="" width="220" height="220" className="mx-auto mt-auto hidden w-44 lg:block" />
        </div>
        <form onSubmit={submit} noValidate className="space-y-5 p-7 md:p-10">
          {T && <div className="flex items-center gap-3 rounded-2xl bg-mint p-3 text-deep"><img src={img(T.photo)} alt="" width="48" height="48" className="size-12 rounded-xl" /><p className="text-sm">{L({ ar: 'حصتك مع', en: 'Your session with' })} <b>{L(T.name)}</b></p></div>}
          {field('name', L({ ar: 'الاسم', en: 'Name' }), { autoComplete: 'name', required: true, maxLength: 80 })}
          {field('phone', L({ ar: 'رقم الواتساب', en: 'WhatsApp number' }), { type: 'tel', inputMode: 'tel', autoComplete: 'tel', required: true, maxLength: 20, dir: 'ltr', style: { textAlign: 'start' }, placeholder: '01xxxxxxxxx' })}
          {field('email', L({ ar: 'الإيميل (اختياري)', en: 'Email (optional)' }), { type: 'email', autoComplete: 'email', maxLength: 120, dir: 'ltr', style: { textAlign: 'start' }, placeholder: 'name@example.com' })}
          <div><label htmlFor="path" className="mb-1.5 block text-sm font-bold">{L({ ar: 'عايز تتعلم إيه؟', en: 'What do you want to learn?' })}</label><select id="path" className="field" value={f.path} onChange={set('path')}>{paths.map((p) => <option key={p.id} value={p.id}>{L(p.title)}</option>)}</select></div>
          <input type="text" name="site" value={f.site} onChange={set('site')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          {status === 'failed' && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{L({ ar: 'الطلب ما وصلش. جرّب تاني أو ', en: 'Your request did not go through. Try again or ' })}<a className="font-bold underline" href={`${ACADEMY_WA}?text=${encodeURIComponent(L({ ar: `عايز أحجز حصة مجانية. الاسم: ${f.name}`, en: `I want to book a free session. Name: ${f.name}` }))}`} target="_blank" rel="noopener noreferrer">{L({ ar: 'ابعتلنا على واتساب', en: 'message us on WhatsApp' })}</a></p>}
          <button type="submit" className="btn btn-cta w-full" disabled={status === 'sending'} aria-busy={status === 'sending'}>{status === 'sending' ? L({ ar: 'بنبعت طلبك…', en: 'Sending your request…' }) : L({ ar: 'احجز حصتي المجانية', en: 'Book my free session' })}</button>
          <p className="muted text-center text-xs">{L({ ar: 'بنستخدم بياناتك عشان نحدد الميعاد بس. ', en: 'We only use your details to set your session. ' })}<Link to="/policies" className="underline">{L({ ar: 'سياسة الخصوصية', en: 'Privacy policy' })}</Link></p>
        </form>
      </div>
      <p className="muted mt-8 text-center text-sm">{L({ ar: 'جربت الحصة المجانية قبل كده؟ ', en: 'Already had your free session? ' })}<Link to="/book" className="font-bold text-[var(--link)] underline">{t('bookPaid')}</Link></p>
    </section>
  )
}
