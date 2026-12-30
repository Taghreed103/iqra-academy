// Placement quiz: 5 short questions, then a suggested path and a free session with the path already chosen.
import { useState } from 'react'
import { Link } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img, paths, teachers } from '../lib/data'

const Q = [
  { id: 'who', q: { ar: 'مين اللي هيتعلم؟', en: 'Who is learning?' }, a: [['child', { ar: 'طفل', en: 'A child' }, 'avatar-little-girl'], ['adult', { ar: 'شخص كبير', en: 'An adult' }, 'avatar-young-man']] },
  { id: 'native', q: { ar: 'العربي هو لغته الأساسية؟', en: 'Is Arabic their first language?' }, a: [['yes', { ar: 'أيوه', en: 'Yes' }], ['no', { ar: 'لأ، لغة تانية', en: 'No, another language' }]] },
  { id: 'read', q: { ar: 'بيقرا من المصحف إزاي؟', en: 'How is their Quran reading?' }, a: [['none', { ar: 'لسه بيتعلم الحروف', en: 'Still learning the letters' }], ['some', { ar: 'بيقرا، بس ببطء أو بأخطاء', en: 'Reads slowly or with mistakes' }], ['good', { ar: 'بيقرا كويس ومش عارف كل الأحكام', en: 'Reads well, not sure of all the rules' }], ['tajweed', { ar: 'بيقرا بالتجويد', en: 'Reads with Tajweed' }]] },
  { id: 'hifz', q: { ar: 'حافظ قد إيه؟', en: 'How much have they memorised?' }, a: [['little', { ar: 'لسه، أو سور قصيرة', en: 'Nothing yet, or short surahs' }], ['juz', { ar: 'جزء أو أكتر', en: 'One juz or more' }], ['all', { ar: 'القرآن كله', en: 'The whole Quran' }]] },
  { id: 'goal', q: { ar: 'أهم هدف دلوقتي؟', en: 'What matters most right now?' }, a: [['hifz', { ar: 'أحفظ سور جديدة', en: 'Memorise new surahs' }], ['recite', { ar: 'أصحّح قراءتي وتجويدي', en: 'Improve recitation and Tajweed' }], ['revise', { ar: 'أثبّت اللي حفظته', en: 'Keep what I memorised strong' }], ['ijazah', { ar: 'آخد إجازة بالسند', en: 'Earn an Ijazah' }]] },
]
const WHY = {
  arabic: { ar: 'هنبدأ من الحروف والنطق بشرح بالإنجليزي، خطوة خطوة.', en: 'You start with letters and pronunciation, explained in English step by step.' },
  kids: { ar: 'في السن ده الأساس هو القراءة الصح، بأسلوب ممتع للأطفال.', en: 'At this stage the base is reading correctly, in a fun way made for kids.' },
  letters: { ar: 'هنبدأ معاك من الحروف وتصحيح النطق، وبعدها أحكام التجويد.', en: 'You start with letters and pronunciation, then move on to the Tajweed rules.' },
  tajweed: { ar: 'تصحيح القراءة هو أسرع خطوة تفرق معاك دلوقتي.', en: 'Correcting your recitation is the step that helps you most now.' },
  hifz: { ar: 'مستواك مناسب تبدأ خطة حفظ، ومعاها مراجعة ثابتة.', en: 'You are ready for a memorisation plan with steady revision.' },
  revision: { ar: 'عندك محفوظ محتاج يثبت، فالمراجعة المنظمة أولى من حفظ جديد.', en: 'You have surahs to strengthen, so organised revision comes before new ones.' },
  ijazah: { ar: 'حافظ وبتقرا بالتجويد، فتقدر تبدأ القراءة على شيخ مجاز.', en: 'You memorised the Quran and read with Tajweed, so you can start reading to a certified sheikh.' },
  toIjazahT: { ar: 'الطريق للإجازة بيبدأ بإتقان التجويد، وده مكانك دلوقتي.', en: 'The road to an Ijazah starts with mastering Tajweed. This is your place now.' },
  toIjazahH: { ar: 'تجويدك كويس. كمّل الحفظ الأول، وبعده الإجازة.', en: 'Your Tajweed is good. Complete your memorisation first, then the Ijazah.' },
}
/** Returns [path id, reason key]. Reading level comes first, then the goal. */
export function suggest({ who, native, read, hifz, goal }) {
  const weak = read === 'none' || read === 'some'
  if (native === 'no' && weak) return ['arabic', 'arabic']
  if (read === 'none') return who === 'child' ? ['kids', 'kids'] : ['tajweed', 'letters']
  if (goal === 'ijazah') return read !== 'tajweed' ? ['tajweed', 'toIjazahT'] : hifz === 'all' ? ['ijazah', 'ijazah'] : ['hifz', 'toIjazahH']
  if (goal === 'recite') return ['tajweed', 'tajweed']
  if (goal === 'revise' && hifz !== 'little') return ['revision', 'revision']
  if (who === 'child' && weak) return ['kids', 'kids']
  if (hifz === 'all') return ['revision', 'revision']
  return ['hifz', 'hifz']
}

export function Quiz() {
  const { L, t, isAr } = usePrefs()
  const [step, setStep] = useState(0); const [a, setA] = useState({})
  const answer = (v) => { setA((x) => ({ ...x, [Q[step].id]: v })); setStep(step + 1); scrollTo({ top: 0, behavior: 'smooth' }) }
  if (step === Q.length) {
    const [id, why] = suggest(a); const p = paths.find((x) => x.id === id)
    const T = teachers.filter((x) => x.tags.includes(id === 'revision' ? 'hifz' : id)).slice(0, 2)
    return (
      <section className="wrap max-w-4xl py-12 md:py-16" aria-live="polite">
        <div className="card overflow-hidden"><div className="grid md:grid-cols-[1fr_1.4fr]">
          <div className="grid place-items-center bg-deep pattern p-8"><img src={img(p.image)} alt="" width="240" height="240" className="w-44 md:w-56" /></div>
          <div className="space-y-5 p-6 md:p-10">
            <div><p className="text-sm font-bold text-cta dark:text-gold">{L({ ar: 'المسار المناسب ليك', en: 'The right path for you' })}</p><h1 className="mt-1 text-3xl font-black md:text-4xl">{L(p.title)}</h1></div>
            <p className="text-lg">{L(WHY[why])}</p>
            {T.length > 0 && <div><p className="muted mb-2 text-sm">{L({ ar: 'معلمين في المسار ده', en: 'Teachers for this path' })}</p><ul className="flex flex-wrap gap-3">{T.map((x) => <li key={x.id}><Link to={`/teachers/${x.id}`} className="flex items-center gap-2 rounded-full border border-[var(--line)] py-1 pe-4 ps-1 text-sm font-bold hover:border-brand"><img src={img(x.photo)} alt="" width="36" height="36" className="size-9 rounded-full bg-mint" />{L(x.name)}</Link></li>)}</ul></div>}
            <Link to={`/trial?path=${id}`} className="btn btn-cta h-14 w-full text-base">{L({ ar: 'جرّب أول حصة مجانًا', en: 'Try the first session free' })}</Link>
            <p className="muted text-sm">{L({ ar: '20 دقيقة، من غير دفع. المعلم هيتأكد معاك من المستوى في الحصة.', en: '20 minutes, no payment. The teacher will confirm your level in the session.' })}</p>
            <button type="button" className="text-sm font-bold text-[var(--link)] underline" onClick={() => { setA({}); setStep(0) }}>{L({ ar: 'أعيد الأسئلة', en: 'Start again' })}</button>
          </div></div></div>
      </section>)
  }
  const s = Q[step]
  return (
    <section className="wrap max-w-3xl py-12 md:py-16">
      {step === 0 && <header className="mb-8 flex items-center gap-4"><img src={img('3d-quiz')} alt="" width="72" height="72" className="size-18" /><div><h1 className="text-3xl font-black md:text-4xl">{t('quiz')}</h1><p className="muted mt-1">{L({ ar: '5 أسئلة سهلة ونقولك تبدأ منين.', en: '5 easy questions and we tell you where to start.' })}</p></div></header>}
      <div className="flex items-center gap-3 text-sm font-bold"><span>{L({ ar: `سؤال ${step + 1} من ${Q.length}`, en: `Question ${step + 1} of ${Q.length}` })}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--subtle)]"><div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${((step + 1) / Q.length) * 100}%` }} /></div></div>
      <fieldset key={s.id} className="mt-8"><legend className="mb-5 text-2xl font-black md:text-3xl">{L(s.q)}</legend>
        <div className="grid gap-3 sm:grid-cols-2">{s.a.map(([v, l, pic]) => <button key={v} type="button" onClick={() => answer(v)} aria-pressed={a[s.id] === v} className={`card flex min-h-20 items-center gap-4 p-5 text-start text-lg font-bold transition hover:border-brand hover:shadow-md ${a[s.id] === v ? 'border-brand ring-2 ring-brand' : ''}`}>{pic && <img src={img(pic)} alt="" width="56" height="56" className="size-14 rounded-full bg-mint" />}{L(l)}</button>)}</div></fieldset>
      {step > 0 && <button type="button" className="btn btn-ghost mt-8" onClick={() => setStep(step - 1)}>{isAr ? '→' : '←'} {L({ ar: 'السؤال اللي قبله', en: 'Previous question' })}</button>}
    </section>)
}
