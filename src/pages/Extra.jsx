import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img, teachers, plans, paths } from '../lib/data'
import { useAdmin, login, logout, isToday, seen, markSeen } from '../lib/admin'
import { NotifItem, isPayment } from '../components/Notify'
import { hasDB, saveRequest, listRequests, updateRequest, deleteRequest, visitStats, onRequestsChange, trackRequest, listChanges, decideChange, onTableChange, listReports, addReport } from '../lib/db'
import { useStudent } from '../lib/student'

export const STATUSES = ['received', 'paid', 'confirmed', 'scheduled', 'completed', 'cancelled']
export const S_LABEL = {
  received: { ar: 'تم الاستلام', en: 'Received' }, paid: { ar: 'تم الدفع (تجريبي)', en: 'Paid (test)' },
  confirmed: { ar: 'مؤكد', en: 'Confirmed' }, scheduled: { ar: 'تمت الجدولة', en: 'Scheduled' },
  completed: { ar: 'مكتمل', en: 'Completed' }, cancelled: { ar: 'ملغي', en: 'Cancelled' },
}
const COUPONS = { IQRA10: 0.10, FAMILY15: 0.15 }
const MINE = 'iqra-my-refs'
const myRefs = () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]') } catch { return [] } }
export const rememberMine = (r) => { try { localStorage.setItem(MINE, JSON.stringify([{ ref: r.ref, phone: r.phone, type: r.type, at: r.created_at }, ...myRefs()].slice(0, 20))) } catch {} }
const waLink = (phone, text) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0(?=1)/, '20')}?text=${encodeURIComponent(text)}`

function Wrap({ title, sub, children, wide }) {
  return <section className={`wrap ${wide ? '' : 'max-w-4xl'} py-16`}><h1 className="text-3xl font-black md:text-4xl">{title}</h1>{sub && <p className="muted mt-3">{sub}</p>}<div className="mt-10">{children}</div></section>
}
function Badge({ s, L }) {
  const c = s === 'cancelled' ? 'bg-red-100 text-red-700' : s === 'completed' ? 'bg-brand text-white' : 'bg-brand-100 text-brand'
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${c}`}>{L(S_LABEL[s] || S_LABEL.received)}</span>
}

/* ---------- Checkout + simulated payment gateway (test mode, no real money) ---------- */
const METHODS = [['card', { ar: 'بطاقة بنكية', en: 'Bank card' }, '💳'], ['wallet', { ar: 'محفظة (فودافون كاش…)', en: 'Mobile wallet' }, '📱'], ['instapay', { ar: 'إنستاباي', en: 'InstaPay' }, '⚡'], ['fawry', { ar: 'فوري', en: 'Fawry' }, '🏪']]
export const METHOD_LABEL = Object.fromEntries(METHODS.map(([k, l]) => [k, l]))
function Gateway({ amount, method, onClose, onPaid, L, t }) {
  const [st, setSt] = useState('form'); const [e, setE] = useState(''); const [c, setC] = useState({ num: '', exp: '', cvv: '', holder: '', phone: '', otp: '' })
  const fawryRef = useMemo(() => String(Math.floor(100000000 + Math.random() * 899999999)), [])
  const set = (k) => (ev) => { setC((x) => ({ ...x, [k]: ev.target.value })); setE('') }
  const run = (ok) => { setSt('processing'); setTimeout(() => ok ? (setSt('ok'), setTimeout(() => onPaid('TX-' + Date.now().toString(36).toUpperCase()), 900)) : (setSt('form'), setE(L({ ar: 'العملية اترفضت من البنك (بطاقة اختبار مرفوضة). جرّب بطاقة تانية.', en: 'Declined by the bank (test decline card). Try another card.' }))), 1800) }
  const pay = () => {
    if (method === 'card') { const n = c.num.replace(/\s/g, ''); if (n.length < 16) return setE(L({ ar: 'رقم البطاقة ناقص', en: 'Card number incomplete' })); if (!/^\d\d\/\d\d$/.test(c.exp)) return setE(L({ ar: 'تاريخ الانتهاء MM/YY', en: 'Expiry MM/YY' })); if (c.cvv.length < 3) return setE('CVV'); return run(n !== '4000000000000002') }
    if (method === 'wallet' || method === 'instapay') { if (st === 'form') { if (!/^01\d{9}$/.test(c.phone.replace(/\s/g, ''))) return setE(L({ ar: 'اكتب رقم موبايل مصري صحيح (11 رقم)', en: 'Enter a valid 11-digit Egyptian mobile' })); return setSt('otp') } }
    if (st === 'otp') { if (c.otp !== '123456') return setE(L({ ar: 'الكود غلط. في وضع الاختبار الكود هو 123456', en: 'Wrong code. In test mode use 123456' })); return run(true) }
    if (method === 'fawry') return run(true)
  }
  const fmt = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Payment">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white text-[#0B1F17] shadow-2xl">
        <div className="flex items-center justify-between bg-[#0B1F17] px-6 py-4 text-white"><b>🔒 Iqra Pay</b><span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-black text-black">TEST MODE</span></div>
        <div className="space-y-4 p-6">
          <div className="flex items-baseline justify-between"><span className="text-sm text-gray-500">{L({ ar: 'المبلغ المطلوب', en: 'Amount due' })}</span><b className="text-3xl">{amount} {t('egp')}</b></div>
          {st === 'processing' && <div className="py-10 text-center"><div className="mx-auto size-12 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" /><p className="mt-4 font-bold">{L({ ar: 'جاري تنفيذ العملية…', en: 'Processing payment…' })}</p></div>}
          {st === 'ok' && <div className="py-10 text-center"><div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-600 text-3xl text-white">✓</div><p className="mt-4 text-lg font-black">{L({ ar: 'تم الدفع بنجاح', en: 'Payment successful' })}</p></div>}
          {st === 'form' && method === 'card' && <div className="space-y-3">
            <input className="field" inputMode="numeric" placeholder="4242 4242 4242 4242" value={c.num} onChange={(ev) => setC((x) => ({ ...x, num: fmt(ev.target.value) }))} aria-label="Card number" />
            <input className="field" placeholder={L({ ar: 'الاسم على البطاقة', en: 'Name on card' })} value={c.holder} onChange={set('holder')} />
            <div className="grid grid-cols-2 gap-3"><input className="field" placeholder="MM/YY" value={c.exp} onChange={(ev) => { let v = ev.target.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); setC((x) => ({ ...x, exp: v })) }} aria-label="Expiry" /><input className="field" inputMode="numeric" placeholder="CVV" value={c.cvv} onChange={(ev) => setC((x) => ({ ...x, cvv: ev.target.value.replace(/\D/g, '').slice(0, 4) }))} aria-label="CVV" /></div>
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{L({ ar: 'بطاقة اختبار ناجحة: 4242 4242 4242 4242 · أي تاريخ مستقبلي · أي CVV. بطاقة مرفوضة: 4000 0000 0000 0002', en: 'Success test card: 4242 4242 4242 4242 · any future date · any CVV. Decline card: 4000 0000 0000 0002' })}</p></div>}
          {st === 'form' && (method === 'wallet' || method === 'instapay') && <div className="space-y-3"><input className="field" inputMode="tel" placeholder="01xxxxxxxxx" value={c.phone} onChange={set('phone')} aria-label="Mobile" /><p className="text-xs text-gray-500">{L({ ar: 'هيوصلك كود تأكيد على الموبايل (في وضع الاختبار: 123456)', en: "You'll get a confirmation code (test mode: 123456)" })}</p></div>}
          {st === 'otp' && <div className="space-y-3"><p className="text-sm">{L({ ar: `اكتب الكود اللي وصل على ${c.phone}`, en: `Enter the code sent to ${c.phone}` })}</p><input className="field text-center text-2xl tracking-[0.5em]" inputMode="numeric" maxLength={6} value={c.otp} onChange={set('otp')} aria-label="OTP" autoFocus /><p className="text-xs text-gray-500">{L({ ar: 'كود الاختبار: 123456', en: 'Test code: 123456' })}</p></div>}
          {st === 'form' && method === 'fawry' && <div className="rounded-2xl border-2 border-dashed border-gray-300 p-5 text-center"><span className="text-sm text-gray-500">{L({ ar: 'الرقم المرجعي لفوري', en: 'Fawry reference' })}</span><b className="block text-3xl tracking-widest">{fawryRef}</b><p className="mt-2 text-xs text-gray-500">{L({ ar: 'في الحقيقة هتدفعه من أي منفذ فوري. في الاختبار دوس «محاكاة الدفع».', en: 'In real life you pay it at any Fawry outlet. In test mode press “Simulate payment”.' })}</p></div>}
          {e && <p className="text-sm font-bold text-red-600" role="alert">{e}</p>}
          {(st === 'form' || st === 'otp') && <div className="flex gap-3"><button type="button" className="btn btn-cta flex-1" onClick={pay}>{method === 'fawry' ? L({ ar: 'محاكاة الدفع', en: 'Simulate payment' }) : st === 'otp' ? L({ ar: 'تأكيد', en: 'Confirm' }) : method === 'card' ? L({ ar: `ادفع ${amount} ج`, en: `Pay ${amount} EGP` }) : L({ ar: 'ابعت الكود', en: 'Send code' })}</button><button type="button" className="btn btn-ghost" onClick={onClose}>{L({ ar: 'إلغاء', en: 'Cancel' })}</button></div>}
          <p className="text-center text-[11px] text-gray-400">{L({ ar: 'بوابة تجريبية للعرض. مفيش أي فلوس حقيقية بتتحرك ومفيش بيانات بطاقات بتتحفظ.', en: 'Demo gateway. No real money moves and no card data is stored.' })}</p>
        </div>
      </div>
    </div>)
}

export function Checkout() {
  const { L, t, lang, isAr } = usePrefs()
  const [sp] = useSearchParams()
  const [plan, setPlan] = useState(sp.get('plan') || 'standard')
  const [teacher, setTeacher] = useState(sp.get('teacher') || 'ahmed')
  const [path, setPath] = useState(sp.get('path') || 'hifz')
  const slotRaw = sp.get('slot') || ''; const slot = slotRaw ? slotRaw.split('|')[isAr ? 0 : 1] : ''
  const [code, setCode] = useState(''); const [applied, setApplied] = useState(null); const [cErr, setCErr] = useState('')
  const [pay, setPay] = useState('card'); const [gw, setGw] = useState(false)
  const [f, setF] = useState({ name: sp.get('name') || '', phone: sp.get('phone') || '', email: sp.get('email') || '' }); const [err, setErr] = useState({})
  const [done, setDone] = useState(null)
  const me = useStudent()
  useEffect(() => { if (me) setF((x) => ({ name: x.name || me.name || '', phone: x.phone || me.phone || '', email: x.email || me.email || '' })) }, [me])
  const P = plans.find((p) => p.id === plan); const T = teachers.find((x) => x.id === teacher); const PA = paths.find((p) => p.id === path)
  const disc = applied ? Math.round(P.price * COUPONS[applied]) : 0
  const total = P.price - disc
  const apply = () => { const k = code.trim().toUpperCase(); if (COUPONS[k]) { setApplied(k); setCErr('') } else { setApplied(null); setCErr(L({ ar: 'كود الخصم غير صحيح', en: 'Invalid coupon code' })) } }
  const start = () => {
    const e = {}
    if (f.name.trim().length < 2) e.name = L({ ar: 'اكتب الاسم', en: 'Enter a name' })
    if (!/^\+?[\d\s]{8,}$/.test(f.phone)) e.phone = L({ ar: 'رقم موبايل غير صحيح', en: 'Invalid phone number' })
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = L({ ar: 'إيميل غير صحيح', en: 'Invalid email' })
    setErr(e); if (!Object.keys(e).length) setGw(true)
  }
  const paid = async (tx) => {
    const row = await saveRequest({ type: 'order', name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || null, plan, teacher, path, slot: slotRaw || null, pay, coupon: applied, price: P.price, discount: disc, total, lang, status: 'paid', notes: `${tx} · test payment` })
    rememberMine(row); setGw(false); setDone({ ...row, tx }); scrollTo({ top: 0 })
  }
  if (done) return (
    <Wrap title={L({ ar: 'تم الدفع والحجز بنجاح 🎉', en: 'Paid & booked 🎉' })} sub={L({ ar: 'ده إيصالك. هنبعتلك تفاصيل أول حصة على الموبايل.', en: "Here's your receipt. We'll send your first-session details to your phone." })}>
      <div className="card p-6"><div className="flex flex-wrap items-center justify-between gap-3"><b className="text-lg">{L({ ar: 'إيصال الدفع', en: 'Payment receipt' })}</b><Badge s="paid" L={L} /></div>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">{[[{ ar: 'رقم الحجز', en: 'Booking ref' }, done.ref], [{ ar: 'رقم العملية', en: 'Transaction' }, done.tx], [{ ar: 'الاسم', en: 'Name' }, done.name], [{ ar: 'الموبايل', en: 'Mobile' }, done.phone], [{ ar: 'الباقة', en: 'Plan' }, `${L(P.name)} · ${P.sessions} ${t('sessions')}`], [{ ar: 'المسار', en: 'Path' }, L(PA.title)], [{ ar: 'المعلم', en: 'Teacher' }, L(T.name)], ...(slot ? [[{ ar: 'أول ميعاد', en: 'First session' }, slot]] : []), [{ ar: 'طريقة الدفع', en: 'Method' }, L(METHOD_LABEL[pay])], [{ ar: 'المدفوع', en: 'Paid' }, `${done.total} ${t('egp')}${done.coupon ? ` (${done.coupon})` : ''}`]].map(([l, v], i) => <div key={i} className="flex justify-between gap-3 border-b border-[var(--line)] pb-2"><dt className="muted">{L(l)}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        <button type="button" className="btn btn-ghost mt-5" onClick={() => print()}>{L({ ar: 'طباعة الإيصال', en: 'Print receipt' })}</button></div>
      <div className="mt-8 flex flex-wrap gap-3"><Link to={me ? '/account' : '/my-bookings'} className="btn btn-cta">{L({ ar: 'تابع حجوزاتي', en: 'Track my bookings' })}</Link><Link to="/" className="btn btn-ghost">{t('home')}</Link></div>
    </Wrap>)
  const field = (id, label, type = 'text') => <div><label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label><input id={id} type={type} className={`field ${err[id] ? 'border-red-600' : ''}`} value={f[id]} onChange={(e) => { setF((s) => ({ ...s, [id]: e.target.value })); setErr((x) => ({ ...x, [id]: undefined })) }} aria-invalid={!!err[id]} />{err[id] && <p className="mt-1 text-sm text-red-600" role="alert">{err[id]}</p>}</div>
  return (
    <Wrap title={L({ ar: 'الدفع وتأكيد الحجز', en: 'Checkout' })} sub={L({ ar: 'راجع بيانات حجزك واختار طريقة الدفع. (وضع اختبار: مفيش فلوس حقيقية بتتحرك)', en: 'Review your booking and choose how to pay. (Test mode: no real money moves)' })}>
      {hasDB && me === null && <p className="card mb-6 p-4 text-sm">💡 {L({ ar: 'عندك حساب؟ ', en: 'Have an account? ' })}<Link to="/account" className="font-bold underline">{L({ ar: 'سجّل دخول', en: 'Sign in' })}</Link>{L({ ar: ' عشان الحجز يتحفظ في حسابك وتقدر تطلب إلغاء أو تغيير الميعاد.', en: ' so this booking is saved to your account and you can request changes.' })}</p>}
            <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div><label htmlFor="plan" className="mb-1.5 block text-sm font-bold">{L({ ar: 'الباقة', en: 'Plan' })}</label><select id="plan" className="field" value={plan} onChange={(e) => setPlan(e.target.value)}>{plans.map((p) => <option key={p.id} value={p.id}>{L(p.name)} · {p.sessions} {t('sessions')} · {p.price} {t('egp')}</option>)}</select></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="path" className="mb-1.5 block text-sm font-bold">{t('paths')}</label><select id="path" className="field" value={path} onChange={(e) => setPath(e.target.value)}>{paths.map((p) => <option key={p.id} value={p.id}>{L(p.title)}</option>)}</select></div>
            <div><label htmlFor="teacher" className="mb-1.5 block text-sm font-bold">{t('teachers')}</label><select id="teacher" className="field" value={teacher} onChange={(e) => setTeacher(e.target.value)}>{teachers.map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}</select></div></div>
          <div className="grid gap-4 sm:grid-cols-2">{field('name', L({ ar: 'الاسم', en: 'Name' }))}{field('phone', L({ ar: 'الموبايل', en: 'Mobile' }), 'tel')}{field('email', L({ ar: 'الإيميل (اختياري)', en: 'Email (optional)' }), 'email')}</div>
          <fieldset><legend className="mb-3 font-bold">{L({ ar: 'طريقة الدفع', en: 'Payment method' })}</legend><div className="grid gap-3 sm:grid-cols-2">{METHODS.map(([k, l, ic]) => <label key={k} className={`card flex cursor-pointer items-center gap-3 p-4 ${pay === k ? 'border-brand ring-2 ring-brand' : ''}`}><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} /><span className="text-xl">{ic}</span>{L(l)}</label>)}</div></fieldset>
        </div>
        <aside className="card h-fit space-y-4 p-6">
          <b className="text-lg">{L({ ar: 'ملخص الحجز', en: 'Booking summary' })}</b>
          <div className="flex items-center gap-3"><img src={img(T.photo)} alt={L(T.name)} width="48" height="48" className="size-12 rounded-xl bg-mint" /><div className="text-sm"><b className="block">{L(P.name)} · {L(PA.title)}</b><span className="muted">{P.sessions} {t('sessions')} · {L(T.name)}</span>{slot && <span className="muted block">🗓 {slot}</span>}</div></div>
          <div className="flex gap-2"><input aria-label={L({ ar: 'كود الخصم', en: 'Coupon code' })} placeholder="IQRA10" className="field" value={code} onChange={(e) => setCode(e.target.value)} /><button type="button" className="btn btn-ghost" onClick={apply}>{L({ ar: 'تطبيق', en: 'Apply' })}</button></div>
          {cErr && <p className="text-sm text-red-600" role="alert">{cErr}</p>}
          <dl className="space-y-2 border-t border-[var(--line)] pt-4 text-sm"><div className="flex justify-between"><dt>{L({ ar: 'السعر', en: 'Price' })}</dt><dd>{P.price} {t('egp')}</dd></div>{applied && <div className="flex justify-between text-[var(--link)]"><dt>{L({ ar: 'خصم', en: 'Discount' })} {applied}</dt><dd>−{disc} {t('egp')}</dd></div>}<div className="flex justify-between text-lg font-black"><dt>{L({ ar: 'الإجمالي', en: 'Total' })}</dt><dd>{total} {t('egp')}</dd></div></dl>
          <button type="button" className="btn btn-cta w-full" onClick={start}>🔒 {L({ ar: `ادفع ${total} ج الآن`, en: `Pay ${total} EGP now` })}</button>
          <p className="muted text-xs">{L({ ar: 'بالدفع بتوافق على ', en: 'By paying you accept the ' })}<Link to="/policies" className="underline">{L({ ar: 'سياسة الإلغاء والخصوصية', en: 'cancellation & privacy policy' })}</Link></p>
        </aside>
      </div>
      {gw && <Gateway amount={total} method={pay} L={L} t={t} onClose={() => setGw(false)} onPaid={paid} />}
    </Wrap>
  )
}

/* ---------- Customer tracking: by reference + phone (no access to anyone else's data) ---------- */
export function MyBookings() {
  const { L } = usePrefs()
  const mine = myRefs()
  const [res, setRes] = useState({})
  useEffect(() => { mine.forEach((m) => trackRequest(m.ref, m.phone).then((r) => setRes((x) => ({ ...x, [m.ref]: r })))) }, [])
  const [q, setQ] = useState({ ref: '', phone: '' }); const [found, setFound] = useState(undefined)
  return (
    <Wrap title={L({ ar: 'تابع طلباتي', en: 'Track my orders' })} sub={L({ ar: 'اكتب رقم الطلب ورقم الموبايل اللي حجزت بيه.', en: 'Enter your order reference and the phone number you used.' })}>
      <form className="card grid gap-3 p-6 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); setFound(await trackRequest(q.ref, q.phone)) }}>
        <input aria-label="Reference" placeholder="IQ-XXXXXX" className="field" value={q.ref} onChange={(e) => setQ({ ...q, ref: e.target.value })} />
        <input aria-label="Phone" placeholder="+20…" className="field" value={q.phone} onChange={(e) => setQ({ ...q, phone: e.target.value })} />
        <button className="btn btn-cta">{L({ ar: 'تتبع', en: 'Track' })}</button>
      </form>
      {found === null && <p className="mt-4 text-sm text-red-600" role="alert">{L({ ar: 'مفيش طلب بالبيانات دي', en: 'No order matches these details' })}</p>}
      {found && <div className="card mt-4 flex items-center justify-between p-6"><b>{found.ref}</b><Badge s={found.status} L={L} /></div>}
      {!!mine.length && <><h2 className="mb-3 mt-10 text-xl font-bold">{L({ ar: 'طلباتك من الجهاز ده', en: 'Your orders on this device' })}</h2>
        <ul className="space-y-3">{mine.map((m) => <li key={m.ref} className="card flex items-center justify-between p-5"><span><b>{m.ref}</b> <span className="muted text-sm">· {m.type === 'trial' ? L({ ar: 'حصة تجريبية', en: 'Free trial' }) : L({ ar: 'اشتراك', en: 'Plan' })}</span></span>{res[m.ref] ? <Badge s={res[m.ref].status} L={L} /> : <span className="muted text-xs">…</span>}</li>)}</ul></>}
      {!mine.length && found === undefined && <div className="mt-8 text-center"><img src={img('state-empty-bookings')} alt="" width="200" height="160" className="mx-auto w-44" /><Link to="/pricing" className="btn btn-ghost mt-4">{L({ ar: 'شوف الباقات', en: 'See plans' })}</Link></div>}
    </Wrap>
  )
}

/* ---------- Admin ---------- */
export function Admin() {
  const admin = useAdmin()
  if (admin === null) return <section className="wrap min-h-[50vh] py-20" />
  return admin ? <Dashboard /> : <AdminLogin />
}
function AdminLogin() {
  const { L } = usePrefs()
  const [a, setA] = useState(''); const [p, setP] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const go = async (e) => { e.preventDefault(); setBusy(true); const r = await login(a, p); setBusy(false); if (r.error) setMsg(r.error === 'not-admin' ? L({ ar: 'الحساب ده مش أدمن', en: 'This account is not an admin' }) : L({ ar: 'بيانات الدخول غلط', en: 'Wrong sign-in details' })) }
  return (
    <Wrap title={L({ ar: 'دخول الأدمن', en: 'Admin sign-in' })} sub={L({ ar: 'لوحة التحكم والإشعارات للأدمن بس.', en: 'The dashboard and notifications are for the admin only.' })}>
      <form onSubmit={go} className="card max-w-sm space-y-4 p-6">
        {hasDB ? <><label htmlFor="em" className="block text-sm font-bold">Email</label><input id="em" type="email" autoComplete="username" className="field" value={a} onChange={(e) => { setA(e.target.value); setMsg('') }} />
          <label htmlFor="pw" className="block text-sm font-bold">{L({ ar: 'كلمة السر', en: 'Password' })}</label><input id="pw" type="password" autoComplete="current-password" className="field" value={p} onChange={(e) => { setP(e.target.value); setMsg('') }} /></>
          : <><label htmlFor="pin" className="block text-sm font-bold">{L({ ar: 'كود الدخول (نسخة تجريبية)', en: 'Access code (demo mode)' })}</label><input id="pin" type="password" className="field" value={a} onChange={(e) => { setA(e.target.value); setMsg('') }} /></>}
        {msg && <p className="text-sm text-red-600" role="alert">{msg}</p>}
        <button className="btn btn-cta w-full" disabled={busy}>{L({ ar: 'دخول', en: 'Sign in' })}</button>
      </form>
    </Wrap>)
}

function ChangesPanel() {
  const { L, isAr } = usePrefs()
  const [list, setList] = useState([]); const [note, setNote] = useState({}); const [busy, setBusy] = useState('')
  const load = () => listChanges().then(setList)
  useEffect(() => { load(); const off = onTableChange('change_requests', load); return off }, [])
  const pending = list.filter((c) => c.status === 'pending')
  const act = async (c, ok) => { setBusy(c.id); try { await decideChange(c.id, ok, note[c.id]) } catch (e) { alert(e.message) } setBusy(''); load() }
  const sl = (s) => s ? s.split('|')[isAr ? 0 : 1] || s : '—'
  if (!hasDB) return null
  return <div id="changes" className="card mb-8 p-6">
    <div className="flex items-center gap-3"><b className="text-lg">{L({ ar: 'طلبات الإلغاء وتغيير الميعاد', en: 'Cancellation & reschedule requests' })}</b>{pending.length > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">{pending.length}</span>}</div>
    {!pending.length ? <p className="muted mt-3 text-sm">{L({ ar: 'مفيش طلبات مستنية ردك.', en: 'No requests waiting for you.' })}</p> :
      <ul className="mt-4 divide-y divide-[var(--line)]">{pending.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-3 py-4">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.kind === 'cancel' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{c.kind === 'cancel' ? L({ ar: 'إلغاء', en: 'Cancel' }) : L({ ar: 'تغيير ميعاد', en: 'Reschedule' })}</span>
        <div className="min-w-0 flex-1 text-sm"><b>{c.requests?.name} · {c.requests?.ref}</b><span className="muted block">{c.kind === 'reschedule' ? `${sl(c.requests?.slot)} → ${sl(c.new_slot)}` : `${c.requests?.total ?? 0} ${L({ ar: 'ج', en: 'EGP' })}`}{c.reason && ` · «${c.reason}»`}</span></div>
        <input aria-label="Note" placeholder={L({ ar: 'ملاحظة للطالب (اختياري)', en: 'Note to student (optional)' })} className="field max-w-[220px] !py-2 text-sm" value={note[c.id] || ''} onChange={(e) => setNote({ ...note, [c.id]: e.target.value })} />
        <button type="button" disabled={busy === c.id} onClick={() => act(c, true)} className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white">{L({ ar: 'موافقة', en: 'Approve' })}</button>
        <button type="button" disabled={busy === c.id} onClick={() => act(c, false)} className="rounded-lg border border-red-300 px-4 py-2 text-xs font-bold text-red-700">{L({ ar: 'رفض', en: 'Decline' })}</button>
      </li>)}</ul>}
  </div>
}

const dayText = (d, isAr) => new Date(`${d}T12:00`).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const reportText = (x, r, isAr) => (x.attended ? [
  isAr ? `السلام عليكم ورحمة الله،\nده تقرير حصة ${r.name} يوم ${dayText(x.session_date, true)} من أكاديمية اقرأ:\n` : `Assalamu alaikum,\nHere is ${r.name}'s session report for ${dayText(x.session_date, false)} from Iqra Academy:\n`,
  x.memorised && `${isAr ? 'حفظ جديد' : 'Memorised'}: ${x.memorised}`, x.revised && `${isAr ? 'مراجعة' : 'Revised'}: ${x.revised}`,
  x.homework && `${isAr ? 'المطلوب للمرة الجاية' : 'For next time'}: ${x.homework}`, x.stars && `${isAr ? 'التقييم' : 'Rating'}: ${x.stars}/5`, x.note && `\n${x.note}`,
] : [
  isAr ? `السلام عليكم ورحمة الله،\nحابين نبلّغ حضرتك بغياب ${r.name} عن حصة القرآن يوم ${dayText(x.session_date, true)}.\n` : `Assalamu alaikum,\nWe would like to let you know that ${r.name} missed the Quran session on ${dayText(x.session_date, false)}.\n`,
  x.note && `${x.note}\n`,
  isAr ? 'نتمنى يكون خير. ابعتولنا الميعاد المناسب ليكم.\nأكاديمية اقرأ' : 'We hope all is well. Please send us a time that suits you.\nIqra Academy',
]).filter(Boolean).join('\n')
const ABSENT = [['none', { ar: 'من غير إبلاغ', en: 'No notice' }, { ar: 'ما وصلناش إبلاغ قبل الحصة.', en: 'We did not get a notice before the session.' }],
  ['excused', { ar: 'اعتذر قبلها', en: 'Told us before' }, { ar: 'وصلنا الاعتذار قبل الحصة، شكرًا لإبلاغنا.', en: 'We got your message before the session, thank you.' }],
  ['urgent', { ar: 'ظرف طارئ', en: 'Emergency' }, { ar: 'الغياب كان لظرف طارئ.', en: 'The absence was due to an emergency.' }]]
const hasContent = (x) => !x.attended || !!(x.memorised || x.revised || x.homework || x.note)

/** A text box that grows with its text, so nothing is ever cut off. */
function GrowingText({ id, value, onChange, error, max, placeholder, rows = 2 }) {
  const ref = useRef(null)
  useEffect(() => { const el = ref.current; if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 4}px` } }, [value])
  return <textarea ref={ref} id={id} rows={rows} maxLength={max} dir="auto" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined}
    className={`field block resize-none overflow-hidden !py-3 leading-relaxed ${error ? '!border-2 !border-red-600' : ''}`} />
}

function ReportModal({ r, onClose }) {
  const { L, isAr } = usePrefs()
  const day = new Date().toLocaleDateString('en-CA')
  const blank = { session_date: day, attended: true, memorised: '', revised: '', homework: '', note: '', stars: 0, reason: '', makeup: '' }
  const [f, setF] = useState(blank); const [list, setList] = useState([]); const [err, setErr] = useState({}); const [msg, setMsg] = useState(null); const [busy, setBusy] = useState(false)
  const body = useRef(null)
  const load = () => listReports([r.id]).then(setList)
  useEffect(() => { load() }, [r.id])
  const dirty = JSON.stringify(f) !== JSON.stringify(blank)
  // the page behind stays still; only the window itself scrolls
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o } }, [])
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !dirty) onClose() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [dirty, onClose])
  const set = (patch, ...clear) => { setF((x) => ({ ...x, ...patch })); setMsg(null); setErr((e) => { const n = { ...e }; clear.forEach((k) => delete n[k]); return n }) }

  const build = () => {
    const base = { request_id: r.id, session_date: f.session_date, attended: f.attended }
    if (f.attended) return { ...base, memorised: f.memorised.trim() || null, revised: f.revised.trim() || null, homework: f.homework.trim() || null, note: f.note.trim() || null, stars: f.stars || null }
    const why = ABSENT.find(([k]) => k === f.reason)
    const when = f.makeup && new Date(f.makeup).toLocaleString(isAr ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })
    return { ...base, memorised: null, revised: null, homework: null, stars: null, note: [why && L(why[2]), when && `${L({ ar: 'ميعاد مقترح للحصة البديلة', en: 'Suggested make-up session' })}: ${when}`, f.note.trim()].filter(Boolean).join('\n') || null }
  }
  const validate = () => {
    const e = {}
    if (!f.session_date) e.session_date = L({ ar: 'اختار يوم الحصة', en: 'Choose the session date' })
    else if (f.session_date > day) e.session_date = L({ ar: 'اليوم ده لسه ما جاش', en: 'This date is in the future' })
    if (f.attended) {
      if (!f.memorised.trim() && !f.revised.trim()) e.memorised = e.revised = L({ ar: 'لازم تكتب الحفظ الجديد أو المراجعة', en: 'Write what was memorised or revised' })
      if (!f.homework.trim()) e.homework = L({ ar: 'لازم تكتب المطلوب للمرة الجاية', en: 'Write what to prepare for next time' })
      if (!f.stars) e.stars = L({ ar: 'لازم تختار التقييم', en: 'Choose a rating' })
    } else if (!f.reason) e.reason = L({ ar: 'لازم تختار حالة الغياب', en: 'Choose the type of absence' })
    setErr(e)
    const first = ['session_date', 'memorised', 'homework', 'stars', 'reason'].find((k) => e[k])
    if (first) { setMsg({ bad: true, t: L({ ar: 'كمّل الخانات اللي بالأحمر الأول', en: 'Complete the fields in red first' }) }); const el = body.current?.querySelector(`[data-k="${first}"]`); el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); el?.querySelector('textarea,input,button')?.focus({ preventScroll: true }) }
    return !first
  }
  const save = async (send) => {
    if (busy || !validate()) return
    const x = build()
    const tab = send ? window.open('', '_blank') : null // opened on the click itself, so the browser does not block it
    if (tab) tab.opener = null
    setBusy(true)
    try {
      await addReport(x); await load(); setF(blank); setErr({})
      if (tab) tab.location.href = waLink(r.phone, reportText(x, r, isAr))
      setMsg({ t: !send ? L({ ar: 'التقرير اتحفظ.', en: 'Report saved.' }) : tab ? L({ ar: 'التقرير اتحفظ، والرسالة جاهزة في واتساب. دوس إرسال هناك.', en: 'Report saved. The message is ready in WhatsApp, press send there.' }) : L({ ar: 'التقرير اتحفظ، بس المتصفح منع فتح واتساب. ابعته من «التقارير السابقة».', en: 'Report saved, but the browser blocked WhatsApp. Send it from "Previous reports".' }) })
    } catch { tab?.close(); setMsg({ bad: true, t: L({ ar: 'التقرير ما اتحفظش. اتأكد من النت وجرّب تاني.', en: 'The report was not saved. Check your connection and try again.' }) }) }
    setBusy(false)
  }

  const Err = (k) => err[k] && <p id={`r-${k}-e`} className="mt-1.5 text-sm font-bold text-red-700 dark:text-red-400">{err[k]}</p>
  const opt = <span className="muted font-normal"> ({L({ ar: 'اختياري', en: 'optional' })})</span>
  const text = (k, l, ph, clear = [k], optional = false, max = 300) => <div data-k={k}><label htmlFor={`r-${k}`} className="mb-1.5 block text-sm font-bold">{L(l)}{optional && opt}</label><GrowingText id={`r-${k}`} max={max} value={f[k]} error={err[k]} placeholder={ph && L(ph)} onChange={(v) => set({ [k]: v }, ...clear)} />{Err(k)}</div>
  const pick = (on) => `min-h-12 rounded-xl border-2 px-3 font-bold transition ${on ? 'border-brand bg-brand text-white' : 'border-[var(--line)] hover:border-brand-300'}`
  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="r-t" onClick={(e) => e.target === e.currentTarget && !dirty && onClose()}>
      <div className="card flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden !p-0 sm:max-h-[min(720px,calc(100dvh-3rem))]">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-7"><div className="min-w-0"><h2 id="r-t" className="text-xl font-black">{L({ ar: 'تقرير الحصة', en: 'Session report' })}</h2><p className="muted text-sm [overflow-wrap:anywhere]">{r.name} · {r.ref}</p></div><button type="button" onClick={onClose} className="btn btn-ghost !h-11 !px-4">{L({ ar: 'إغلاق', en: 'Close' })}</button></header>

        <div ref={body} tabIndex={0} aria-label={L({ ar: 'بيانات التقرير', en: 'Report details' })} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 outline-none sm:px-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset><legend className="mb-1.5 text-sm font-bold">{L({ ar: 'الحضور', en: 'Attendance' })}</legend><div className="grid grid-cols-2 gap-2">{[[true, { ar: 'حضر', en: 'Attended' }], [false, { ar: 'غاب', en: 'Absent' }]].map(([k, l]) => <button key={String(k)} type="button" aria-pressed={f.attended === k} onClick={() => { set({ attended: k }); setErr({}) }} className={pick(f.attended === k)}>{L(l)}</button>)}</div></fieldset>
            <div data-k="session_date"><label htmlFor="r-session_date" className="mb-1.5 block text-sm font-bold">{L({ ar: 'يوم الحصة', en: 'Session date' })}</label><input id="r-session_date" type="date" max={day} aria-invalid={!!err.session_date} aria-describedby={err.session_date ? 'r-session_date-e' : undefined} className={`field ${err.session_date ? '!border-2 !border-red-600' : ''}`} value={f.session_date} onChange={(e) => set({ session_date: e.target.value }, 'session_date')} />{Err('session_date')}</div>
          </div>

          {f.attended ? <>
            <div className="grid gap-5 sm:grid-cols-2">
              {text('memorised', { ar: 'حفظ جديد', en: 'Memorised' }, { ar: 'مثال: سورة النبأ من آية 1 لآية 10', en: 'e.g. An-Naba, ayah 1 to 10' }, ['memorised', 'revised'])}
              {text('revised', { ar: 'مراجعة', en: 'Revised' }, { ar: 'مثال: سورة الناس والفلق', en: 'e.g. An-Nas and Al-Falaq' }, ['memorised', 'revised'])}
            </div>
            {text('homework', { ar: 'المطلوب للمرة الجاية', en: 'For next time' }, { ar: 'مثال: حفظ النبأ من 11 لـ 20 ومراجعة أول 10 آيات', en: 'e.g. Memorise An-Naba 11 to 20 and revise the first 10' })}
            <fieldset data-k="stars"><legend className="mb-1.5 text-sm font-bold">{L({ ar: 'تقييم الحصة', en: 'Session rating' })}</legend><div className={`inline-flex gap-1 rounded-xl border-2 px-2 ${err.stars ? 'border-red-600' : 'border-transparent'}`}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={L({ ar: `${n} من 5`, en: `${n} out of 5` })} aria-pressed={f.stars === n} onClick={() => set({ stars: n }, 'stars')} className={`grid size-11 place-items-center text-3xl leading-none ${n <= f.stars ? 'text-cta dark:text-gold' : 'muted opacity-40'}`}>★</button>)}</div>{Err('stars')}</fieldset>
            {text('note', { ar: 'كلمة تشجيع أو ملاحظة', en: 'Encouragement or note' }, null, ['note'], true, 400)}
          </> : <>
            <fieldset data-k="reason"><legend className="mb-1.5 text-sm font-bold">{L({ ar: 'حالة الغياب', en: 'Type of absence' })}</legend><div className={`grid gap-2 rounded-xl sm:grid-cols-3 ${err.reason ? 'p-2 ring-2 ring-red-600' : ''}`}>{ABSENT.map(([k, l]) => <button key={k} type="button" aria-pressed={f.reason === k} onClick={() => set({ reason: k }, 'reason')} className={pick(f.reason === k)}>{L(l)}</button>)}</div>{Err('reason')}</fieldset>
            <div><label htmlFor="r-makeup" className="mb-1.5 block text-sm font-bold">{L({ ar: 'ميعاد مقترح للحصة البديلة', en: 'Suggested make-up session' })}{opt}</label><input id="r-makeup" type="datetime-local" min={`${day}T00:00`} className="field" value={f.makeup} onChange={(e) => set({ makeup: e.target.value })} /></div>
            {text('note', { ar: 'رسالة إضافية لولي الأمر', en: 'Extra message to the parent' }, null, ['note'], true, 400)}
            <div><h3 className="mb-1.5 text-sm font-bold">{L({ ar: 'الرسالة اللي هتوصل لولي الأمر', en: 'The message the parent will get' })}</h3><p dir="auto" className="whitespace-pre-line rounded-2xl bg-mint p-4 leading-relaxed text-deep [overflow-wrap:anywhere]">{reportText(build(), r, isAr)}</p></div>
          </>}

          {list.length > 0 && <div className="border-t border-[var(--line)] pt-5"><h3 className="font-bold">{L({ ar: 'التقارير السابقة', en: 'Previous reports' })}</h3><ul className="mt-2 divide-y divide-[var(--line)]">{list.map((x) => <li key={x.id} className="flex flex-wrap items-center gap-3 py-3 text-sm"><span className="min-w-0 flex-1 basis-56"><b>{dayText(x.session_date, isAr)} · {x.attended ? L({ ar: 'حضر', en: 'Attended' }) : L({ ar: 'غاب', en: 'Absent' })}</b><span className="muted block whitespace-pre-line [overflow-wrap:anywhere]">{[x.memorised, x.revised, x.homework].filter(Boolean).join(' · ') || x.note || L({ ar: 'تقرير فاضي', en: 'Empty report' })}</span></span>{hasContent(x) && <a href={waLink(r.phone, reportText(x, r, isAr))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !h-11 !px-4">{L({ ar: 'ابعته على واتساب', en: 'Send on WhatsApp' })}</a>}</li>)}</ul></div>}
        </div>

        <footer className="shrink-0 border-t border-[var(--line)] px-5 py-4 sm:px-7">
          {msg && <p role={msg.bad ? 'alert' : 'status'} className={`mb-3 text-sm font-bold ${msg.bad ? 'text-red-700 dark:text-red-400' : 'text-[var(--link)]'}`}>{msg.t}</p>}
          <div className="grid gap-2 sm:grid-cols-[1.6fr_1fr]"><button type="button" className="btn btn-cta" disabled={busy} onClick={() => save(true)}>{f.attended ? L({ ar: 'احفظ وابعت على واتساب', en: 'Save and send on WhatsApp' }) : L({ ar: 'بلّغ ولي الأمر على واتساب', en: 'Tell the parent on WhatsApp' })}</button><button type="button" className="btn btn-ghost" disabled={busy} onClick={() => save(false)}>{f.attended ? L({ ar: 'احفظ بس', en: 'Save only' }) : L({ ar: 'سجّل الغياب بس', en: 'Save absence only' })}</button></div>
        </footer>
      </div>
    </div>, document.body)
}

function Dashboard() {
  const { L, t, isAr } = usePrefs()
  const [sp] = useSearchParams()
  const [rows, setRows] = useState([]); const [stats, setStats] = useState(null); const [err, setErr] = useState('')
  const [q, setQ] = useState(sp.get('q') || ''); const [st, setSt] = useState('all'); const [range, setRange] = useState(sp.get('q') ? 'all' : 'today'); const [edit, setEdit] = useState(null); const [rep, setRep] = useState(null)
  const refresh = () => { listRequests().then(setRows).catch((e) => setErr(e.message)); visitStats().then(setStats) }
  useEffect(() => { refresh(); const off = onRequestsChange(refresh); const id = setInterval(refresh, 30000); return () => { off(); clearInterval(id) } }, [])
  const T = (id) => L(teachers.find((x) => x.id === id)?.name || { ar: id || '—', en: id || '—' })
  const list = useMemo(() => rows.filter((r) => (range === 'all' || isToday(r.created_at)) && (st === 'all' || r.status === st) && (!q || `${r.name} ${r.phone} ${r.ref}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, st, range])
  const today = rows.filter((r) => isToday(r.created_at)); const revenue = rows.filter((r) => r.type === 'order' && r.status !== 'cancelled').reduce((a, r) => a + (r.total || 0), 0)
  const save = async (r, patch) => { await updateRequest(r.id, patch); setEdit(null); refresh() }
  const del = async (r) => { if (confirm(L({ ar: `حذف طلب ${r.name} نهائيًا؟`, en: `Permanently delete ${r.name}'s request?` }))) { await deleteRequest(r.id); refresh() } }
  const msg = (r) => isAr ? `السلام عليكم ${r.name} 🌿\nبخصوص طلبك ${r.ref} في أكاديمية اقرأ: ` : `Hello ${r.name} 🌿\nAbout your Iqra Academy request ${r.ref}: `
  const csv = () => { const h = ['ref', 'type', 'name', 'phone', 'email', 'teacher', 'slot', 'plan', 'total', 'status', 'created_at']; const b = [h.join(','), ...rows.map((r) => h.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + b], { type: 'text/csv' })); a.download = 'iqra-requests.csv'; a.click() }
  const Card = ({ l, v, s }) => <div className="card p-5"><span className="muted text-sm">{L(l)}</span><b className="block text-2xl">{v}</b>{s && <span className="muted text-xs">{s}</span>}</div>
  return (
    <Wrap wide title={L({ ar: 'لوحة تحكم الأدمن', en: 'Admin dashboard' })} sub={hasDB ? L({ ar: 'بيانات حقيقية من قاعدة البيانات · بتتحدث لوحدها', en: 'Live data from the database · updates automatically' }) : L({ ar: 'نسخة تجريبية: البيانات على المتصفح ده بس', en: 'Demo mode: data is stored in this browser only' })}>
      <div className="mb-6 flex flex-wrap gap-3"><button type="button" onClick={refresh} className="btn btn-ghost">{L({ ar: 'تحديث', en: 'Refresh' })}</button><button type="button" onClick={csv} className="btn btn-ghost">{L({ ar: 'تصدير Excel (CSV)', en: 'Export CSV' })}</button><button type="button" onClick={logout} className="btn btn-ghost ms-auto">{L({ ar: 'تسجيل خروج', en: 'Sign out' })}</button></div>
      {err && <p className="mb-4 text-sm text-red-600" role="alert">{err}</p>}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card l={{ ar: 'زوار النهارده', en: 'Visitors today' }} v={stats ? stats.visitors : '—'} s={stats ? `${stats.views} ${L({ ar: 'مشاهدة', en: 'views' })} · ${stats.mobile} ${L({ ar: 'موبايل', en: 'mobile' })}` : L({ ar: 'محتاج قاعدة البيانات', en: 'needs the database' })} />
        <Card l={{ ar: 'حجوزات النهارده', en: 'Requests today' }} v={today.length} s={`${today.filter((r) => r.type === 'trial').length} ${L({ ar: 'تجريبية', en: 'trials' })}`} />
        <Card l={{ ar: 'محتاج متابعة', en: 'Need follow-up' }} v={rows.filter((r) => ['received', 'paid'].includes(r.status)).length} />
        <Card l={{ ar: 'كل الطلبات', en: 'All requests' }} v={rows.length} />
        <Card l={{ ar: 'الإيراد', en: 'Revenue' }} v={`${revenue} ${t('egp')}`} />
      </div>
      <ChangesPanel />
      {stats?.top?.length > 0 && <p className="muted mb-6 text-sm">{L({ ar: 'أكتر الصفحات زيارة النهارده: ', en: 'Top pages today: ' })}{stats.top.map(([p, n]) => `${p} (${n})`).join(' · ')}</p>}
      <div className="mb-4 flex flex-wrap gap-3">
        <input aria-label="Search" placeholder={L({ ar: 'ابحث بالاسم أو الرقم أو رقم الطلب', en: 'Search name, phone or ref' })} className="field max-w-xs" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Status" className="field max-w-[180px]" value={st} onChange={(e) => setSt(e.target.value)}><option value="all">{L({ ar: 'كل الحالات', en: 'All statuses' })}</option>{STATUSES.map((s) => <option key={s} value={s}>{L(S_LABEL[s])}</option>)}</select>
        <select aria-label="Range" className="field max-w-[160px]" value={range} onChange={(e) => setRange(e.target.value)}><option value="today">{L({ ar: 'النهارده', en: 'Today' })}</option><option value="all">{L({ ar: 'الكل', en: 'All time' })}</option></select>
      </div>
      {!list.length ? <p className="muted card p-8 text-center">{L({ ar: 'مفيش طلبات هنا', en: 'No requests here' })}</p> :
        <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-[var(--line)] text-start">{[{ ar: 'الطلب', en: 'Ref' }, { ar: 'الطالب', en: 'Student' }, { ar: 'واتساب', en: 'WhatsApp' }, { ar: 'التفاصيل', en: 'Details' }, { ar: 'الحالة', en: 'Status' }, { ar: 'إجراءات', en: 'Actions' }].map((h, i) => <th key={i} className="p-3 text-start">{L(h)}</th>)}</tr></thead>
          <tbody>{list.map((r) => <tr key={r.id} className="border-b border-[var(--line)] align-top">
            <td className="p-3"><b>{r.ref}</b><span className="muted block text-xs">{new Date(r.created_at).toLocaleString(isAr ? 'ar-EG' : 'en-GB')}</span></td>
            <td className="p-3"><b>{r.name}</b>{r.email && <span className="muted block text-xs">{r.email}</span>}</td>
            <td className="p-3"><bdi dir="ltr">{r.phone}</bdi></td>
            <td className="p-3 text-xs">{r.type === 'trial' ? L({ ar: 'حصة تجريبية', en: 'Free trial' }) : `${L(plans.find((p) => p.id === r.plan)?.name || { ar: '', en: '' })} · ${r.total} ${t('egp')}`}<span className="muted block">{T(r.teacher)}{r.slot ? ` · ${r.slot.split('|')[isAr ? 0 : 1] || r.slot}` : ''}</span>{r.notes && <span className="block text-amber-700">📝 {r.notes}</span>}</td>
            <td className="p-3"><Badge s={r.status} L={L} /></td>
            <td className="p-3"><div className="flex flex-wrap gap-2">
              <a href={waLink(r.phone, msg(r))} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white">WhatsApp</a>
              <button type="button" onClick={() => setRep(r)} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-white">{L({ ar: 'تقرير الحصة', en: 'Report' })}</button>
              <button type="button" onClick={() => setEdit({ ...r })} className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-bold">{L({ ar: 'تعديل', en: 'Edit' })}</button>
              <button type="button" onClick={() => del(r)} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-bold text-red-700">{L({ ar: 'حذف', en: 'Delete' })}</button></div></td>
          </tr>)}</tbody></table></div>}
      {rep && <ReportModal r={rep} onClose={() => setRep(null)} />}
      {edit && <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
        <div className="card w-full max-w-md space-y-4 bg-[var(--surface)] p-6"><b className="text-lg">{L({ ar: 'تعديل الطلب', en: 'Edit request' })} {edit.ref}</b>
          {[['name', { ar: 'الاسم', en: 'Name' }], ['phone', { ar: 'الموبايل', en: 'Phone' }], ['slot', { ar: 'الميعاد', en: 'Time slot' }], ['notes', { ar: 'ملاحظات', en: 'Notes' }]].map(([k, l]) => <div key={k}><label htmlFor={'e-' + k} className="mb-1 block text-sm font-bold">{L(l)}</label><input id={'e-' + k} className="field" value={edit[k] || ''} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></div>)}
          <div><label htmlFor="e-status" className="mb-1 block text-sm font-bold">{L({ ar: 'الحالة', en: 'Status' })}</label><select id="e-status" className="field" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{L(S_LABEL[s])}</option>)}</select></div>
          <div className="flex gap-3"><button type="button" className="btn btn-cta flex-1" onClick={() => save(edit, { name: edit.name, phone: edit.phone, slot: edit.slot, notes: edit.notes, status: edit.status })}>{L({ ar: 'حفظ', en: 'Save' })}</button><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>{L({ ar: 'إلغاء', en: 'Cancel' })}</button></div></div></div>}
    </Wrap>
  )
}


/* ---------- Admin notifications page (same as the Figma "50 Notifications" screens) ---------- */
export function Notifications() {
  const admin = useAdmin()
  if (admin === null) return <section className="wrap min-h-[50vh] py-20" />
  return admin ? <NotificationsPage /> : <AdminLogin />
}
function NotificationsPage() {
  const { L, t } = usePrefs()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'all'
  const [rows, setRows] = useState([]); const [s] = useState(seen)
  useEffect(() => { const f = () => listRequests().then(setRows).catch(() => {}); f(); const off = onRequestsChange(f); return () => off() }, [])
  useEffect(() => () => markSeen(rows.map((r) => r.id)), [rows])
  const book = rows.filter((r) => !isPayment(r)), pay = rows.filter(isPayment)
  const shown = tab === 'bookings' ? book : tab === 'payments' ? pay : rows
  const day = (d) => { const x = new Date(d), n = new Date(); const y = new Date(); y.setDate(n.getDate() - 1); return x.toDateString() === n.toDateString() ? 'today' : x.toDateString() === y.toDateString() ? 'yest' : 'older' }
  const groups = [['today', { ar: 'اليوم', en: 'Today' }], ['yest', { ar: 'أمس', en: 'Yesterday' }], ['older', { ar: 'أقدم', en: 'Earlier' }]]
  const paid = pay.filter((r) => r.status !== 'cancelled'); const total = paid.reduce((a, r) => a + (r.total || 0), 0)
  const methods = [...new Set(paid.map((r) => ({ card: L({ ar: 'بطاقة', en: 'Card' }), wallet: L({ ar: 'فودافون كاش', en: 'Vodafone Cash' }), fawry: L({ ar: 'فوري', en: 'Fawry' }), cash: L({ ar: 'بعد التأكيد', en: 'After confirmation' }), instapay: 'InstaPay' })[r.pay]).filter(Boolean))]
  const Tab = ({ id, label, n }) => <button type="button" onClick={() => setSp(id === 'all' ? {} : { tab: id })} aria-pressed={tab === id} className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === id ? 'bg-brand text-white dark:bg-[#5DB58B] dark:text-[#011F15]' : 'bg-brand-100 text-brand dark:bg-[#012E1F] dark:text-[#5DB58B]'}`}>{L(label)} ({n})</button>
  return (
    <section className="wrap py-14">
      <div className="flex flex-wrap items-center gap-4"><div className="flex-1"><h1 className="text-4xl font-black">{L({ ar: 'الإشعارات', en: 'Notifications' })}</h1><p className="muted mt-1">{L({ ar: 'كل الحجوزات والمدفوعات اللي بتحصل على الموقع، أول بأول.', en: 'Every booking and payment on the website, as it happens.' })}</p></div><span className="rounded-full bg-amber-100 px-3.5 py-1.5 text-sm font-bold text-amber-800">🔒 {L({ ar: 'للأدمن فقط', en: 'Admin only' })}</span></div>
      <div className="mt-6 flex flex-wrap gap-2"><Tab id="all" label={{ ar: 'الكل', en: 'All' }} n={rows.length} /><Tab id="bookings" label={{ ar: 'الحجوزات', en: 'Bookings' }} n={book.length} /><Tab id="payments" label={{ ar: 'المدفوعات', en: 'Payments' }} n={pay.length} /></div>
      {tab === 'payments' && <div className="card mt-6 p-6"><b className="text-lg">{L({ ar: 'ملخص المدفوعات', en: 'Payments summary' })}</b><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[{ ar: 'الإجمالي', en: 'Total' }, `${total} ${t('egp')}`], [{ ar: 'عدد العمليات', en: 'Transactions' }, paid.length], [{ ar: 'متوسط الطلب', en: 'Average order' }, paid.length ? `${Math.round(total / paid.length)} ${t('egp')}` : '—'], [{ ar: 'الطرق', en: 'Methods' }, methods.join(' · ') || '—']].map(([l, v], i) => <div key={i} className="rounded-xl bg-brand-100/60 p-4 dark:bg-[#012E1F]"><span className="muted block text-sm">{L(l)}</span><b className={`block text-[var(--link)] ${i < 3 ? 'text-2xl' : 'text-sm'}`}>{v}</b></div>)}</div></div>}
      {!shown.length ? <p className="card muted mt-8 p-10 text-center">{L({ ar: 'مفيش إشعارات هنا', en: 'No notifications here' })}</p> :
        groups.map(([g, label]) => { const list = shown.filter((r) => day(r.created_at) === g); if (!list.length) return null; return (
          <div key={g} className="mt-8"><h2 className="muted mb-3 text-sm font-bold">{L(label)}</h2>
            <div className="card divide-y divide-[var(--line)] overflow-hidden">{list.map((r) => <NotifItem key={r.id} big r={r} unread={!s.has(r.id)} to={`/admin?q=${encodeURIComponent(r.ref)}`} />)}</div></div>) })}
    </section>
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
    [{ ar: 'الخصوصية', en: 'Privacy' }, { ar: 'بنجمع الاسم والموبايل والإيميل لتنظيم الحصص. لو عندك حساب، بنحفظ معاه تقدّمك في القراءة والحفظ وتقارير حصصك. مش بنبيع البيانات، ومش بنجمع بيانات بطاقات (الدفع في النسخة دي تجريبي).', en: 'We collect name, phone and email to organise sessions. If you have an account, we also save your reading and memorisation progress and your session reports with it. We never sell data and never collect card details (payment in this version is simulated).' }],
    [{ ar: 'الدعم', en: 'Support' }, { ar: 'رد خلال 24 ساعة على الإيميل أو واتساب.', en: 'Reply within 24 hours by email or WhatsApp.' }],
  ]
  return <Wrap title={L({ ar: 'السياسات', en: 'Policies' })}><div className="space-y-4">{items.map(([h, p], i) => <div key={i} className="card p-6"><h2 className="text-lg font-bold">{L(h)}</h2><p className="muted mt-2">{L(p)}</p></div>)}</div></Wrap>
}
