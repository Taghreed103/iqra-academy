import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img, teachers, plans, paths, slots } from '../lib/data'
import { sb, hasDB, studentSignUp, studentSignIn, studentSignOut, updateProfile, myRequests, myChanges, requestChange, onTableChange, listReports } from '../lib/db'
import { ResumeCard } from '../components/Journey'
import { useStudent, studentChanged, AVATARS } from '../lib/student'
import { S_LABEL, METHOD_LABEL } from './Extra'
import { RECITERS } from './Quran'
import { displayName, toEnglishName, hasArabic } from '../lib/names'

const Badge = ({ s, L }) => <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${s === 'cancelled' ? 'bg-red-100 text-red-700' : s === 'completed' ? 'bg-brand text-white' : 'bg-brand-100 text-brand'}`}>{L(S_LABEL[s] || S_LABEL.received)}</span>
const CH = { pending: { ar: 'قيد المراجعة', en: 'Under review' }, approved: { ar: 'تمت الموافقة', en: 'Approved' }, rejected: { ar: 'مرفوض', en: 'Declined' } }
const KIND = { cancel: { ar: 'طلب إلغاء', en: 'Cancellation request' }, reschedule: { ar: 'طلب تغيير الميعاد', en: 'Reschedule request' } }

function AvatarPicker({ value, onChange, L }) {
  return <fieldset><legend className="mb-2 text-sm font-bold">{L({ ar: 'اختار صورتك', en: 'Pick your avatar' })}</legend>
    <div className="grid grid-cols-6 gap-2">{AVATARS.map((a) => <button type="button" key={a} onClick={() => onChange(a)} aria-pressed={value === a} aria-label={a} className={`rounded-full bg-mint p-0.5 transition ${value === a ? 'ring-4 ring-brand' : 'hover:ring-2 hover:ring-brand-300'}`}><img src={img(a)} alt="" width="56" height="56" className="size-full rounded-full" loading="lazy" /></button>)}</div></fieldset>
}

function Auth() {
  const { L } = usePrefs()
  const [sp] = useSearchParams()
  const [mode, setMode] = useState(sp.get('mode') === 'up' ? 'up' : 'in')
  useEffect(() => { if (sp.get('mode')) setMode(sp.get('mode') === 'up' ? 'up' : 'in') }, [sp])
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '', avatar: 'avatar-teen-girl-hijab', gender: 'f' })
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const go = async (e) => {
    e.preventDefault(); setMsg('')
    if (mode === 'up' && (f.name.trim().length < 2 || !/^\+?[\d\s]{8,}$/.test(f.phone))) return setMsg(L({ ar: 'اكتب الاسم ورقم موبايل صحيح', en: 'Enter your name and a valid phone' }))
    if (f.password.length < 6) return setMsg(L({ ar: 'الباسورد 6 حروف أو أرقام على الأقل', en: 'Password must be at least 6 characters' }))
    setBusy(true)
    const r = mode === 'up' ? await studentSignUp(f) : await studentSignIn(f.email.trim(), f.password)
    setBusy(false)
    if (r.error) return setMsg(/already/i.test(r.error) ? L({ ar: 'الإيميل ده عنده حساب بالفعل، سجّل دخول', en: 'This email already has an account, sign in' }) : /Invalid login/i.test(r.error) ? L({ ar: 'الإيميل أو الباسورد غلط', en: 'Wrong email or password' }) : r.error)
    if (r.needsConfirm) return setMsg(L({ ar: 'بعتنالك إيميل تأكيد، افتحه وبعدين سجّل دخول', en: 'We sent you a confirmation email, open it then sign in' }))
    studentChanged()
  }
  const inp = (k, l, type = 'text', ac) => <div><label htmlFor={'a-' + k} className="mb-1.5 block text-sm font-bold">{l}</label><input id={'a-' + k} type={type} autoComplete={ac} className="field" value={f[k]} onChange={set(k)} required /></div>
  return (
    <section className="wrap max-w-lg py-16">
      <h1 className="text-3xl font-black">{L({ ar: 'حسابي', en: 'My account' })}</h1>
      <p className="muted mt-2">{L({ ar: 'شوف كل حجوزاتك ومدفوعاتك، واطلب إلغاء أو تغيير ميعاد.', en: 'See all your bookings and payments, and request a cancellation or a new time.' })}</p>
      <div className="mt-8 grid grid-cols-2 rounded-2xl bg-[var(--subtle)] p-1">{[['in', { ar: 'تسجيل دخول', en: 'Sign in' }], ['up', { ar: 'حساب جديد', en: 'Create account' }]].map(([k, l]) => <button key={k} type="button" onClick={() => { setMode(k); setMsg('') }} aria-pressed={mode === k} className={`rounded-xl py-2.5 font-bold ${mode === k ? 'bg-[var(--surface)] shadow' : 'muted'}`}>{L(l)}</button>)}</div>
      <form onSubmit={go} className="card mt-4 space-y-4 p-6">
        {mode === 'up' && <><fieldset><legend className="mb-2 text-sm font-bold">{L({ ar: 'أنت', en: 'You are' })}</legend><div className="grid grid-cols-2 gap-2">{[['f', 'avatar-teen-girl-hijab', { ar: 'بنت', en: 'Female' }], ['m', 'avatar-young-man', { ar: 'ولد', en: 'Male' }]].map(([g, a, l]) => <button key={g} type="button" aria-pressed={f.gender === g} onClick={() => setF((x) => ({ ...x, gender: g, avatar: a }))} className={`card flex items-center gap-3 p-3 font-bold ${f.gender === g ? 'border-brand ring-2 ring-brand' : ''}`}><img src={img(a)} alt="" width="40" height="40" className="size-10 rounded-full bg-mint" />{L(l)}</button>)}</div></fieldset>{inp('name', L({ ar: 'الاسم', en: 'Name' }), 'text', 'name')}{inp('phone', L({ ar: 'الموبايل', en: 'Mobile' }), 'tel', 'tel')}</>}
        {inp('email', L({ ar: 'الإيميل', en: 'Email' }), 'email', 'email')}
        {inp('password', L({ ar: 'الباسورد', en: 'Password' }), 'password', mode === 'up' ? 'new-password' : 'current-password')}
        {mode === 'up' && <AvatarPicker value={f.avatar} onChange={(a) => setF((x) => ({ ...x, avatar: a }))} L={L} />}
        {msg && <p className="text-sm font-bold text-red-600" role="alert">{msg}</p>}
        <button className="btn btn-cta w-full" disabled={busy}>{busy ? '…' : mode === 'up' ? L({ ar: 'إنشاء الحساب', en: 'Create account' }) : L({ ar: 'دخول', en: 'Sign in' })}</button>
      </form>
      <p className="muted mt-4 text-center text-sm">{L({ ar: 'حجزت قبل كده من غير حساب؟ ', en: 'Booked without an account? ' })}<Link to="/my-bookings" className="font-bold underline">{L({ ar: 'تابع برقم الحجز', en: 'Track by booking ref' })}</Link></p>
    </section>)
}

function ChangeModal({ r, kind, onClose, onDone, L, isAr }) {
  const [slot, setSlot] = useState(''); const [reason, setReason] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const send = async () => {
    if (kind === 'reschedule' && !slot) return setErr(L({ ar: 'اختار الميعاد الجديد', en: 'Pick the new time' }))
    setBusy(true); try { await requestChange(r.id, kind, slot, reason.trim()); onDone() } catch (e) { setErr(e.message) } setBusy(false)
  }
  return <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="card w-full max-w-md space-y-4 bg-[var(--surface)] p-6">
      <b className="text-lg">{L(KIND[kind])} · {r.ref}</b>
      {kind === 'reschedule' ? <div className="grid grid-cols-2 gap-2">{slots.filter((s) => s !== r.slot).map((s) => <button type="button" key={s} onClick={() => setSlot(s)} aria-pressed={slot === s} className={`rounded-xl border-2 p-3 text-sm font-bold ${slot === s ? 'border-brand bg-brand text-white' : 'border-[var(--line)]'}`}>{s.split('|')[isAr ? 0 : 1]}</button>)}</div>
        : <p className="muted text-sm">{L({ ar: 'الطلب هيتراجع من الأكاديمية، ولو اتوافق عليه الحجز هيتلغي. الاسترداد حسب سياسة الإلغاء.', en: 'The academy will review it; if approved the booking is cancelled. Refunds follow the cancellation policy.' })}</p>}
      <div><label htmlFor="reason" className="mb-1 block text-sm font-bold">{L({ ar: 'السبب (اختياري)', en: 'Reason (optional)' })}</label><textarea id="reason" rows="3" className="field" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
      {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
      <div className="flex gap-3"><button type="button" className={`btn flex-1 ${kind === 'cancel' ? 'bg-red-600 text-white' : 'btn-cta'}`} onClick={send} disabled={busy}>{busy ? '…' : L({ ar: 'ابعت الطلب', en: 'Send request' })}</button><button type="button" className="btn btn-ghost" onClick={onClose}>{L({ ar: 'رجوع', en: 'Back' })}</button></div>
    </div></div>
}

const Sw = ({ on, onClick, label }) => <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex w-full items-center justify-between gap-4 py-3 text-start font-bold"><span>{label}</span><span className={`relative h-7 w-12 rounded-full transition ${on ? 'bg-brand' : 'bg-[var(--line)]'}`}><span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? 'start-6' : 'start-1'}`} /></span></button>
const Sec = ({ title, children }) => <div className="card space-y-4 p-6"><b className="text-lg">{title}</b>{children}</div>
const Msg = ({ m }) => m ? <p className="text-sm font-bold text-[var(--link)]" role="status">{m}</p> : null

function Settings({ me }) {
  const { L, dark, toggleDark, lang, toggleLang } = usePrefs()
  const [p, setP] = useState(me); const [email, setEmail] = useState(me.email); const [pw, setPw] = useState('')
  const [msg, setMsg] = useState({}); const [rid, setRid] = useState(() => { try { return localStorage.getItem('iqra-reciter') || 'afasy' } catch { return 'afasy' } })
  const ok = (k, m) => setMsg((x) => ({ ...x, [k]: m }))
  const saveProfile = async () => { try { const name_en = (p.name_en || '').trim()
    if (hasArabic(name_en)) return ok('p', L({ ar: 'اكتب الاسم بالإنجليزي بحروف إنجليزية', en: 'Write the English name in English letters' }))
    await updateProfile(me.id, { name: p.name, phone: p.phone, avatar: p.avatar })
    if (name_en !== (me.name_en || '')) { const { error } = await sb.auth.updateUser({ data: { name_en } }); if (error) throw error }
    studentChanged(); ok('p', '✓ ' + L({ ar: 'اتحفظ', en: 'Saved' })) } catch (e) { ok('p', e.message) } }
  const saveEmail = async () => { const { error } = await sb.auth.updateUser({ email: email.trim() }); ok('e', error ? error.message : '✓ ' + L({ ar: 'اتغير الإيميل (ولو التأكيد مفعّل هيوصلك إيميل تأكيد)', en: 'Email updated (check your inbox if confirmation is on)' })); studentChanged() }
  const savePw = async () => { if (pw.length < 6) return ok('w', L({ ar: '6 حروف على الأقل', en: 'At least 6 characters' })); const { error } = await sb.auth.updateUser({ password: pw }); setPw(''); ok('w', error ? error.message : '✓ ' + L({ ar: 'اتغير الباسورد', en: 'Password changed' })) }
  return <div className="mt-8 grid gap-6 lg:grid-cols-2">
    <Sec title={L({ ar: '👤 البروفايل', en: '👤 Profile' })}>
      <div className="grid gap-4 sm:grid-cols-2">{[['name', { ar: 'الاسم', en: 'Name' }], ['phone', { ar: 'الموبايل', en: 'Mobile' }]].map(([k, l]) => <div key={k}><label htmlFor={'s-' + k} className="mb-1 block text-sm font-bold">{L(l)}</label><input id={'s-' + k} className="field" value={p[k] || ''} onChange={(e) => setP({ ...p, [k]: e.target.value })} /></div>)}
        <div className="sm:col-span-2"><label htmlFor="s-name-en" className="mb-1 block text-sm font-bold">{L({ ar: 'الاسم بالإنجليزي', en: 'Name in English' })}</label><input id="s-name-en" dir="ltr" className="field" value={p.name_en || ''} placeholder={toEnglishName(p.name)} onChange={(e) => setP({ ...p, name_en: e.target.value })} aria-describedby="s-name-en-h" /><p id="s-name-en-h" className="muted mt-1 text-xs">{L({ ar: 'بيظهر في النسخة الإنجليزي. لو سيبته فاضي هنكتبه لك زي المثال.', en: 'Shown on the English version. Leave it empty to use the suggestion.' })}</p></div>
      </div>
      <AvatarPicker value={p.avatar} onChange={(a) => setP({ ...p, avatar: a })} L={L} />
      <button type="button" className="btn btn-cta" onClick={saveProfile}>{L({ ar: 'حفظ البروفايل', en: 'Save profile' })}</button><Msg m={msg.p} />
    </Sec>
    <div className="space-y-6">
      <Sec title={L({ ar: '🎨 التفضيلات', en: '🎨 Preferences' })}>
        <div className="divide-y divide-[var(--line)]">
          <Sw on={dark} onClick={toggleDark} label={L({ ar: '🌙 الوضع الداكن دايمًا', en: '🌙 Always use dark mode' })} />
          <Sw on={lang === 'en'} onClick={toggleLang} label={L({ ar: '🌐 عرض الموقع بالإنجليزي', en: '🌐 Show the site in English' })} />
          <div className="py-3"><label htmlFor="s-rec" className="mb-2 block font-bold">{L({ ar: '🎙 القارئ المفضل (بيشتغل تلقائي)', en: '🎙 Default reciter' })}</label><select id="s-rec" className="field" value={rid} onChange={(e) => { setRid(e.target.value); try { localStorage.setItem('iqra-reciter', e.target.value) } catch {} }}>{RECITERS.map((r) => <option key={r.id} value={r.id}>{L({ ar: r.ar, en: r.en })}</option>)}</select></div>
        </div>
      </Sec>
      <Sec title={L({ ar: '🔐 الإيميل والباسورد', en: '🔐 Email & password' })}>
        <div><label htmlFor="s-email" className="mb-1 block text-sm font-bold">{L({ ar: 'الإيميل', en: 'Email' })}</label><div className="flex gap-2"><input id="s-email" type="email" dir="ltr" className="field min-w-0" value={email} onChange={(e) => setEmail(e.target.value)} /><button type="button" className="btn btn-ghost" onClick={saveEmail} disabled={email.trim() === me.email}>{L({ ar: 'تغيير', en: 'Change' })}</button></div><Msg m={msg.e} /></div>
        <div><label htmlFor="s-pw" className="mb-1 block text-sm font-bold">{L({ ar: 'باسورد جديد', en: 'New password' })}</label><div className="flex gap-2"><input id="s-pw" type="password" autoComplete="new-password" className="field min-w-0" value={pw} onChange={(e) => setPw(e.target.value)} /><button type="button" className="btn btn-ghost" onClick={savePw}>{L({ ar: 'تغيير', en: 'Change' })}</button></div><Msg m={msg.w} /></div>
      </Sec>
    </div>
  </div>
}

function Reports({ list, L, isAr }) {
  if (!list.length) return null
  return <div className="border-t border-[var(--line)] p-5"><h3 className="font-black">{L({ ar: 'تقارير الحصص', en: 'Session reports' })}</h3>
    <ul className="mt-3 space-y-3">{list.map((x) => <li key={x.id} className="rounded-2xl bg-[var(--subtle)] p-4 text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><b>{new Date(x.session_date).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</b><span className={x.attended ? 'font-bold text-[var(--link)]' : 'font-bold text-red-700 dark:text-red-400'}>{x.attended ? L({ ar: 'حضر', en: 'Attended' }) : L({ ar: 'غاب', en: 'Absent' })}</span>{x.stars && <span role="img" aria-label={L({ ar: `${x.stars} من 5`, en: `${x.stars} out of 5` })} className="ms-auto text-base text-cta dark:text-gold">{'★'.repeat(x.stars)}<span className="opacity-30">{'★'.repeat(5 - x.stars)}</span></span>}</div>
      <dl className="mt-3 grid gap-3 sm:grid-cols-3">{[[{ ar: 'حفظ جديد', en: 'Memorised' }, x.memorised], [{ ar: 'مراجعة', en: 'Revised' }, x.revised], [{ ar: 'المطلوب للمرة الجاية', en: 'For next time' }, x.homework]].filter(([, v]) => v).map(([l, v]) => <div key={l.en}><dt className="muted text-xs">{L(l)}</dt><dd className="font-bold [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
      {x.note && <p className="mt-3 whitespace-pre-line [overflow-wrap:anywhere]">{x.note}</p>}</li>)}</ul></div>
}

function Dashboard({ me }) {
  const { L, t, isAr } = usePrefs()
  const [sp, setSp] = useSearchParams(); const tab = sp.get('tab') === 'settings' ? 'settings' : 'bookings'
  const [rows, setRows] = useState(null); const [ch, setCh] = useState([]); const [modal, setModal] = useState(null); const [reps, setReps] = useState([])
  const load = () => { myRequests(me.id).then((r) => { setRows(r); listReports(r.map((x) => x.id)).then(setReps) }).catch(() => setRows([])); myChanges(me.id).then(setCh) }
  useEffect(() => { load(); const a = onTableChange('requests', load), b = onTableChange('change_requests', load); return () => { a(); b() } }, [me.id])
  const sl = (s) => s ? s.split('|')[isAr ? 0 : 1] || s : '—'
  const paidTotal = (rows || []).filter((r) => r.status !== 'cancelled').reduce((a, r) => a + (r.total || 0), 0)
  return (
    <section className="wrap max-w-5xl py-16">
      <div className="card flex flex-col items-center gap-5 p-5 text-center sm:flex-row sm:p-6 sm:text-start">
        <img src={img(me.avatar)} alt="" width="88" height="88" className="size-22 shrink-0 rounded-full bg-mint ring-4 ring-brand-100" />
        <div className="w-full min-w-0 flex-1"><h1 className="text-xl font-black [overflow-wrap:anywhere] sm:text-2xl">{L({ ar: 'أهلاً', en: 'Welcome' })} <bdi>{displayName(me, isAr)}</bdi> 👋</h1><p className="muted mt-1 flex flex-wrap justify-center gap-x-3 text-sm sm:justify-start"><bdi dir="ltr" className="max-w-full [overflow-wrap:anywhere]">{me.email}</bdi>{me.phone && <bdi dir="ltr">{me.phone}</bdi>}</p></div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto"><Link to="/account?tab=settings" className="btn btn-ghost !px-3 sm:!px-5">⚙️ {L({ ar: 'الإعدادات', en: 'Settings' })}</Link><button type="button" className="btn btn-ghost" onClick={async () => { await studentSignOut(); studentChanged() }}>{L({ ar: 'خروج', en: 'Sign out' })}</button></div>
      </div>
      <div className="mt-6 flex gap-2 border-b border-[var(--line)]">{[['bookings', { ar: '📅 حجوزاتي', en: '📅 My bookings' }], ['settings', { ar: '⚙️ الإعدادات', en: '⚙️ Settings' }]].map(([k, l]) => <button key={k} type="button" onClick={() => setSp(k === 'settings' ? { tab: k } : {})} aria-pressed={tab === k} className={`-mb-px border-b-4 px-4 py-3 font-bold ${tab === k ? 'border-brand text-[var(--link)]' : 'muted border-transparent'}`}>{L(l)}</button>)}</div>
      {tab === 'settings' ? <Settings me={me} /> : <>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">{[[{ ar: 'كل الحجوزات', en: 'All bookings' }, rows?.length ?? '—'], [{ ar: 'حجوزات نشطة', en: 'Active' }, rows ? rows.filter((r) => !['cancelled', 'completed'].includes(r.status)).length : '—'], [{ ar: 'إجمالي المدفوع', en: 'Total paid' }, `${paidTotal} ${t('egp')}`]].map(([l, v], i) => <div key={i} className="card p-5"><span className="muted text-sm">{L(l)}</span><b className="block text-2xl text-[var(--link)]">{v}</b></div>)}</div>
      <div className="mt-6 grid gap-3 md:grid-cols-2"><ResumeCard /><Link to="/journey" className="card flex items-center gap-4 p-4 transition hover:border-brand sm:p-5"><img src={img('3d-target')} alt="" width="56" height="56" className="size-14" /><span className="min-w-0 flex-1"><b className="block text-lg">{t('journey')}</b><span className="muted text-sm">{L({ ar: 'وردك اليومي وخريطة حفظك وشهاداتك', en: 'Your daily wird, memorisation map and certificates' })}</span></span></Link></div>
      <div className="mt-10 flex items-center justify-between"><h2 className="text-2xl font-black">{L({ ar: 'حجوزاتي', en: 'My bookings' })}</h2><Link to="/book" className="btn btn-cta">{L({ ar: 'حجز جديد', en: 'New booking' })}</Link></div>
      {rows === null ? <p className="muted mt-6">…</p> : !rows.length ? <div className="card mt-6 p-10 text-center"><p className="muted">{L({ ar: 'لسه ما عندكش حجوزات على الحساب ده.', en: 'No bookings on this account yet.' })}</p><Link to="/trial" className="btn btn-cta mt-4">{L({ ar: 'احجز أول حصة', en: 'Book your first session' })}</Link></div> :
        <div className="mt-6 space-y-5">{rows.map((r) => {
          const T = teachers.find((x) => x.id === r.teacher), P = plans.find((x) => x.id === r.plan), PA = paths.find((x) => x.id === r.path)
          const mine = ch.filter((c) => c.request_id === r.id); const pending = mine.find((c) => c.status === 'pending'); const locked = pending || ['cancelled', 'completed'].includes(r.status)
          return <article key={r.id} className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b border-[var(--line)] p-5">{T && <img src={img(T.photo)} alt="" width="48" height="48" className="size-12 rounded-xl bg-mint" />}<div className="flex-1"><b className="block">{P ? L(P.name) : L({ ar: 'حصة تجريبية', en: 'Free trial' })}{PA && ` · ${L(PA.title)}`}</b><span className="muted text-sm">{r.ref} · {new Date(r.created_at).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div><Badge s={r.status} L={L} /></div>
            <dl className="grid gap-x-8 gap-y-3 p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">{[[{ ar: 'المعلم', en: 'Teacher' }, T ? L(T.name) : '—'], [{ ar: 'الميعاد', en: 'Time' }, sl(r.slot)], [{ ar: 'عدد الحصص', en: 'Sessions' }, P ? `${P.sessions} ${t('sessions')}` : '1'], [{ ar: 'طريقة الدفع', en: 'Payment' }, r.pay ? L(METHOD_LABEL[r.pay] || { ar: r.pay, en: r.pay }) : '—'], [{ ar: 'الخصم', en: 'Discount' }, r.discount ? `${r.discount} ${t('egp')} (${r.coupon})` : '—'], [{ ar: 'المدفوع', en: 'Paid' }, r.total != null ? `${r.total} ${t('egp')}` : L({ ar: 'مجانًا', en: 'Free' })]].map(([l, v], i) => <div key={i}><dt className="muted text-xs">{L(l)}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
            <Reports list={reps.filter((x) => x.request_id === r.id)} L={L} isAr={isAr} />
            {mine.length > 0 && <ul className="space-y-2 border-t border-[var(--line)] p-5 text-sm">{mine.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-2"><b>{L(KIND[c.kind])}</b>{c.new_slot && <span className="muted">→ {sl(c.new_slot)}</span>}<span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.status === 'pending' ? 'bg-amber-100 text-amber-800' : c.status === 'approved' ? 'bg-brand-100 text-brand' : 'bg-red-100 text-red-700'}`}>{L(CH[c.status])}</span>{c.admin_note && <span className="muted">· {c.admin_note}</span>}</li>)}</ul>}
            <div className="flex flex-wrap gap-2 border-t border-[var(--line)] bg-[var(--subtle)] p-4">
              <button type="button" disabled={locked} onClick={() => setModal({ r, kind: 'reschedule' })} className="btn btn-ghost disabled:opacity-40">🗓 {L({ ar: 'طلب تغيير الميعاد', en: 'Request new time' })}</button>
              <button type="button" disabled={locked} onClick={() => setModal({ r, kind: 'cancel' })} className="btn border border-red-300 text-red-700 disabled:opacity-40">{L({ ar: 'طلب إلغاء', en: 'Request cancellation' })}</button>
              {pending && <span className="muted self-center text-xs">{L({ ar: 'فيه طلب قيد المراجعة على الحجز ده', en: 'A request is under review for this booking' })}</span>}
            </div>
          </article>
        })}</div>}
      </>}
      {modal && <ChangeModal {...modal} L={L} isAr={isAr} onClose={() => setModal(null)} onDone={() => { setModal(null); load() }} />}
    </section>)
}

export function Account() {
  const { L } = usePrefs()
  const me = useStudent()
  if (!hasDB) return <section className="wrap py-20 text-center"><p className="muted">{L({ ar: 'الحسابات محتاجة قاعدة البيانات.', en: 'Accounts need the database.' })}</p></section>
  if (me === undefined) return <section className="wrap min-h-[50vh] py-20" />
  return me ? <Dashboard me={me} /> : <Auth />
}
