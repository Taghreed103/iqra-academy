import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img, teachers, plans, paths } from '../lib/data'
import { useAdmin, login, logout, seedDemo } from '../lib/admin'

/* ---------- Simple local "orders" store (demo, saved in this browser) ---------- */
const KEY = 'iqra-orders'
export const STATUSES = ['received', 'paid', 'confirmed', 'scheduled', 'completed', 'cancelled']
export const S_LABEL = {
  received: { ar: 'تم الاستلام', en: 'Received' }, paid: { ar: 'تم الدفع (تجريبي)', en: 'Paid (test)' },
  confirmed: { ar: 'مؤكد', en: 'Confirmed' }, scheduled: { ar: 'تمت الجدولة', en: 'Scheduled' },
  completed: { ar: 'مكتمل', en: 'Completed' }, cancelled: { ar: 'ملغي', en: 'Cancelled' },
}
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const save = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)) } catch {} }
const COUPONS = { IQRA10: 0.10, FAMILY15: 0.15 }

function Wrap({ title, sub, children }) {
  return <section className="wrap max-w-4xl py-16"><h1 className="text-3xl font-black md:text-4xl">{title}</h1>{sub && <p className="muted mt-3">{sub}</p>}<div className="mt-10">{children}</div></section>
}
function Badge({ s, L }) {
  const c = s === 'cancelled' ? 'bg-red-100 text-red-700' : s === 'completed' ? 'bg-brand text-white' : 'bg-brand-100 text-brand'
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${c}`}>{L(S_LABEL[s])}</span>
}

/* ---------- Checkout for monthly plans: cart summary, coupon, payment (simulated) ---------- */
export function Checkout() {
  const { L, t } = usePrefs()
  const [sp] = useSearchParams()
  const [plan, setPlan] = useState(sp.get('plan') || 'standard')
  const [teacher, setTeacher] = useState('ahmed')
  const [path, setPath] = useState('hifz')
  const [code, setCode] = useState(''); const [applied, setApplied] = useState(null); const [cErr, setCErr] = useState('')
  const [pay, setPay] = useState('card')
  const [f, setF] = useState({ name: '', phone: '', email: '' }); const [err, setErr] = useState({})
  const [done, setDone] = useState(null)
  const P = plans.find((p) => p.id === plan); const T = teachers.find((x) => x.id === teacher)
  const disc = applied ? Math.round(P.price * COUPONS[applied]) : 0
  const total = P.price - disc
  const apply = () => { const k = code.trim().toUpperCase(); if (COUPONS[k]) { setApplied(k); setCErr('') } else { setApplied(null); setCErr(L({ ar: 'كود الخصم غير صحيح', en: 'Invalid coupon code' })) } }
  const submit = () => {
    const e = {}
    if (f.name.trim().length < 2) e.name = L({ ar: 'اكتب الاسم', en: 'Enter a name' })
    if (!/^\+?[\d\s]{8,}$/.test(f.phone)) e.phone = L({ ar: 'رقم موبايل غير صحيح', en: 'Invalid phone number' })
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = L({ ar: 'إيميل غير صحيح', en: 'Invalid email' })
    setErr(e); if (Object.keys(e).length) return
    const o = { id: 'IQ-' + Date.now().toString().slice(-6), plan, teacher, path, pay, coupon: applied, price: P.price, discount: disc, total, ...f, status: 'received', history: [{ s: 'received', at: new Date().toISOString() }] }
    if (pay !== 'cash') { o.status = 'paid'; o.history.push({ s: 'paid', at: new Date().toISOString() }) }
    const all = load(); all.unshift(o); save(all); setDone(o); scrollTo({ top: 0 })
  }
  if (done) return (
    <Wrap title={L({ ar: 'تم استلام طلبك 🎉', en: 'Order received 🎉' })} sub={L({ ar: `رقم الطلب ${done.id}. هنأكد مع المعلم ونبعتلك الجدول على واتساب.`, en: `Order ${done.id}. We'll confirm with the teacher and send your schedule on WhatsApp.` })}>
      <div className="card p-6"><div className="flex flex-wrap items-center justify-between gap-3"><b>{L(P.name)} · {L(T.name)}</b><Badge s={done.status} L={L} /></div><p className="muted mt-2 text-sm">{L({ ar: 'الإجمالي', en: 'Total' })}: <b>{done.total} {t('egp')}</b>{done.coupon && ` · ${done.coupon}`}</p></div>
      <div className="card mt-6 p-6"><b>{L({ ar: 'ممكن يعجبك كمان', en: 'You may also like' })}</b><p className="muted mt-2 text-sm">{L({ ar: 'أضف مسار التجويد لطفلك بخصم 15% بكود FAMILY15.', en: 'Add the Tajweed path for your child with 15% off using FAMILY15.' })}</p><Link to="/paths" className="btn btn-ghost mt-4">{t('paths')}</Link></div>
      <div className="mt-8 flex flex-wrap gap-3"><Link to="/my-bookings" className="btn btn-cta">{L({ ar: 'تابع طلباتي', en: 'Track my orders' })}</Link><Link to="/" className="btn btn-ghost">{t('home')}</Link></div>
    </Wrap>)
  const field = (id, label, type = 'text') => <div><label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label><input id={id} type={type} className={`field ${err[id] ? 'border-red-600' : ''}`} value={f[id]} onChange={(e) => { setF((s) => ({ ...s, [id]: e.target.value })); setErr((x) => ({ ...x, [id]: undefined })) }} aria-invalid={!!err[id]} />{err[id] && <p className="mt-1 text-sm text-red-600" role="alert">{err[id]}</p>}</div>
  return (
    <Wrap title={L({ ar: 'إتمام الاشتراك', en: 'Checkout' })} sub={L({ ar: 'الدفع هنا تجريبي للعرض فقط، ومفيش أي بيانات بطاقة حقيقية بتتسجل.', en: 'Payment here is a test simulation only. No real card details are collected.' })}>
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div><label htmlFor="plan" className="mb-1.5 block text-sm font-bold">{L({ ar: 'الباقة', en: 'Plan' })}</label><select id="plan" className="field" value={plan} onChange={(e) => setPlan(e.target.value)}>{plans.map((p) => <option key={p.id} value={p.id}>{L(p.name)} · {p.sessions} {t('sessions')} · {p.price} {t('egp')}</option>)}</select></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="path" className="mb-1.5 block text-sm font-bold">{t('paths')}</label><select id="path" className="field" value={path} onChange={(e) => setPath(e.target.value)}>{paths.map((p) => <option key={p.id} value={p.id}>{L(p.title)}</option>)}</select></div>
            <div><label htmlFor="teacher" className="mb-1.5 block text-sm font-bold">{t('teachers')}</label><select id="teacher" className="field" value={teacher} onChange={(e) => setTeacher(e.target.value)}>{teachers.map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}</select></div></div>
          <div className="grid gap-4 sm:grid-cols-2">{field('name', L({ ar: 'الاسم', en: 'Name' }))}{field('phone', L({ ar: 'الموبايل (واتساب)', en: 'Mobile (WhatsApp)' }), 'tel')}{field('email', L({ ar: 'الإيميل (اختياري)', en: 'Email (optional)' }), 'email')}</div>
          <fieldset><legend className="mb-3 font-bold">{L({ ar: 'طريقة الدفع (تجريبي)', en: 'Payment method (test)' })}</legend><div className="grid gap-3 sm:grid-cols-2">{[['card', { ar: 'بطاقة (وضع الاختبار)', en: 'Card (test mode)' }], ['wallet', { ar: 'فودافون كاش (محاكاة)', en: 'Vodafone Cash (simulated)' }], ['fawry', { ar: 'فوري (محاكاة)', en: 'Fawry (simulated)' }], ['cash', { ar: 'الدفع بعد التأكيد', en: 'Pay after confirmation' }]].map(([k, l]) => <label key={k} className={`card flex cursor-pointer items-center gap-3 p-4 ${pay === k ? 'border-brand ring-2 ring-brand' : ''}`}><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} />{L(l)}</label>)}</div></fieldset>
        </div>
        <aside className="card h-fit space-y-4 p-6">
          <b className="text-lg">{L({ ar: 'ملخص الطلب', en: 'Order summary' })}</b>
          <div className="flex items-center gap-3"><img src={img(T.photo)} alt={L(T.name)} width="48" height="48" className="size-12 rounded-xl bg-mint" /><div className="text-sm"><b className="block">{L(P.name)}</b><span className="muted">{P.sessions} {t('sessions')} · {L(T.name)}</span></div></div>
          <div className="flex gap-2"><input aria-label={L({ ar: 'كود الخصم', en: 'Coupon code' })} placeholder="IQRA10" className="field" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" className="btn btn-ghost" onClick={apply}>{L({ ar: 'تطبيق', en: 'Apply' })}</button></div>
          {cErr && <p className="text-sm text-red-600" role="alert">{cErr}</p>}
          <dl className="space-y-2 border-t border-[var(--line)] pt-4 text-sm"><div className="flex justify-between"><dt>{L({ ar: 'السعر', en: 'Price' })}</dt><dd>{P.price} {t('egp')}</dd></div>{applied && <div className="flex justify-between text-[var(--link)]"><dt>{L({ ar: 'خصم', en: 'Discount' })} {applied}</dt><dd>−{disc} {t('egp')}</dd></div>}<div className="flex justify-between text-lg font-black"><dt>{L({ ar: 'الإجمالي', en: 'Total' })}</dt><dd>{total} {t('egp')}</dd></div></dl>
          <button type="button" className="btn btn-cta w-full" onClick={submit}>{L({ ar: 'تأكيد الطلب', en: 'Place order' })}</button>
          <p className="muted text-xs">{L({ ar: 'بالضغط بتوافق على ', en: 'By ordering you accept the ' })}<Link to="/policies" className="underline">{L({ ar: 'سياسة الإلغاء والخصوصية', en: 'cancellation & privacy policy' })}</Link></p>
        </aside>
      </div>
    </Wrap>
  )
}

/* ---------- Customer order tracking ---------- */
export function MyBookings() {
  const { L, t } = usePrefs()
  const [all] = useState(load)
  return (
    <Wrap title={L({ ar: 'طلباتي وحجوزاتي', en: 'My orders & bookings' })} sub={L({ ar: 'الطلبات محفوظة على المتصفح ده (نسخة تجريبية).', en: 'Orders are stored in this browser (demo version).' })}>
      {!all.length ? <div className="card p-10 text-center"><img src={img('state-empty-bookings')} alt="" width="200" height="160" className="mx-auto w-48" /><p className="mt-4 font-bold">{L({ ar: 'لسه مفيش طلبات', en: 'No orders yet' })}</p><Link to="/pricing" className="btn btn-cta mt-6">{t('pricing')}</Link></div>
        : <ul className="space-y-4">{all.map((o) => { const P = plans.find((p) => p.id === o.plan); const T = teachers.find((x) => x.id === o.teacher); return (
          <li key={o.id} className="card p-6"><div className="flex flex-wrap items-center justify-between gap-3"><b>{o.id} · {L(P.name)} · {L(T.name)}</b><Badge s={o.status} L={L} /></div>
            <p className="muted mt-1 text-sm">{o.total} {t('egp')}{o.coupon ? ` · ${o.coupon}` : ''}</p>
            <ol className="mt-4 flex flex-wrap gap-2 text-xs">{o.history.map((h, i) => <li key={i} className="rounded-lg bg-[var(--subtle)] px-2 py-1">{L(S_LABEL[h.s])} · {new Date(h.at).toLocaleString()}</li>)}</ol></li>) })}</ul>}
    </Wrap>
  )
}

/* ---------- Admin demo: receive and process orders (status changes) ---------- */
export function Admin() {
  const admin = useAdmin()
  return admin ? <AdminPanel /> : <AdminLogin />
}
function AdminLogin() {
  const { L } = usePrefs()
  const [pin, setPin] = useState(''); const [bad, setBad] = useState(false)
  const go = (e) => { e.preventDefault(); if (login(pin)) { if (!load().length) seedDemo() } else setBad(true) }
  return (
    <Wrap title={L({ ar: 'دخول الأدمن', en: 'Admin sign-in' })} sub={L({ ar: 'لوحة الإدارة والإشعارات بتظهر للأدمن بس.', en: 'The admin panel and notifications are visible to the admin only.' })}>
      <form onSubmit={go} className="card max-w-sm space-y-4 p-6"><label htmlFor="pin" className="block text-sm font-bold">{L({ ar: 'كود الدخول', en: 'Access code' })}</label><input id="pin" type="password" className="field" value={pin} onChange={(e) => { setPin(e.target.value); setBad(false) }} autoComplete="off" />{bad && <p className="text-sm text-red-600" role="alert">{L({ ar: 'الكود غلط', en: 'Wrong code' })}</p>}<button className="btn btn-cta w-full">{L({ ar: 'دخول', en: 'Sign in' })}</button></form>
    </Wrap>)
}
function AdminPanel() {
  const { L, t } = usePrefs()
  const [all, setAll] = useState(load)
  const setStatus = (id, s) => { const n = all.map((o) => o.id === id ? { ...o, status: s, history: [...o.history, { s, at: new Date().toISOString() }] } : o); setAll(n); save(n) }
  const revenue = all.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0)
  return (
    <Wrap title={L({ ar: 'لوحة الإدارة (تجريبية)', en: 'Admin panel (demo)' })} sub={L({ ar: 'استلام الطلبات وتغيير حالتها. بيانات تجريبية فقط.', en: 'Receive orders and update their status. Demo data only.' })}>
      <button type="button" onClick={logout} className="btn btn-ghost mb-6">{L({ ar: 'تسجيل خروج', en: 'Sign out' })}</button>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">{[[{ ar: 'الطلبات', en: 'Orders' }, all.length], [{ ar: 'الإيراد', en: 'Revenue' }, `${revenue} ${t('egp')}`], [{ ar: 'متوسط الطلب', en: 'Avg. order' }, all.length ? `${Math.round(revenue / Math.max(1, all.filter((o) => o.status !== 'cancelled').length))} ${t('egp')}` : '—']].map(([l, v], i) => <div key={i} className="card p-5"><span className="muted text-sm">{L(l)}</span><b className="block text-2xl">{v}</b></div>)}</div>
      {!all.length ? <p className="muted">{L({ ar: 'مفيش طلبات. اعمل طلب من صفحة الأسعار.', en: 'No orders. Place one from the Pricing page.' })}</p> :
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-start"><th className="p-2 text-start">ID</th><th className="p-2 text-start">{L({ ar: 'العميل', en: 'Customer' })}</th><th className="p-2 text-start">{L({ ar: 'الإجمالي', en: 'Total' })}</th><th className="p-2 text-start">{L({ ar: 'الحالة', en: 'Status' })}</th></tr></thead>
          <tbody>{all.map((o) => <tr key={o.id} className="border-t border-[var(--line)]"><td className="p-2 font-bold">{o.id}</td><td className="p-2">{o.name}</td><td className="p-2">{o.total}</td><td className="p-2"><select aria-label="status" className="field py-1" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{STATUSES.map((s) => <option key={s} value={s}>{L(S_LABEL[s])}</option>)}</select></td></tr>)}</tbody></table></div>}
    </Wrap>
  )
}

/* ---------- Contact / support ---------- */
export function Contact() {
  const { L } = usePrefs()
  const [f, setF] = useState({ name: '', email: '', msg: '' }); const [err, setErr] = useState({}); const [sent, setSent] = useState(false)
  const send = (e) => { e.preventDefault(); const x = {}; if (f.name.trim().length < 2) x.name = L({ ar: 'اكتب الاسم', en: 'Enter a name' }); if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = L({ ar: 'إيميل غير صحيح', en: 'Invalid email' }); if (f.msg.trim().length < 10) x.msg = L({ ar: 'الرسالة قصيرة', en: 'Message is too short' }); setErr(x); if (!Object.keys(x).length) setSent(true) }
  return (
    <Wrap title={L({ ar: 'تواصل معنا', en: 'Contact & support' })} sub={L({ ar: 'بنرد خلال 24 ساعة. للاستفسار السريع كلمنا واتساب.', en: 'We reply within 24 hours. For quick questions, message us on WhatsApp.' })}>
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
        {sent ? <div className="card p-8"><b className="text-xl">{L({ ar: 'وصلتنا رسالتك ✅', en: 'Message received ✅' })}</b><p className="muted mt-2">{L({ ar: 'رقم التذكرة', en: 'Ticket' })} #{Date.now().toString().slice(-5)}</p></div> :
          <form noValidate onSubmit={send} className="space-y-4">{[['name', { ar: 'الاسم', en: 'Name' }, 'text'], ['email', { ar: 'الإيميل', en: 'Email' }, 'email']].map(([k, l, ty]) => <div key={k}><label htmlFor={k} className="mb-1.5 block text-sm font-bold">{L(l)}</label><input id={k} type={ty} className="field" value={f[k]} onChange={(e) => setF((s) => ({ ...s, [k]: e.target.value }))} />{err[k] && <p className="mt-1 text-sm text-red-600" role="alert">{err[k]}</p>}</div>)}
            <div><label htmlFor="msg" className="mb-1.5 block text-sm font-bold">{L({ ar: 'رسالتك', en: 'Message' })}</label><textarea id="msg" rows="5" className="field" value={f.msg} onChange={(e) => setF((s) => ({ ...s, msg: e.target.value }))} />{err.msg && <p className="mt-1 text-sm text-red-600" role="alert">{err.msg}</p>}</div>
            <button className="btn btn-cta">{L({ ar: 'إرسال', en: 'Send' })}</button></form>}
        <aside className="card space-y-3 p-6 text-sm"><b>{L({ ar: 'طرق التواصل', en: 'Reach us' })}</b><p>WhatsApp: <a className="underline" href="https://wa.me/201021012724"><bdi dir="ltr">+20 102 101 2724</bdi></a></p><p>Email: <a className="underline" href="mailto:engtaghreedsaid@gmail.com">engtaghreedsaid@gmail.com</a></p><p className="muted">{L({ ar: 'مواعيد الدعم: يوميًا 9 ص – 11 م (بتوقيت القاهرة)', en: 'Support hours: daily 9 AM – 11 PM (Cairo time)' })}</p><Link to="/policies" className="underline">{L({ ar: 'السياسات', en: 'Policies' })}</Link></aside>
      </div>
    </Wrap>
  )
}

/* ---------- Policies ---------- */
export function Policies() {
  const { L } = usePrefs()
  const items = [
    [{ ar: 'الإلغاء وإعادة الجدولة', en: 'Cancellation & rescheduling' }, { ar: 'تقدر تلغي أو تأجل الحصة مجانًا قبلها بـ 12 ساعة. لو المعلم اعتذر، بنعيد جدولة الحصة أو نرجع قيمتها.', en: 'Cancel or reschedule free of charge up to 12 hours before a session. If a teacher cancels, the session is rescheduled or refunded.' }],
    [{ ar: 'الاسترجاع', en: 'Refunds' }, { ar: 'استرجاع كامل خلال 7 أيام من الاشتراك لو محضرتش أكتر من حصة واحدة، والحصص المتبقية بتترد بنسبتها بعد كده.', en: 'Full refund within 7 days of subscribing if no more than one session was attended; remaining sessions are refunded pro rata after that.' }],
    [{ ar: 'الخصوصية', en: 'Privacy' }, { ar: 'بنجمع الاسم والموبايل والإيميل بس لتنظيم الحصص. مش بنبيع البيانات، ومش بنجمع بيانات بطاقات (الدفع في النسخة دي تجريبي).', en: 'We only collect name, phone and email to organise sessions. We never sell data and never collect card details (payment in this version is simulated).' }],
    [{ ar: 'الدعم', en: 'Support' }, { ar: 'رد خلال 24 ساعة على الإيميل أو واتساب.', en: 'Reply within 24 hours by email or WhatsApp.' }],
  ]
  return <Wrap title={L({ ar: 'السياسات', en: 'Policies' })}><div className="space-y-4">{items.map(([h, p], i) => <div key={i} className="card p-6"><h2 className="text-lg font-bold">{L(h)}</h2><p className="muted mt-2">{L(p)}</p></div>)}</div></Wrap>
}
