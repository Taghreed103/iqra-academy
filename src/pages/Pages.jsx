import { useMemo, useState, useId } from 'react'
import { Link, useParams, useSearchParams, useNavigate } from 'react-router'
import { motion, AnimatePresence, LayoutGroup } from 'motion/react'
import { usePrefs } from '../lib/prefs'
import { img, teachers, paths, plans, faqs, slots } from '../lib/data'
import { Reveal, SplitTitle, Tilt, Magnetic, Counter } from '../components/motion'
import { SectionHead, TeacherCard, PathCard, Stars } from '../components/Cards'
import { Check, Plus } from '../components/Icons'
import { Testimonials, CTA } from './Home'
import { saveRequest } from '../lib/db'
import { rememberMine } from './Extra'

function PageHero({ eyebrow, title, sub, image }) {
  return (
    <section className="relative overflow-hidden bg-night pattern py-20 text-white">
      <div className="pointer-events-none absolute -top-32 end-0 size-[520px] rounded-full bg-brand/40 blur-[120px]" aria-hidden="true" />
      <div className="wrap relative grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <Reveal><span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold">{eyebrow}</span></Reveal>
          <SplitTitle as="h1" text={title} className="text-4xl font-black md:text-5xl" />
          {sub && <Reveal i={2}><p className="max-w-xl text-lg text-white/80">{sub}</p></Reveal>}
        </div>
        {image && <Reveal i={1}><img src={img(image)} alt="" width="560" height="400" fetchPriority="high" className="mx-auto w-full max-w-md rounded-3xl animate-float" /></Reveal>}
      </div>
    </section>
  )
}

/* ---------- About (inspired by institute "about" pages) ---------- */
export function About() {
  const { L, t } = usePrefs()
  const values = [['3d-shield', { ar: 'الثقة', en: 'Trust' }, { ar: 'معلمين مجازين بالسند ومراجَعين قبل الانضمام.', en: 'Teachers certified with sanad and vetted before joining.' }], ['3d-target', { ar: 'الإتقان', en: 'Mastery' }, { ar: 'منهج واضح وتقرير مفصّل بعد كل حصة.', en: 'A clear curriculum and a detailed report after every session.' }], ['3d-clock', { ar: 'المرونة', en: 'Flexibility' }, { ar: 'مواعيد بتوقيتك وباقات تناسب ظروفك.', en: 'Times in your zone and plans that fit your life.' }], ['3d-chat', { ar: 'الرعاية', en: 'Care' }, { ar: 'متابعة شخصية وتواصل دائم مع ولي الأمر.', en: 'Personal follow-up and ongoing contact with parents.' }]]
  const mv = [[{ ar: 'رسالتنا', en: 'Our mission' }, { ar: 'نوصّل القرآن لكل بيت مسلم حول العالم، بتعليم متقن على يد معلمين مجازين، وبتجربة مريحة وآمنة للأطفال والكبار.', en: 'To bring the Quran to every Muslim home worldwide through mastered teaching by certified teachers, in a safe, comfortable experience for kids and adults.' }, '3d-mushaf'], [{ ar: 'رؤيتنا', en: 'Our vision' }, { ar: 'نكون الأكاديمية الأولى عربيًا لتعليم القرآن أونلاين، ونخرّج جيل يقرأ القرآن صح ويحبه.', en: 'To be the leading online Quran academy and raise a generation that recites the Quran correctly and loves it.' }, '3d-globe']]
  return (
    <>
      <PageHero eyebrow={t('about')} title={L({ ar: 'عن أكاديمية اقرأ', en: 'About Iqra Academy' })} sub={L({ ar: 'أكاديمية أونلاين متخصصة في تحفيظ القرآن الكريم وتعليم التجويد والعلوم الشرعية، مع نخبة من المعلمين المجازين بالسند.', en: 'An online academy specialized in Quran memorization, Tajweed and Islamic studies, with a select team of teachers certified with sanad.' })} image="scene-ijazah" />
      <section className="wrap -mt-10 relative z-10"><Reveal className="card grid grid-cols-2 gap-6 p-8 shadow-xl md:grid-cols-4">{[[50, { ar: 'معلم مجاز', en: 'Certified teachers' }], [114, { ar: 'سورة', en: 'Surahs' }], [15, { ar: 'دولة', en: 'Countries' }], [8, { ar: 'سنين خبرة', en: 'Years' }]].map(([n, l], k) => <div key={k} className="text-center"><div className="text-4xl font-black text-[var(--link)]"><Counter to={n} prefix={n === 114 ? '' : '+'} /></div><div className="muted text-sm">{L(l)}</div></div>)}</Reveal></section>
      <section className="wrap grid gap-6 py-24 md:grid-cols-2">
        {mv.map(([h, d, ic], i) => <Reveal key={i} i={i} className="h-full"><Tilt className="card h-full p-8"><img src={img(ic)} alt="" width="80" height="80" loading="lazy" className="size-20" /><h2 className="mt-4 text-2xl font-black">{L(h)}</h2><p className="muted mt-3 leading-loose">{L(d)}</p></Tilt></Reveal>)}
      </section>
      <section className="bg-[var(--surface)] py-24">
        <div className="wrap grid items-center gap-12 md:grid-cols-2">
          <Reveal><img src={img('scene-women-class')} alt={L({ ar: 'حلقة قرآن للنساء', en: 'A Quran class for women' })} width="560" height="400" loading="lazy" className="w-full rounded-3xl shadow-xl" /></Reveal>
          <div>
            <SectionHead eyebrow={L({ ar: 'منهجنا', en: 'Our approach' })} title={L({ ar: 'تعليم متدرج بخطة واضحة', en: 'Step-by-step learning with a clear plan' })} />
            <ul className="space-y-4">{[{ ar: 'اختبار تحديد مستوى قبل البداية', en: 'A placement test before you start' }, { ar: 'مستويات كل واحد 8 أسابيع وبعده تقييم', en: 'Levels of 8 weeks each, then an assessment' }, { ar: 'حصص فردية مباشرة بالصوت والصورة', en: 'Live one-to-one audio & video sessions' }, { ar: 'شهادة وإجازة بالسند في نهاية المسار', en: 'A certificate and Ijazah at the end of the path' }].map((x, k) => <Reveal as="li" key={k} i={k} className="flex items-center gap-3 text-lg"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white"><Check size={18} /></span>{L(x)}</Reveal>)}</ul>
          </div>
        </div>
      </section>
      <section className="wrap py-24"><SectionHead center eyebrow={L({ ar: 'مبادئنا', en: 'Our principles' })} title={L({ ar: 'قيمنا', en: 'Our values' })} sub={L({ ar: 'أربع قيم بنلتزم بيها في كل حصة ومع كل طالب.', en: 'Four values we keep in every session, with every student.' })} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{values.map(([ic, h, d], i) => <Reveal key={i} i={i} className="h-full"><Tilt className="card h-full p-7 text-center"><img src={img(ic)} alt="" width="88" height="88" loading="lazy" className="mx-auto size-22" /><h3 className="mt-4 text-xl font-bold">{L(h)}</h3><p className="muted mt-2 text-sm">{L(d)}</p></Tilt></Reveal>)}</div>
      </section>
      <section className="bg-[var(--surface)] py-24"><div className="wrap"><SectionHead center eyebrow={L({ ar: 'فريقنا', en: 'Our team' })} title={L({ ar: 'نخبة من المعلمين المجازين', en: 'Our certified teachers' })} /><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{teachers.slice(0, 4).map((x, i) => <TeacherCard key={x.id} x={x} i={i} />)}</div></div></section>
      <Testimonials />
      <CTA />
    </>
  )
}

/* ---------- Teachers list with filters ---------- */
export function Teachers() {
  const { L, t } = usePrefs()
  const [tag, setTag] = useState('all'), [g, setG] = useState('all'), [q, setQ] = useState('')
  const tags = [['all', { ar: 'الكل', en: 'All' }], ['hifz', { ar: 'حفظ', en: 'Hifz' }], ['tajweed', { ar: 'تجويد', en: 'Tajweed' }], ['ijazah', { ar: 'إجازة', en: 'Ijazah' }], ['kids', { ar: 'أطفال', en: 'Kids' }], ['arabic', { ar: 'غير الناطقين', en: 'Non-Arabic' }]]
  const list = useMemo(() => teachers.filter((x) => (tag === 'all' || x.tags.includes(tag)) && (g === 'all' || x.gender === g) && (!q || (x.name.ar + x.name.en).toLowerCase().includes(q.toLowerCase()))), [tag, g, q])
  return (
    <>
      <PageHero eyebrow={t('teachers')} title={L({ ar: 'اختار معلمك المناسب', en: 'Find your teacher' })} sub={L({ ar: 'كل المعلمين مجازين بالسند ومتاحين بتوقيتك.', en: 'All teachers are certified with sanad and available in your time zone.' })} />
      <section className="wrap py-14">
        <div className="card mb-10 flex flex-wrap items-center gap-4 p-4" role="search">
          <label className="sr-only" htmlFor="tq">{L({ ar: 'ابحث باسم المعلم', en: 'Search by name' })}</label>
          <input id="tq" className="field max-w-xs" placeholder={L({ ar: 'ابحث باسم المعلم…', en: 'Search by name…' })} value={q} onChange={(e) => setQ(e.target.value)} />
          <LayoutGroup><div className="flex flex-wrap gap-2" role="group" aria-label={t('paths')}>{tags.map(([k, l]) => <button key={k} onClick={() => setTag(k)} aria-pressed={tag === k} className={`relative rounded-full px-4 py-2 text-sm font-bold transition ${tag === k ? 'text-white' : 'muted hover:text-[var(--ink)]'}`}>{tag === k && <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}<span className="relative">{L(l)}</span></button>)}</div></LayoutGroup>
          <label className="ms-auto flex items-center gap-2 text-sm"><span className="muted">{L({ ar: 'المعلم:', en: 'Teacher:' })}</span><select className="field h-10 w-auto" value={g} onChange={(e) => setG(e.target.value)}><option value="all">{L({ ar: 'الكل', en: 'All' })}</option><option value="m">{L({ ar: 'معلم', en: 'Male' })}</option><option value="f">{L({ ar: 'معلمة', en: 'Female' })}</option></select></label>
        </div>
        <p className="muted mb-6" aria-live="polite">{list.length} {L({ ar: 'معلم متاح', en: 'teachers available' })}</p>
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">{list.map((x, i) => <motion.div key={x.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}><TeacherCard x={x} i={i} /></motion.div>)}</AnimatePresence>
        </motion.div>
        {!list.length && <div className="py-16 text-center"><img src={img('state-empty-search')} alt="" width="344" height="276" className="mx-auto w-64" /><p className="mt-4 text-lg font-bold">{L({ ar: 'مفيش معلمين بالفلاتر دي', en: 'No teachers match these filters' })}</p><button className="btn btn-ghost mt-4" onClick={() => { setTag('all'); setG('all'); setQ('') }}>{L({ ar: 'امسح الفلاتر', en: 'Clear filters' })}</button></div>}
      </section>
    </>
  )
}

export function TeacherProfile() {
  const { id } = useParams()
  const { L, t } = usePrefs()
  const x = teachers.find((k) => k.id === id) || teachers[0]
  return (
    <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-8">
        <Reveal className="card flex flex-col gap-6 p-6 sm:flex-row">
          <img src={img(x.photo)} alt={L(x.name)} width="288" height="288" className="size-44 rounded-3xl bg-mint object-cover" />
          <div className="space-y-3"><span className="eyebrow">{L({ ar: 'مجاز بالسند', en: 'Certified with sanad' })}</span><h1 className="text-3xl font-black">{L(x.name)}</h1><p className="muted">{L(x.role)}</p><div className="flex flex-wrap items-center gap-4 text-sm"><span className="flex items-center gap-1"><Stars /><b>{x.rating}</b> ({x.reviews} {t('reviews')})</span><span>{x.students} {t('students')}</span><span>{x.years} {t('years')}</span></div></div>
        </Reveal>
        <Reveal i={1} className="card p-8"><h2 className="text-xl font-bold">{L({ ar: 'نبذة', en: 'About' })}</h2><p className="muted mt-3 leading-loose">{L(x.bio)}</p></Reveal>
        <Reveal i={2}><Testimonials /></Reveal>
      </div>
      <aside className="lg:sticky lg:top-28 h-fit">
        <Reveal className="card space-y-5 p-6 shadow-xl">
          <div className="text-3xl font-black text-[var(--link)]">{x.price} {t('egp')} <span className="muted text-sm font-normal">{t('perSession')} · 45 min</span></div>
          <Magnetic><Link to={`/trial?teacher=${x.id}`} className="btn btn-cta w-full">{t('book')}</Link></Magnetic>
          <Link to={`/book?teacher=${x.id}`} className="btn btn-ghost w-full">{t('bookPaid')}</Link>
          <a href="https://wa.me/201021012724" target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">{L({ ar: 'تواصل واتساب', en: 'WhatsApp us' })}</a>
          <p className="muted text-center text-xs">{L({ ar: 'إلغاء مجاني قبل الحصة بـ 12 ساعة', en: 'Free cancellation up to 12 hours before' })}</p>
        </Reveal>
      </aside>
    </section>
  )
}

export function Paths() {
  const { L, t } = usePrefs()
  return (<><PageHero eyebrow={t('paths')} title={L({ ar: 'مسارات تعليمية لكل مستوى', en: 'Learning paths for every level' })} sub={L({ ar: 'كل مسار بمستويات واضحة وتقييم وشهادة في الآخر.', en: 'Each path has clear levels, assessments and a certificate.' })} image="scene-auth-welcome" />
    <section className="wrap py-20"><Link to="/quiz" className="card mb-8 flex flex-col items-center gap-4 p-6 text-center transition hover:border-brand sm:flex-row sm:text-start"><img src={img('3d-quiz')} alt="" width="64" height="64" className="size-16" /><span className="flex-1"><b className="block text-xl">{L({ ar: 'مش عارف تختار؟', en: 'Not sure which one?' })}</b><span className="muted">{L({ ar: 'جاوب على 5 أسئلة ونرشّحلك المسار المناسب.', en: 'Answer 5 questions and we suggest the right path.' })}</span></span><span className="btn btn-primary">{L({ ar: 'ابدأ الاختبار', en: 'Start the quiz' })}</span></Link><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{paths.map((p, i) => <PathCard key={p.id} p={p} i={i} />)}</div></section><CTA /></>)
}

export function Pricing() {
  const { L, t } = usePrefs()
  return (
    <><PageHero eyebrow={t('pricing')} title={L({ ar: 'اختار الباقة المناسبة', en: 'Choose your plan' })} sub={L({ ar: 'كل الباقات مع معلم مجاز وتقرير شهري وجروب واتساب.', en: 'All plans include a certified teacher, monthly report and a WhatsApp group.' })} />
      <section className="wrap py-20"><div className="grid gap-6 md:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.id} i={i} className="h-full"><Tilt className={`card relative h-full p-8 ${p.popular ? 'border-brand ring-2 ring-brand' : ''}`}>
            {p.popular && <span className="absolute -top-3 start-8 rounded-full bg-cta px-3 py-1 text-xs font-bold text-white">{L({ ar: 'الأكثر طلبًا', en: 'Most popular' })}</span>}
            <h2 className="text-xl font-bold">{L(p.name)}</h2>
            <div className="my-5 text-5xl font-black">{p.price}<span className="muted ms-2 text-base font-normal">{t('egp')} {t('perMonth')}</span></div>
            <ul className="mb-8 space-y-3 text-sm">{[{ ar: `${p.sessions} حصص شهريًا`, en: `${p.sessions} sessions / month` }, { ar: 'معلم مجاز بالسند', en: 'Teacher certified with sanad' }, { ar: 'تقرير شهري لولي الأمر', en: 'Monthly parent report' }, { ar: 'إلغاء في أي وقت', en: 'Cancel anytime' }].map((x, k) => <li key={k} className="flex items-center gap-2"><Check size={18} className="text-[var(--link)]" />{L(x)}</li>)}</ul>
            <Link to={`/checkout?plan=${p.id}`} className={`btn w-full ${p.popular ? 'btn-cta' : 'btn-ghost'}`}>{L({ ar: 'اشترك', en: 'Subscribe' })}</Link>
          </Tilt></Reveal>
        ))}
      </div><p className="muted mt-8 text-center">{L({ ar: 'تقدر تلغي في أي وقت · أول حصة مجانًا، ', en: 'Cancel anytime · Your first session is free, ' })}<Link to="/trial" className="font-bold text-[var(--link)] underline">{L({ ar: 'احجزها من هنا', en: 'book it here' })}</Link></p></section>
      <FAQList /></>
  )
}

function FAQList() {
  const { L } = usePrefs()
  const [open, setOpen] = useState(0)
  const base = useId()
  return (
    <section className="wrap max-w-3xl py-20"><SectionHead center eyebrow="FAQ" title={L({ ar: 'الأسئلة الشائعة', en: 'Frequently asked questions' })} />
      <div className="space-y-3">{faqs.map((f, i) => { const o = open === i; return (
        <Reveal key={i} i={i} className="card overflow-hidden">
          <h3><button className="flex w-full items-center justify-between gap-4 p-5 text-start font-bold" aria-expanded={o} aria-controls={`${base}-${i}`} onClick={() => setOpen(o ? -1 : i)}>{L(f.q)}<motion.span animate={{ rotate: o ? 45 : 0 }} className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand"><Plus size={18} /></motion.span></button></h3>
          <AnimatePresence initial={false}>{o && <motion.div id={`${base}-${i}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}><p className="muted px-5 pb-5">{L(f.a)}</p></motion.div>}</AnimatePresence>
        </Reveal>) })}</div>
    </section>
  )
}
export function FAQ() { const { L, t } = usePrefs(); return <><PageHero eyebrow={t('faq')} title={L({ ar: 'عندك سؤال؟', en: 'Have a question?' })} /><FAQList /><CTA /></> }

function Field({ id, label, type = 'text', f, set, err, ...p }) {
  return <div><label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label><input id={id} type={type} className={`field ${err[id] ? 'border-red-600' : ''}`} value={f[id]} onChange={(e) => set(id, e.target.value)} aria-invalid={!!err[id]} aria-describedby={err[id] ? `${id}-e` : undefined} {...p} />{err[id] && <p id={`${id}-e`} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">{err[id]}</p>}</div>
}

/* ---------- Booking flow (works end-to-end, saved locally + WhatsApp) ---------- */
export function Book() {
  const { L, t, isAr } = usePrefs()
  const [sp] = useSearchParams()
  const [step, setStep] = useState(0)
  const [f, setF] = useState({ path: sp.get('path') || 'hifz', teacher: sp.get('teacher') || 'ahmed', slot: '', who: 'child', name: '', phone: '', email: '' })
  const [err, setErr] = useState({})
  const [ref, setRef] = useState('')
  const nav = useNavigate()
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const steps = [{ ar: 'المسار', en: 'Path' }, { ar: 'المعلم والميعاد', en: 'Teacher & time' }, { ar: 'بياناتك', en: 'Your details' }]
  const T = teachers.find((x) => x.id === f.teacher)
  const next = () => {
    if (step === 1 && !f.slot) return setErr({ slot: L({ ar: 'اختار ميعاد', en: 'Pick a time' }) })
    if (step === 2) { const e = {}; if (f.name.trim().length < 2) e.name = L({ ar: 'اكتب الاسم', en: 'Enter a name' }); if (!/^\+?[\d\s]{8,}$/.test(f.phone)) e.phone = L({ ar: 'رقم موبايل غير صحيح', en: 'Invalid phone number' }); if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = L({ ar: 'إيميل غير صحيح', en: 'Invalid email' }); setErr(e); if (Object.keys(e).length) return
      return nav('/checkout?' + new URLSearchParams({ path: f.path, teacher: f.teacher, slot: f.slot, name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() })) }
    setErr({}); setStep((s) => s + 1); scrollTo({ top: 0, behavior: 'smooth' })
  }
  const slot = f.slot ? f.slot.split('|')[isAr ? 0 : 1] : ''
  const wa = `https://wa.me/201021012724?text=${encodeURIComponent(`${isAr ? 'حجز حصة تجريبية' : 'Free trial booking'}: ${f.name} · ${L(T.name)} · ${slot} · ${f.phone}`)}`
  const Opt = ({ on, onClick, children }) => <button type="button" onClick={onClick} aria-pressed={on} className={`card flex items-center gap-4 p-4 text-start transition ${on ? 'border-brand ring-2 ring-brand' : 'hover:border-brand-300'}`}>{children}{on && <span className="ms-auto grid size-7 place-items-center rounded-full bg-brand text-white"><Check size={16} /></span>}</button>
  if (step === 3) return (
    <section className="wrap py-20 text-center">
      <motion.img initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }} src={img('scene-booking-success')} alt="" width="560" height="400" className="mx-auto w-full max-w-md" />
      <h1 className="mt-6 text-3xl font-black">{L({ ar: 'تم الحجز بنجاح 🎉', en: 'Booking confirmed 🎉' })}</h1>{ref && <p className="mt-2 font-bold">{L({ ar: 'رقم الحجز', en: 'Booking ref' })}: {ref}</p>}
      <p className="muted mx-auto mt-3 max-w-lg">{L({ ar: `حصتك التجريبية مع ${T.name.ar} يوم ${slot}. ابعت تأكيد على واتساب علشان المعلم يضيفك للجروب.`, en: `Your trial with ${T.name.en} on ${slot}. Send a WhatsApp confirmation so the teacher can add you to the group.` })}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-cta">{L({ ar: 'أكّد على واتساب', en: 'Confirm on WhatsApp' })}</a><Link to="/" className="btn btn-ghost">{t('home')}</Link></div>
    </section>)
  return (
    <section className="wrap max-w-4xl py-16">
      <h1 className="text-3xl font-black md:text-4xl">{L({ ar: 'احجز حصصك', en: 'Book your sessions' })}</h1>
      <p className="muted mt-3">{L({ ar: 'لو لسه ما جربتش، ', en: 'New here? ' })}<Link to={`/trial?teacher=${f.teacher}`} className="font-bold text-[var(--link)] underline">{L({ ar: 'ابدأ بحصة مجانية من غير دفع', en: 'Start with a free session, no payment' })}</Link></p>
      <ol className="my-8 grid grid-cols-3 gap-2" aria-label="Steps">{steps.map((s, i) => <li key={i} aria-current={i === step ? 'step' : undefined} className="space-y-2"><div className="h-1.5 overflow-hidden rounded-full bg-[var(--subtle)]"><motion.div className="h-full bg-brand" animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.6 }} /></div><span className={`text-sm font-bold ${i <= step ? 'text-[var(--link)]' : 'muted'}`}>{i + 1}. {L(s)}</span></li>)}</ol>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: isAr ? -40 : 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? 40 : -40 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
          {step === 0 && <fieldset><legend className="mb-4 text-xl font-bold">{L({ ar: 'عايز تتعلم إيه؟', en: 'What do you want to learn?' })}</legend><div className="grid gap-3 sm:grid-cols-2">{paths.map((p) => <Opt key={p.id} on={f.path === p.id} onClick={() => set('path', p.id)}><img src={img(p.image)} alt="" width="56" height="56" className="size-14" /><span><b className="block">{L(p.title)}</b><span className="muted text-sm">{L(p.tag)}</span></span></Opt>)}</div>
            <fieldset className="mt-8"><legend className="mb-4 text-xl font-bold">{L({ ar: 'مين هيتعلم؟', en: "Who's learning?" })}</legend><div className="grid gap-3 sm:grid-cols-2">{[['child', 'avatar-little-girl', { ar: 'طفلي', en: 'My child' }], ['me', 'avatar-young-man', { ar: 'أنا (بالغ)', en: 'Me (adult)' }]].map(([k, a, l]) => <Opt key={k} on={f.who === k} onClick={() => set('who', k)}><img src={img(a)} alt="" width="56" height="56" className="size-14 rounded-full bg-mint" /><b>{L(l)}</b></Opt>)}</div></fieldset></fieldset>}
          {step === 1 && <><fieldset><legend className="mb-4 text-xl font-bold">{L({ ar: 'اختار المعلم', en: 'Choose a teacher' })}</legend><div className="grid gap-3 sm:grid-cols-2">{teachers.map((x) => <Opt key={x.id} on={f.teacher === x.id} onClick={() => set('teacher', x.id)}><img src={img(x.photo)} alt="" width="56" height="56" className="size-14 rounded-2xl bg-mint" /><span><b className="block">{L(x.name)}</b><span className="muted text-sm">★ {x.rating} · {L(x.role)}</span></span></Opt>)}</div></fieldset>
            <fieldset className="mt-8"><legend className="mb-4 text-xl font-bold">{L({ ar: 'اختار ميعاد (بتوقيتك)', en: 'Pick a time (your time zone)' })}</legend><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{slots.map((s) => <button type="button" key={s} onClick={() => set('slot', s)} aria-pressed={f.slot === s} className={`rounded-xl border-2 p-4 font-bold transition ${f.slot === s ? 'border-brand bg-brand text-white' : 'border-[var(--line)] hover:border-brand-300'}`}>{s.split('|')[isAr ? 0 : 1]}</button>)}</div>{err.slot && <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">{err.slot}</p>}</fieldset></>}
          {step === 2 && <div className="grid gap-5 sm:grid-cols-2"><Field f={f} set={set} err={err} id="name" label={L({ ar: f.who === 'child' ? 'اسم الطفل' : 'الاسم', en: f.who === 'child' ? "Child's name" : 'Name' })} autoComplete="name" required /><Field f={f} set={set} err={err} id="phone" label={L({ ar: 'رقم الموبايل (واتساب)', en: 'Mobile (WhatsApp)' })} type="tel" inputMode="tel" autoComplete="tel" required /><Field f={f} set={set} err={err} id="email" label={L({ ar: 'الإيميل (اختياري)', en: 'Email (optional)' })} type="email" autoComplete="email" />
            <div className="card p-5 sm:col-span-2"><b>{L({ ar: 'ملخص الحجز', en: 'Summary' })}</b><p className="muted mt-2 text-sm">{L(paths.find((p) => p.id === f.path).title)} · {L(T.name)} · {slot} · 45 min · <span>{L({ ar: 'هتختار الباقة وتدفع في الخطوة الجاية', en: 'Pick a plan and pay next' })}</span></p></div></div>}
        </motion.div>
      </AnimatePresence>
      <div className="mt-10 flex justify-between gap-3">
        <button className="btn btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={!step} style={{ visibility: step ? 'visible' : 'hidden' }}>{L({ ar: 'رجوع', en: 'Back' })}</button>
        <Magnetic><button className="btn btn-cta px-8" onClick={next}>{step === 2 ? L({ ar: 'متابعة للدفع', en: 'Continue to payment' }) : L({ ar: 'التالي', en: 'Next' })}</button></Magnetic>
      </div>
    </section>
  )
}

export function NotFound() {
  const { L, t } = usePrefs()
  return <section className="wrap py-24 text-center"><img src={img('state-404')} alt="" width="344" height="276" className="mx-auto w-80" /><h1 className="mt-6 text-3xl font-black">{L({ ar: 'الصفحة مش موجودة', en: 'Page not found' })}</h1><Link to="/" className="btn btn-primary mt-6">{t('home')}</Link></section>
}
