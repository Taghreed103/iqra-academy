import { Link } from 'react-router'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { usePrefs } from '../lib/prefs'
import { img, paths, teachers, testimonials } from '../lib/data'
import { Reveal, SplitTitle, Magnetic, Counter, Tilt } from '../components/motion'
import { SectionHead, TeacherCard, PathCard, Stars } from '../components/Cards'
import { Check } from '../components/Icons'

export function Stats() {
  const { L } = usePrefs()
  const s = [[50, '+', { ar: 'معلم مجاز', en: 'Certified teachers' }], [114, '', { ar: 'سورة قراءة واستماع', en: 'Surahs to read and hear' }], [15, '+', { ar: 'دولة', en: 'Countries' }], [2, '', { ar: 'لغتين: عربي وإنجليزي', en: 'Languages: Arabic & English' }]]
  return (
    <section aria-label="Stats" className="wrap -mt-12 relative z-10">
      <Reveal className="card grid grid-cols-2 gap-6 p-8 shadow-xl md:grid-cols-4">
        {s.map(([n, p, l], k) => (
          <div key={k} className="text-center"><div className="text-4xl font-black text-[var(--link)]"><Counter to={n} prefix={p} /></div><div className="muted mt-1 text-sm">{L(l)}</div></div>
        ))}
      </Reveal>
    </section>
  )
}

export function Testimonials() {
  const { L } = usePrefs()
  const row = [...testimonials, ...testimonials]
  return (
    <section className="overflow-hidden py-24" aria-labelledby="t-h">
      <div className="wrap"><SectionHead center eyebrow={L({ ar: 'آراء أولياء الأمور', en: 'Testimonials' })} title={L({ ar: 'عائلات في 15 دولة بتثق فينا', en: 'Families in 15 countries trust us' })} /><p className="muted -mt-6 mb-6 text-center text-xs">{L({ ar: 'آراء تجريبية للعرض (Demo)', en: 'Demo reviews for presentation' })}</p></div>
      <div className="group relative [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <ul className="flex w-max gap-5 animate-marquee group-hover:[animation-play-state:paused]">
          {row.map((x, k) => (
            <li key={k} aria-hidden={k >= testimonials.length} className="card w-[340px] shrink-0 p-6">
              <Stars /><p className="mt-4 text-[15px] leading-relaxed">“{L(x.text)}”</p>
              <div className="mt-5 flex items-center gap-3"><img src={img(x.photo)} alt="" width="44" height="44" loading="lazy" className="size-11 rounded-full bg-mint object-cover" /><span className="text-sm font-bold">{L(x.name)}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CTA() {
  const { L, t } = usePrefs()
  return (
    <section className="wrap pb-24">
      <Reveal className="relative overflow-hidden rounded-[32px] bg-deep p-10 text-white pattern md:p-16">
        <div className="relative z-10 max-w-xl space-y-5">
          <SplitTitle text={L({ ar: 'أول حصة علينا، جرّب بنفسك', en: 'Your first session is on us' })} className="text-3xl font-black md:text-5xl" />
          <p className="text-lg text-white/80">{L({ ar: '20 دقيقة مجانًا مع معلم مجاز تختاره، من غير أي التزام.', en: '20 free minutes with a certified teacher of your choice, no commitment.' })}</p>
          <Magnetic><Link to="/trial" className="btn btn-cta h-14 px-8 text-base">{t('book')}</Link></Magnetic>
          <p className="text-sm text-white/80">{L({ ar: 'جربت الحصة المجانية؟ ', en: 'Already had your free session? ' })}<Link to="/book" className="font-bold text-white underline">{t('bookPaid')}</Link></p>
        </div>
        <img src={img('scene-booking-success')} alt="" width="560" height="400" loading="lazy" className="absolute -bottom-6 end-0 hidden w-[44%] animate-float md:block" />
      </Reveal>
    </section>
  )
}

export default function Home() {
  const { L, t } = usePrefs()
  const hero = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const yImg = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120])
  const why = [
    ['3d-certificate', { ar: 'معلمين مجازين بالسند', en: 'Certified teachers' }, { ar: 'كل معلم بيتراجع قبل الانضمام ومعاه إجازة بالسند المتصل.', en: 'Every teacher is vetted and holds a connected-sanad Ijazah.' }],
    ['3d-chart', { ar: 'تقرير بعد كل حصة', en: 'Report after every session' }, { ar: 'ولي الأمر يتابع الحفظ والتجويد والحضور خطوة بخطوة.', en: 'Parents follow memorization, Tajweed and attendance step by step.' }],
    ['3d-calendar', { ar: 'مواعيد بتوقيتك', en: 'Your time zone' }, { ar: 'احجز في أي وقت يناسبك، وغيّر الميعاد بسهولة.', en: 'Book any time that suits you and reschedule easily.' }],
    ['3d-shield', { ar: 'آمن للأطفال', en: 'Safe for kids' }, { ar: 'حصص مسجلة ومعلمات للبنات وبيئة تعليمية آمنة.', en: 'Recorded sessions, female teachers for girls, a safe environment.' }],
  ]
  const steps = [
    ['3d-quiz', { ar: 'اختبار تحديد المسار', en: 'Take the placement test' }],
    ['3d-profile', { ar: 'اختار معلمك', en: 'Pick your teacher' }],
    ['3d-calendar', { ar: 'احجز الحصة التجريبية', en: 'Book your free trial' }],
    ['3d-trophy', { ar: 'ابدأ رحلتك وتابع تقدمك', en: 'Start and track progress' }],
  ]
  return (
    <>
      <section ref={hero} className="relative overflow-hidden bg-night pattern pb-28 pt-14 text-white md:pt-20">
        <div className="pointer-events-none absolute -top-40 start-1/2 size-[640px] rounded-full bg-brand/40 blur-[140px]" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-7">
            <Reveal><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold"><span className="size-2 animate-pulse rounded-full bg-gold" />{L({ ar: 'أكاديمية أونلاين لتحفيظ القرآن الكريم', en: 'Online Quran memorization academy' })}</span></Reveal>
            <h1 className="text-4xl font-black leading-[1.2] md:text-6xl">
              <SplitTitle as="span" text={L({ ar: 'اتعلّم القرآن', en: 'Learn the Quran' })} className="block" />
              <SplitTitle as="span" text={L({ ar: 'بإتقان من بيتك', en: 'with mastery, from home' })} className="block text-gold" />
            </h1>
            <Reveal i={2}><p className="max-w-xl text-lg text-white/80">{L({ ar: 'حفظ وتجويد وإجازات بالسند لكل الأعمار، بحصص مباشرة ومواعيد مرنة للأطفال والكبار وغير الناطقين بالعربية.', en: 'Memorization, Tajweed and Ijazah for all ages, in live sessions with flexible schedules for kids, adults and non-Arabic speakers.' })}</p></Reveal>
            <Reveal i={3} className="flex flex-wrap gap-3">
              <Magnetic><Link to="/book" className="btn btn-cta h-14 px-7 text-base">{t('bookPaid')}</Link></Magnetic>
              <Link to="/teachers" className="btn btn-light h-14 px-7">{L({ ar: 'تصفح المعلمين', en: 'Browse teachers' })}</Link>
            </Reveal>
            <Reveal i={4} className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm font-bold">
              {[{ ar: '114 سورة قراءة واستماع', en: '114 surahs to read and hear' }, { ar: 'عربي وإنجليزي', en: 'Arabic & English' }].map((x) => <span key={x.en} className="flex items-center gap-2"><span className="text-gold"><Check /></span>{L(x)}</span>)}
            </Reveal>
          </div>
          <motion.div style={{ y: yImg }} className="relative">
            <Reveal><img src={img('scene-hero-kid-online')} alt={L({ ar: 'طفل بيحضر حصة قرآن أونلاين', en: 'A child attending an online Quran class' })} width="560" height="400" fetchPriority="high" className="w-full rounded-[32px] shadow-2xl" /></Reveal>
            <motion.div className="absolute -start-4 top-8 flex items-center gap-3 rounded-2xl bg-white p-3 pe-5 text-deep shadow-xl animate-float" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }}>
              <img src={img('3d-audio')} alt="" width="44" height="44" className="size-11" /><div className="text-sm"><b>{L({ ar: 'حصة مباشرة الآن', en: 'Live session now' })}</b><div className="text-xs text-gray-600">{L({ ar: 'الشيخ أحمد · تجويد', en: 'Sheikh Ahmed · Tajweed' })}</div></div>
            </motion.div>
            <motion.div className="absolute -end-2 bottom-6 w-60 rounded-2xl bg-white p-4 text-deep shadow-xl animate-float [animation-delay:-3s]" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
              <b className="text-sm">{L({ ar: 'تقدّم سارة في جزء عمّ', en: "Sara's Juz' Amma progress" })}</b>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100"><motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ delay: 1.4, duration: 1.4, ease: [0.16, 1, 0.3, 1] }} /></div>
              <div className="mt-1 text-xs text-gray-600">65% · {L({ ar: 'ممتاز ما شاء الله', en: 'Excellent, Masha\'Allah' })}</div>
            </motion.div>
          </motion.div>
        </div>
      </section>
      <Stats />

      <section className="wrap py-24" aria-labelledby="paths">
        <div className="flex flex-wrap items-end justify-between gap-4"><SectionHead eyebrow={t('paths')} title={L({ ar: 'اختار المسار اللي يناسبك', en: 'Choose the right path' })} sub={L({ ar: 'مسارات واضحة بمستويات وتقييم بعد كل مستوى.', en: 'Clear paths with levels and an assessment after each one.' })} /><Link to="/paths" className="btn btn-ghost mb-12">{L({ ar: 'كل المسارات', en: 'All paths' })}</Link></div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{paths.slice(0, 3).map((p, i) => <PathCard key={p.id} p={p} i={i} />)}</div>
      </section>

      <section className="bg-[var(--surface)] py-24" aria-labelledby="why">
        <div className="wrap">
          <SectionHead center eyebrow={L({ ar: 'ليه اقرأ؟', en: 'Why Iqra?' })} title={L({ ar: 'تجربة تعليمية تطمّنك على ولادك', en: 'A learning experience you can trust' })} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(([ic, h, d], i) => (
              <Reveal key={i} i={i} className="h-full"><Tilt className="card h-full p-7 text-center"><img src={img(ic)} alt="" width="96" height="96" loading="lazy" className="mx-auto size-24 drop-shadow-lg" /><h3 className="mt-4 text-lg font-bold">{L(h)}</h3><p className="muted mt-2 text-sm">{L(d)}</p></Tilt></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-24" aria-labelledby="how">
        <SectionHead center eyebrow={L({ ar: 'بتشتغل إزاي؟', en: 'How it works' })} title={L({ ar: '4 خطوات وتبدأ', en: '4 steps to start' })} />
        <ol className="relative grid gap-6 md:grid-cols-4">
          <div className="absolute inset-x-[12%] top-14 hidden h-0.5 bg-gradient-to-r from-brand-300 via-gold to-brand-300 md:block" aria-hidden="true" />
          {steps.map(([ic, h], i) => (
            <Reveal as="li" key={i} i={i} className="relative text-center">
              <div className="mx-auto grid size-28 place-items-center rounded-full border-4 border-[var(--bg)] bg-mint shadow-lg dark:bg-brand-700"><img src={img(ic)} alt="" width="72" height="72" loading="lazy" className="size-18" /></div>
              <span className="mx-auto -mt-4 grid size-8 place-items-center rounded-full bg-cta text-sm font-bold text-white relative">{i + 1}</span>
              <h3 className="mt-3 font-bold">{L(h)}</h3>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="bg-[var(--surface)] py-24" aria-labelledby="teach">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4"><SectionHead eyebrow={t('teachers')} title={L({ ar: 'معلمين مميزين', en: 'Featured teachers' })} sub={L({ ar: 'مجازين بالسند ومجرّبين مع الأطفال والكبار.', en: 'Certified with sanad, experienced with kids and adults.' })} /><Link to="/teachers" className="btn btn-ghost mb-12">{L({ ar: 'كل المعلمين', en: 'All teachers' })}</Link></div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{teachers.slice(0, 4).map((x, i) => <TeacherCard key={x.id} x={x} i={i} />)}</div>
        </div>
      </section>

      <Testimonials />
      <section className="wrap pb-24">
        <Reveal className="card grid items-center gap-10 overflow-hidden p-8 md:grid-cols-2 md:p-12">
          <img src={img('scene-family')} alt={L({ ar: 'عائلة بتقرأ القرآن مع بعض', en: 'A family reading Quran together' })} width="560" height="400" loading="lazy" className="w-full rounded-3xl" />
          <div className="space-y-5">
            <SplitTitle text={L({ ar: 'متابعة كاملة لولي الأمر', en: 'Full visibility for parents' })} className="text-3xl font-black" />
            <ul className="space-y-3">{[{ ar: 'تقرير بعد كل حصة على واتساب', en: 'Report after every session on WhatsApp' }, { ar: 'لوحة متابعة للحفظ والحضور', en: 'Dashboard for memorization and attendance' }, { ar: 'حسابات كل أولادك في مكان واحد', en: "All your children's accounts in one place" }].map((x, k) => <li key={k} className="flex items-center gap-3"><span className="grid size-7 place-items-center rounded-full bg-brand text-white"><Check size={16} /></span>{L(x)}</li>)}</ul>
            <Link to="/trial" className="btn btn-primary">{t('book')}</Link>
          </div>
        </Reveal>
      </section>
      <CTA />
    </>
  )
}
