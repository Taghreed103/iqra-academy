// Quran: surah index, full surah text (Uthmani script with tashkeel) and a recitation player.
// Text + surah list come from api.alquran.cloud, audio streams from mp3quran.net (both free, no keys).
// Nothing heavy is bundled: data is fetched on demand and cached for the session.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useNavigate, useSearchParams } from 'react-router'
import { useFavs, toggleFav } from '../lib/favs'
import { useStudent } from '../lib/student'
import { img } from '../lib/data'
import { usePrefs } from '../lib/prefs'
import { useJourney, useReadingTime, setLast, setHifz, isMemorised, addSeconds } from '../lib/journey'
import { ResumeCard, WirdPill } from '../components/Journey'

const API = 'https://api.alquran.cloud/v1'
const cached = async (key, url) => {
  try { const c = sessionStorage.getItem(key); if (c) return JSON.parse(c) } catch {}
  const r = await fetch(url).then((x) => x.json())
  try { sessionStorage.setItem(key, JSON.stringify(r.data)) } catch {}
  return r.data
}
function useQuranFont() {
  useEffect(() => {
    if (document.getElementById('amiri-quran')) return
    const l = document.createElement('link'); l.id = 'amiri-quran'; l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@700&display=swap'
    document.head.appendChild(l)
  }, [])
}
const QF = { fontFamily: "'Amiri Quran', 'Amiri', serif" }
const NF = { fontFamily: "'Amiri', serif" }
const DIGIT_MID = 0.229 // middle of Amiri's Arabic digits above the baseline, in em
const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
// Arabic plural after a number: 3-10 (also 103-110, 203-210) take "آيات", everything else "آية".
const ayahWord = (n) => (n % 100 >= 3 && n % 100 <= 10 ? 'آيات' : 'آية')
const cleanName = (s) => s.replace(/^سُورَةُ\s*/, '')
// End-of-ayah marker. Drawn as one SVG so the number sits exactly in the middle of the circle:
// the baseline is placed below the centre by the middle height of the digits, and longer numbers get smaller.
function AyahMark({ n, label }) {
  const t = arNum(n), size = [0, 62, 54, 42][t.length]
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} className="mx-[.15em] inline-block size-[1.05em] align-middle text-gold">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="5" />
      <text x="50" y={50 + size * DIGIT_MID} textAnchor="middle" fontSize={size} fontWeight="700" fill="var(--link)" style={NF}>{t}</text>
    </svg>)
}
function useSurahs() {
  const [s, setS] = useState(null); const [err, setErr] = useState(false)
  useEffect(() => { cached('iqra-surahs', `${API}/surah`).then(setS).catch(() => setErr(true)) }, [])
  return [s, err]
}
const Loading = () => <div className="grid min-h-[40vh] place-items-center"><div className="size-10 animate-spin rounded-full border-4 border-[var(--line)] border-t-brand" /></div>
const Failed = ({ L }) => <p className="card mt-8 p-8 text-center muted">{L({ ar: 'مش قادرين نوصل لبيانات المصحف دلوقتي. اتأكد من النت وجرب تاني.', en: "Couldn't load Quran data. Check your connection and try again." })}</p>

/* ---------------- Index: 114 surahs ---------------- */
export function QuranIndex() {
  const { L, isAr } = usePrefs(); useQuranFont()
  const [list, err] = useSurahs()
  const [q, setQ] = useState(''); const [type, setType] = useState('all')
  const shown = useMemo(() => (list || []).filter((s) => (type === 'all' || s.revelationType === type) && (!q || `${s.number} ${s.name} ${s.englishName} ${s.englishNameTranslation}`.toLowerCase().includes(q.toLowerCase().trim()))), [list, q, type])
  return (
    <section className="wrap py-16">
      <span className="text-sm font-bold text-[var(--link)]">{L({ ar: 'المصحف الشريف', en: 'The Holy Quran' })}</span>
      <h1 className="mt-2 text-4xl font-black md:text-5xl">{L({ ar: 'سور القرآن الكريم', en: 'Surahs of the Quran' })}</h1>
      <p className="muted mt-3 max-w-2xl">{L({ ar: '١١٤ سورة بالرسم العثماني والتشكيل الكامل، مع تلاوات لأشهر القراء.', en: '114 surahs in Uthmani script with full diacritics, plus recitations by renowned reciters.' })}</p>
      <div className="mt-8 grid gap-3 md:grid-cols-2"><ResumeCard /><Link to="/journey" className="card flex items-center gap-4 p-4 transition hover:border-brand sm:p-5"><img src={img('3d-target')} alt="" width="56" height="56" className="size-14" /><span className="min-w-0 flex-1"><b className="block text-lg">{L({ ar: 'رحلتي', en: 'My journey' })}</b><span className="muted text-sm">{L({ ar: 'وردك اليومي وخريطة حفظك وشهاداتك', en: 'Your daily wird, memorisation map and certificates' })}</span></span></Link></div>
      <div className="mt-8 flex flex-wrap gap-3">
        <input className="field max-w-sm" placeholder={L({ ar: 'ابحث باسم السورة أو رقمها', en: 'Search by name or number' })} aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex rounded-2xl bg-[var(--subtle)] p-1">{[['all', { ar: 'الكل', en: 'All' }], ['Meccan', { ar: 'مكية', en: 'Meccan' }], ['Medinan', { ar: 'مدنية', en: 'Medinan' }]].map(([k, l]) => <button key={k} type="button" onClick={() => setType(k)} aria-pressed={type === k} className={`rounded-xl px-4 py-2 text-sm font-bold ${type === k ? 'bg-[var(--surface)] shadow' : 'muted'}`}>{L(l)}</button>)}</div>
      </div>
      {err ? <Failed L={L} /> : !list ? <Loading /> :
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{shown.map((s) => (
          <li key={s.number}><Link to={`/quran/${s.number}`} className="group card flex items-center gap-3 p-4 sm:gap-4 transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-white hover:shadow-lg focus-visible:bg-brand focus-visible:text-white">
            <span className="relative grid size-12 shrink-0 place-items-center font-black text-[var(--link)] group-hover:text-white"><svg viewBox="0 0 48 48" className="absolute inset-0 size-full" aria-hidden="true"><path d="M24 2l6.4 6.6 9.2.1.1 9.2L46 24l-6.3 6.1-.1 9.5-9.2.1L24 46l-6.4-6.3-9.2-.1-.1-9.5L2 24l6.3-6.1.1-9.2 9.2-.1z" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg><span className="relative text-sm">{isAr ? arNum(s.number) : s.number}</span></span>
            <span className="min-w-0 flex-1"><b className="block text-sm leading-tight">{s.englishName}</b><span className="muted mt-0.5 block text-xs leading-tight group-hover:text-white/80">{s.englishNameTranslation}</span></span>
            <span className="shrink-0 text-end"><b className="block text-xl leading-[1.9]" style={NF}>{cleanName(s.name)}</b><span className="muted text-[11px] group-hover:text-white/80">{s.revelationType === 'Meccan' ? L({ ar: 'مكية', en: 'Meccan' }) : L({ ar: 'مدنية', en: 'Medinan' })} · {s.numberOfAyahs} {L({ ar: ayahWord(s.numberOfAyahs), en: 'ayahs' })}</span></span>
          </Link></li>))}</ol>}
      {list && !shown.length && <p className="muted card mt-8 p-8 text-center">{L({ ar: 'مفيش سورة بالاسم ده', en: 'No surah matches' })}</p>}
    </section>)
}

/* ---------------- One surah: full text ---------------- */
const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِیمِ'
// The API glues the basmala to the first ayah. Compare the first four words without diacritics
// (its spelling varies between surahs) and drop them, because the basmala is already shown on its own line.
const bare = (s) => s.normalize('NFD').replace(/[\p{M}\u0640]/gu, '').replace(/ٱ/g, 'ا').replace(/ی/g, 'ي')
const stripBasmala = (text) => { const w = text.trim().split(/\s+/); return w.length > 4 && bare(w.slice(0, 4).join(' ')) === 'بسم الله الرحمن الرحيم' ? w.slice(4).join(' ') : text }
export function Surah() {
  const { L, isAr } = usePrefs(); useQuranFont()
  const n = Math.min(114, Math.max(1, +useParams().n || 1))
  const [d, setD] = useState(null); const [err, setErr] = useState(false); const [size, setSize] = useState(30)
  const [sp] = useSearchParams(); const target = +sp.get('a') || 0
  const j = useJourney(); useReadingTime()
  // open at the saved ayah, then remember the first ayah on screen while the reader scrolls
  useEffect(() => {
    if (!d || d.number !== n) return
    let id, base = null // base: where the page settled; only a real scroll away from it moves the bookmark
    const here = () => location.hash.split('?')[0] === `#/quran/${n}` // leaving the page scrolls to the top: ignore that
    const mark = (a) => setLast(n, a, cleanName(d.name), d.englishName)
    const save = () => { if (!here()) return; const el = [...document.querySelectorAll('[data-ayah]')].find((x) => x.getBoundingClientRect().bottom > 130) || document.querySelector(`#ayah-${d.ayahs.length}`); if (el) mark(+el.dataset.ayah) }
    const jump = setTimeout(() => { if (target > 1) { const el = document.getElementById(`ayah-${target}`); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' }) } }, 350)
    const settle = setTimeout(() => { base = scrollY }, 700)
    const first = setTimeout(() => { if (here() && Math.abs(scrollY - base) < 150) mark(target > 1 ? target : 1) }, 6000)
    const f = () => { if (base === null || Math.abs(scrollY - base) < 150) return; clearTimeout(id); id = setTimeout(save, 900) }
    window.addEventListener('scroll', f, { passive: true })
    return () => { window.removeEventListener('scroll', f); [id, jump, settle, first].forEach(clearTimeout) }
  }, [d, n, target])
  useEffect(() => { setD(null); setErr(false); cached(`iqra-surah-${n}`, `${API}/surah/${n}/quran-uthmani`).then(setD).catch(() => setErr(true)); scrollTo({ top: 0 }) }, [n])
  if (err) return <section className="wrap py-16"><Failed L={L} /></section>
  if (!d) return <section className="wrap py-16"><Loading /></section>
  const ayahs = d.ayahs.map((a, i) => (i === 0 && n !== 1 && n !== 9 ? { ...a, text: stripBasmala(a.text) } : a))
  const meccan = d.revelationType === 'Meccan'
  return (
    <section className="wrap max-w-4xl py-12">
      <nav className="muted mb-6 text-sm" aria-label="Breadcrumb"><Link to="/quran" className="hover:underline">{L({ ar: 'المصحف', en: 'Quran' })}</Link> / {cleanName(d.name)}</nav>
      <header className="relative overflow-hidden rounded-3xl bg-deep p-8 text-center text-white md:p-12">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #E8C468 0 2px, transparent 3px), radial-gradient(circle at 80% 60%, #E8C468 0 2px, transparent 3px)', backgroundSize: '40px 40px' }} aria-hidden="true" />
        <p className="relative text-sm font-bold text-gold">{L({ ar: `السورة رقم ${arNum(n)}`, en: `Surah ${n}` })}</p>
        <h1 className="relative mt-1 text-4xl leading-[1.9] sm:text-5xl sm:leading-[1.9] md:text-6xl md:leading-[1.8]" style={NF}>{d.name}</h1>
        <p className="relative mt-2 text-white/80">{d.englishName} · {d.englishNameTranslation}</p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3 text-sm">{[[meccan ? { ar: 'مكية', en: 'Meccan' } : { ar: 'مدنية', en: 'Medinan' }, meccan ? '🕋' : '🕌'], [{ ar: `${d.numberOfAyahs} ${ayahWord(d.numberOfAyahs)}`, en: `${d.numberOfAyahs} ayahs` }, '📖'], [{ ar: `الجزء ${d.ayahs[0].juz}`, en: `Juz ${d.ayahs[0].juz}` }, '📚'], [{ ar: `الصفحة ${d.ayahs[0].page}`, en: `Page ${d.ayahs[0].page}` }, '📄']].map(([l, ic], i) => <span key={i} className="rounded-full bg-white/10 px-4 py-1.5 font-bold">{ic} {L(l)}</span>)}</div>
        <Link to={`/quran/${n}/listen`} className="btn btn-cta relative mt-8">▶ {L({ ar: 'استمع للسورة بصوت القراء', en: 'Listen to this surah' })}</Link>
      </header>
      <div className="card mt-6 p-5 text-sm leading-relaxed"><b>{L({ ar: 'عن السورة', en: 'About this surah' })}</b><p className="muted mt-1">{L(meccan
        ? { ar: `سورة ${cleanName(d.name)} سورة مكية، نزلت في مكة قبل الهجرة، وعدد آياتها ${d.numberOfAyahs} ${ayahWord(d.numberOfAyahs)}. السور المكية بتركز غالبًا على العقيدة والتوحيد واليوم الآخر وقصص الأنبياء.`, en: `${d.englishName} is a Meccan surah, revealed in Makkah before the Hijrah, with ${d.numberOfAyahs} ayahs. Meccan surahs mostly focus on faith, the oneness of Allah, the Hereafter and the stories of the prophets.` }
        : { ar: `سورة ${cleanName(d.name)} سورة مدنية، نزلت في المدينة بعد الهجرة، وعدد آياتها ${d.numberOfAyahs} ${ayahWord(d.numberOfAyahs)}. السور المدنية بتهتم غالبًا بالأحكام والتشريع وتنظيم حياة المجتمع المسلم.`, en: `${d.englishName} is a Medinan surah, revealed in Madinah after the Hijrah, with ${d.numberOfAyahs} ayahs. Medinan surahs mostly deal with rulings, legislation and organising Muslim society.` })}</p></div>
      <div className="mt-6 flex items-center justify-end gap-2 text-sm"><span className="muted">{L({ ar: 'حجم الخط', en: 'Text size' })}</span><button type="button" className="btn btn-ghost !px-3 !py-1" onClick={() => setSize((s) => Math.max(20, s - 4))} aria-label="Smaller">A−</button><button type="button" className="btn btn-ghost !px-3 !py-1" onClick={() => setSize((s) => Math.min(64, s + 4))} aria-label="Larger">A+</button></div>
      <article lang="ar" dir="rtl" className="card mt-3 p-6 md:p-10">
        {n !== 1 && n !== 9 && <p className="mb-6 text-center text-3xl text-[var(--link)]" style={QF}>{BASMALA}</p>}
        <p className="text-justify" style={{ ...QF, fontSize: size, lineHeight: 2.3 }}>{ayahs.map((a) => <span key={a.number} id={`ayah-${a.numberInSurah}`} data-ayah={a.numberInSurah} className={target > 1 && a.numberInSurah === target ? 'rounded-lg bg-brand-100/60 dark:bg-brand-700/60' : undefined}>{a.text} <AyahMark n={a.numberInSurah} label={`آية ${a.numberInSurah}`} /> </span>)}</p>
      </article>
      <div className="card mt-6 grid gap-6 p-6 md:grid-cols-2 md:p-8">
        <div className="space-y-3"><h2 className="text-xl font-black">{isMemorised(j, n) ? L({ ar: 'حفظت السورة دي، ما شاء الله', en: 'You memorised this surah' }) : L({ ar: 'حفظت السورة دي؟', en: 'Did you memorise this surah?' })}</h2>
          {isMemorised(j, n) ? <div className="flex flex-wrap gap-3"><Link to={`/journey?cert=${n}`} className="btn btn-primary">{L({ ar: 'اعمل شهادتك', en: 'Make your certificate' })}</Link><button type="button" className="btn btn-ghost" onClick={() => setHifz(n, false)}>{L({ ar: 'شيل العلامة', en: 'Unmark' })}</button></div>
            : <><p className="muted text-sm">{L({ ar: 'علّم عليها في خريطة حفظك وخد شهادة تشاركها.', en: 'Mark it on your map and get a certificate to share.' })}</p><button type="button" className="btn btn-primary" onClick={() => setHifz(n, true)}>{L({ ar: 'أيوه، حفظتها', en: 'Yes, I memorised it' })}</button></>}</div>
        <div className="space-y-3 border-t border-[var(--line)] pt-6 md:border-s md:border-t-0 md:ps-8 md:pt-0"><h2 className="text-xl font-black">{L({ ar: 'عايز معلم يسمّعهالك؟', en: 'Want a teacher to hear you recite it?' })}</h2><p className="muted text-sm">{L({ ar: 'أول حصة 20 دقيقة مجانًا، من غير دفع.', en: 'Your first 20-minute session is free, no payment.' })}</p><Link to="/trial?path=hifz" className="btn btn-cta">{L({ ar: 'احجز حصة مجانية', en: 'Book a free session' })}</Link></div>
      </div>
      <WirdPill />
      <div className="mt-8 flex justify-between gap-3">{n > 1 ? <Link to={`/quran/${n - 1}`} className="btn btn-ghost">{isAr ? '→' : '←'} {L({ ar: 'السورة السابقة', en: 'Previous surah' })}</Link> : <span />}{n < 114 && <Link to={`/quran/${n + 1}`} className="btn btn-ghost">{L({ ar: 'السورة التالية', en: 'Next surah' })} {isAr ? '←' : '→'}</Link>}</div>
    </section>)
}

/* ---------------- Listen: reciter + YouTube-style player ---------------- */
// Audio sources verified from mp3quran.net API (Hafs 'an 'Asim, murattal). `only` = surahs available.
export const RECITERS = [
  { id: 'afasy', ar: 'مشاري راشد العفاسي', en: 'Mishary Alafasy', country: '🇰🇼', cAr: 'الكويت', cEn: 'Kuwait', server: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/', hue: 160 },
  { id: 'yasser', ar: 'ياسر الدوسري', en: 'Yasser Al-Dosari', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/', hue: 200 },
  { id: 'maher', ar: 'ماهر المعيقلي', en: 'Maher Al-Muaiqly', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/', hue: 30 },
  { id: 'sudais', ar: 'عبدالرحمن السديس', en: 'Abdulrahman Al-Sudais', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/', hue: 260 },
  { id: 'shuraim', ar: 'سعود الشريم', en: 'Saud Al-Shuraim', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/', hue: 340 },
  { id: 'ghamdi', ar: 'سعد الغامدي', en: 'Saad Al-Ghamdi', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/', hue: 100 },
  { id: 'qatami', ar: 'ناصر القطامي', en: 'Nasser Al-Qatami', country: '🇸🇦', cAr: 'السعودية', cEn: 'Saudi Arabia', server: 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/', hue: 190 },
  { id: 'basit', ar: 'عبدالباسط عبدالصمد', en: 'Abdulbasit Abdulsamad', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/', hue: 45 },
  { id: 'minshawi', ar: 'محمد صديق المنشاوي', en: 'Mohamed Siddiq Al-Minshawi', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/', hue: 15 },
  { id: 'husary', ar: 'محمود خليل الحصري', en: 'Mahmoud Khalil Al-Hussary', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/', hue: 120 },
  { id: 'banna', ar: 'محمود علي البنا', en: 'Mahmoud Ali Al-Banna', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r1/', hue: 280 },
  { id: 'tablawi', ar: 'محمد الطبلاوي', en: 'Mohamed Al-Tablawi', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/', hue: 220 },
  { id: 'rifaat', ar: 'محمد رفعت', en: 'Mohamed Refaat', country: '🇪🇬', cAr: 'مصر', cEn: 'Egypt', server: 'https://cdn.mp3quran.net/audio/muhammad-refaat/r1/', hue: 0, only: [1, 10, 11, 12, 17, 18, 19, 20, 48, 54, 55, 56, 69, 72, 73, 75, 76, 77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 96, 98, 100] },
]
const fmt = (t) => !isFinite(t) ? '0:00' : `${Math.floor(t / 3600) ? Math.floor(t / 3600) + ':' : ''}${String(Math.floor(t / 60) % 60).padStart(Math.floor(t / 3600) ? 2 : 1, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// Reciter card (inspired by the "Ansit" TV design): arched mihrab frame, teal arabesque, gold ring.
// No third-party photos are bundled. To show real photos you have the rights to, add
// public/img/reciters/<id>.webp — the circle shows the photo automatically when the file exists.
function Portrait({ r, L, surah, fav, onFav }) {
  const [photo, setPhoto] = useState(true)
  useEffect(() => setPhoto(true), [r.id])
  const initials = r.ar.split(' ').filter((w) => !['محمد', 'عبد'].includes(w)).slice(-1)[0]
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-[#0B1512] p-5 text-white shadow-xl">
      <div className="absolute -top-10 -end-10 size-48 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto aspect-[3/4] max-w-[300px] overflow-hidden rounded-t-full border-2 border-gold/70 p-[6px] shadow-[0_0_40px_-10px_#E8C468]">
        <div className="relative size-full overflow-hidden rounded-t-full" style={{ background: `radial-gradient(ellipse at 50% 30%, hsl(${(r.hue + 150) % 360} 35% 34%), #0D3B36 55%, #071A17)` }}>
          <svg className="absolute inset-0 size-full opacity-25" aria-hidden="true"><defs><pattern id={'ar' + r.id} width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 0c8 10 8 20 0 30-8-10-8-20 0-30zM30 30c8 10 8 20 0 30-8-10-8-20 0-30zM0 30c10-8 20-8 30 0-10 8-20 8-30 0zM30 30c10-8 20-8 30 0-10 8-20 8-30 0z" fill="none" stroke="#7FD1C0" strokeWidth=".8" /></pattern></defs><rect width="100%" height="100%" fill={`url(#ar${r.id})`} /></svg>
          <div className="absolute inset-x-0 top-[16%] grid place-items-center">
            <div className="grid size-32 place-items-center overflow-hidden min-[360px]:size-40 rounded-full border-4 border-gold bg-[#0D3B36] shadow-[0_0_0_6px_rgba(232,196,104,.15)]" style={{ backgroundImage: 'radial-gradient(circle, #1F6F63 0%, #0D3B36 70%)' }}>
              {photo ? <img src={`./img/reciters/${r.id}.webp`} alt={L({ ar: r.ar, en: r.en })} className="size-full object-cover" onError={() => setPhoto(false)} /> : <span className="text-5xl text-gold" style={NF}>{initials}</span>}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-center">
            <span className="text-xs font-bold text-gold">{L({ ar: 'القارئ', en: 'Reciter' })}</span>
            <h2 className="mt-1 text-2xl leading-[1.8]" style={NF}>{r.ar}</h2>
            <p className="text-xs text-white/70">{r.en}</p>
          </div>
        </div>
      </div>
      <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="rounded-full bg-white/10 px-3 py-1.5 font-bold">{L({ ar: r.cAr, en: r.cEn })}</span>
        <span className="rounded-full bg-white/10 px-3 py-1.5 font-bold">{L({ ar: 'حفص عن عاصم · مرتل', en: "Hafs · Murattal" })}</span>
        <button type="button" onClick={onFav} aria-pressed={fav} className={`rounded-full px-3 py-1.5 font-bold transition ${fav ? 'bg-gold text-[#0B1512]' : 'bg-white/10 hover:bg-white/20'}`}>{fav ? '❤️' : '🤍'} {fav ? L({ ar: 'في المفضلة', en: 'Saved' }) : L({ ar: 'أضف للمفضلة', en: 'Save' })}</button>
      </div>
      {surah && <p className="relative mt-3 text-center text-2xl text-gold" style={NF}>سورة {surah}</p>}
    </div>)
}

// Side rail (like the reference TV app): quick actions around the player
function Rail({ items }) {
  return <nav aria-label="Quick actions" className="grid grid-cols-5 place-items-center gap-1 rounded-3xl bg-[#0B1512] p-2 text-white/80 shadow-xl sm:flex sm:justify-center lg:sticky lg:top-28 lg:flex-col">
    <img src="./img/3d-mushaf.webp" alt="" width="40" height="40" className="mx-auto hidden size-10 lg:mb-2 lg:block" />
    {items.map(({ k, label, icon, to, onClick, active, href }) => {
      const cls = `group relative grid size-11 shrink-0 place-items-center rounded-2xl transition hover:bg-white/10 hover:text-gold ${active ? 'bg-gold/15 text-gold' : ''}`
      const tip = <span className="pointer-events-none absolute start-full top-1/2 z-20 ms-2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-black px-2.5 py-1 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100 lg:block">{label}</span>
      return href ? <a key={k} href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={label}>{icon}{tip}</a>
        : to ? <Link key={k} to={to} className={cls} aria-label={label}>{icon}{tip}</Link>
        : <button key={k} type="button" onClick={onClick} className={cls} aria-label={label} aria-pressed={active}>{icon}{tip}</button>
    })}
  </nav>
}
const I = (d, fill) => <svg width="20" height="20" viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
const ICONS = {
  home: I(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>), search: I(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>),
  book: I(<><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M8 7h7" /></>), mic: I(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></>),
  heart: (f) => I(<path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.3 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3C20.7 5 23 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" />, f),
  list: I(<><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="3.5" cy="6" r="1" /><circle cx="3.5" cy="12" r="1" /><circle cx="3.5" cy="18" r="1" /></>),
  down: I(<><path d="M12 3v12M6 11l6 6 6-6" /><path d="M4 21h16" /></>), gear: I(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></>),
  user: I(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>),
}

function Player({ src, title, sub, onEnded, L, disabled }) {
  const a = useRef(null), box = useRef(null)
  const [st, setSt] = useState({ playing: false, t: 0, d: 0, buf: 0, wait: false, vol: 1, muted: false, rate: 1, err: false, started: false, hover: true })
  const up = (p) => setSt((s) => ({ ...s, ...p }))
  useEffect(() => { if (!st.playing || st.wait) return; const id = setInterval(() => addSeconds(5), 5000); return () => clearInterval(id) }, [st.playing, st.wait])
  useEffect(() => { up({ playing: false, t: 0, d: 0, buf: 0, err: false, started: false }) }, [src])
  useEffect(() => { let id; const f = () => { up({ hover: true }); clearTimeout(id); id = setTimeout(() => up({ hover: false }), 2500) }; const el = box.current; el?.addEventListener('mousemove', f); return () => { el?.removeEventListener('mousemove', f); clearTimeout(id) } }, [])
  const toggle = () => { const el = a.current; if (!el || disabled) return; if (el.paused) { up({ started: true }); el.play().catch(() => up({ err: true })) } else el.pause() }
  const seek = (x) => { const el = a.current; if (el && isFinite(el.duration)) el.currentTime = Math.min(el.duration, Math.max(0, x)) }
  const key = (e) => { if (e.target.tagName === 'INPUT' && e.target.type === 'range' && e.key.startsWith('Arrow')) return; if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle() } if (e.key === 'ArrowRight') seek(a.current.currentTime + 10); if (e.key === 'ArrowLeft') seek(a.current.currentTime - 10); if (e.key === 'm') { a.current.muted = !a.current.muted } if (e.key === 'f') full() }
  const full = () => document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.()
  const pct = st.d ? (st.t / st.d) * 100 : 0, bpct = st.d ? (st.buf / st.d) * 100 : 0
  const show = !st.playing || st.hover
  return (
    <div ref={box} tabIndex={0} onKeyDown={key} dir="ltr" className="group relative aspect-video w-full overflow-hidden rounded-2xl bg-black text-white shadow-2xl outline-none focus-visible:ring-4 focus-visible:ring-brand" aria-label={L({ ar: 'مشغل التلاوة', en: 'Recitation player' })}>
      <audio ref={a} src={src} preload="metadata" onPlay={() => up({ playing: true })} onPause={() => up({ playing: false })} onTimeUpdate={(e) => up({ t: e.target.currentTime })} onDurationChange={(e) => up({ d: e.target.duration })} onProgress={(e) => { const b = e.target.buffered; if (b.length) up({ buf: b.end(b.length - 1) }) }} onWaiting={() => up({ wait: true })} onPlaying={() => up({ wait: false })} onCanPlay={() => up({ wait: false })} onError={() => up({ err: true, wait: false })} onEnded={() => { up({ playing: false }); onEnded?.() }} onVolumeChange={(e) => up({ vol: e.target.volume, muted: e.target.muted })} />
      {/* cover art */}
      <button type="button" onClick={toggle} className="absolute inset-0 cursor-pointer" aria-label={st.playing ? 'Pause' : 'Play'}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#0E5E43_0%,#04261B_60%,#010D09_100%)]" />
        <svg className="absolute inset-0 size-full opacity-[.07]" aria-hidden="true"><defs><pattern id="pp" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M35 5l9 21 21 9-21 9-9 21-9-21-21-9 21-9z" fill="none" stroke="#E8C468" /></pattern></defs><rect width="100%" height="100%" fill="url(#pp)" /></svg>
        <img src="./img/3d-mushaf.webp" alt="" className={`absolute left-1/2 top-[14%] w-[22%] -translate-x-1/2 drop-shadow-2xl transition duration-700 ${st.playing ? 'scale-105' : ''}`} />
        <div className="absolute inset-x-0 bottom-[16%] text-center" dir="rtl"><p className="text-[clamp(1.6rem,4.4vw,2.8rem)] leading-[1.9] text-gold" style={NF}>{title}</p><p className="text-[clamp(.8rem,1.8vw,1.1rem)] text-white/80">{sub}</p></div>
        {st.playing && <div className="absolute bottom-[8%] left-1/2 flex h-6 -translate-x-1/2 items-end gap-1" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="w-1 rounded bg-gold/80" style={{ height: '100%', animation: `eq 1s ${i * 0.12}s ease-in-out infinite alternate` }} />)}</div>}
      </button>
      {/* big center play (YouTube style) */}
      {(!st.playing || st.wait) && !st.err && <div className="pointer-events-none absolute inset-0 grid place-items-center">{st.wait && st.started ? <div className="size-14 animate-spin rounded-full border-4 border-white/30 border-t-white" /> : <span className="grid h-14 w-20 place-items-center rounded-2xl bg-red-600 shadow-xl transition group-hover:scale-110 md:h-16 md:w-24"><svg width="28" height="28" viewBox="0 0 24 24" fill="white" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>}</div>}
      {(st.err || disabled) && <div className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center" dir="rtl"><p className="font-bold">{disabled ? L({ ar: 'التلاوة دي مش متاحة للقارئ ده. اختار قارئ تاني.', en: "This surah isn't available for this reciter. Pick another." }) : L({ ar: 'مش قادرين نشغل الملف دلوقتي. جرب تاني أو اختار قارئ تاني.', en: "Couldn't play the audio. Try again or pick another reciter." })}</p></div>}
      {/* controls */}
      <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-2 pt-10 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}>
        <div className="relative h-1.5 cursor-pointer rounded bg-white/25 transition-all hover:h-2.5" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * st.d) }}>
          <div className="absolute inset-y-0 left-0 rounded bg-white/40" style={{ width: bpct + '%' }} /><div className="absolute inset-y-0 left-0 rounded bg-red-600" style={{ width: pct + '%' }} /><div className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600 shadow" style={{ left: pct + '%' }} />
          <input type="range" min="0" max={st.d || 0} step="1" value={st.t} onChange={(e) => seek(+e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label={L({ ar: 'تقديم وتأخير', en: 'Seek' })} />
        </div>
        <div className="mt-2 flex items-center gap-1 text-sm">
          <button type="button" onClick={toggle} className="grid size-10 place-items-center rounded-full hover:bg-white/15" aria-label={st.playing ? 'Pause' : 'Play'}>{st.playing ? <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg> : <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>}</button>
          <button type="button" onClick={() => seek(st.t - 10)} className="grid size-10 place-items-center rounded-full text-xs font-bold hover:bg-white/15" aria-label="-10s">↺10</button>
          <button type="button" onClick={() => seek(st.t + 10)} className="grid size-10 place-items-center rounded-full text-xs font-bold hover:bg-white/15" aria-label="+10s">10↻</button>
          <div className="group/v flex items-center"><button type="button" onClick={() => { a.current.muted = !a.current.muted }} className="grid size-10 place-items-center rounded-full hover:bg-white/15" aria-label="Mute">{st.muted || st.vol === 0 ? '🔇' : '🔊'}</button><input type="range" min="0" max="1" step="0.05" value={st.muted ? 0 : st.vol} onChange={(e) => { a.current.volume = +e.target.value; a.current.muted = false }} className="w-0 accent-white transition-all group-hover/v:w-20 focus:w-20" aria-label={L({ ar: 'الصوت', en: 'Volume' })} /></div>
          <span className="ms-2 tabular-nums text-white/90">{fmt(st.t)} / {fmt(st.d)}</span>
          <span className="flex-1" />
          <select value={st.rate} onChange={(e) => { a.current.playbackRate = +e.target.value; up({ rate: +e.target.value }) }} className="rounded-lg bg-white/10 px-2 py-1.5 text-xs font-bold" aria-label={L({ ar: 'السرعة', en: 'Speed' })}>{[0.75, 1, 1.25, 1.5].map((r) => <option key={r} value={r} className="text-black">{r}x</option>)}</select>
          <button type="button" onClick={full} className="grid size-10 place-items-center rounded-full hover:bg-white/15" aria-label={L({ ar: 'ملء الشاشة', en: 'Fullscreen' })}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
        </div>
      </div>
    </div>)
}

export function Listen() {
  const { L, isAr } = usePrefs(); useQuranFont()
  const nav = useNavigate()
  const n = Math.min(114, Math.max(1, +useParams().n || 1))
  const [list] = useSurahs()
  const [sp] = useSearchParams()
  const [rid, setRid] = useState(() => { try { return sp.get('r') || localStorage.getItem('iqra-reciter') || 'afasy' } catch { return 'afasy' } })
  const favs = useFavs(); const me = useStudent()
  const [open, setOpen] = useState(false); const [auto, setAuto] = useState(false)
  const r = RECITERS.find((x) => x.id === rid) || RECITERS[0]
  const pick = (id) => { setRid(id); setOpen(false); try { localStorage.setItem('iqra-reciter', id) } catch {} }
  const s = list?.[n - 1]
  const name = s ? cleanName(s.name) : ''
  const unavailable = r.only && !r.only.includes(n)
  const src = `${r.server}${String(n).padStart(3, '0')}.mp3`
  const fav = favs.some((f) => f.surah === n && f.reciter === r.id)
  const onFav = () => toggleFav(n, r.id)
  const rail = [
    { k: 'home', label: L({ ar: 'الرئيسية', en: 'Home' }), icon: ICONS.home, to: '/' },
    { k: 'search', label: L({ ar: 'كل السور', en: 'All surahs' }), icon: ICONS.search, to: '/quran' },
    { k: 'book', label: L({ ar: 'اقرأ السورة', en: 'Read surah' }), icon: ICONS.book, to: `/quran/${n}` },
    { k: 'mic', label: L({ ar: 'اختار القارئ', en: 'Choose reciter' }), icon: ICONS.mic, onClick: () => { setOpen(true); scrollTo({ top: 0, behavior: 'smooth' }) }, active: open },
    { k: 'heart', label: fav ? L({ ar: 'شيلها من المفضلة', en: 'Remove favourite' }) : L({ ar: 'أضف للمفضلة', en: 'Add to favourites' }), icon: ICONS.heart(fav), onClick: onFav, active: fav },
    { k: 'list', label: L({ ar: 'المفضلة', en: 'Favourites' }), icon: ICONS.list, to: '/favorites' },
    { k: 'down', label: L({ ar: 'تحميل التلاوة', en: 'Download' }), icon: ICONS.down, href: src },
    { k: 'gear', label: L({ ar: 'الإعدادات', en: 'Settings' }), icon: ICONS.gear, to: me ? '/account?tab=settings' : '/account?mode=in' },
    { k: 'user', label: me ? L({ ar: 'حسابي', en: 'My account' }) : L({ ar: 'تسجيل دخول', en: 'Sign in' }), icon: me ? <img src={img(me.avatar)} alt="" className="size-7 rounded-full bg-mint" /> : ICONS.user, to: me ? '/account' : '/account?mode=in' },
  ]
  return (
    <section className="wrap py-12">
      <WirdPill />
      <nav className="muted mb-6 text-sm" aria-label="Breadcrumb"><Link to="/quran" className="hover:underline">{L({ ar: 'المصحف', en: 'Quran' })}</Link> / <Link to={`/quran/${n}`} className="hover:underline">{name || n}</Link> / {L({ ar: 'استماع', en: 'Listen' })}</nav>
      <div className="grid items-start gap-6 lg:grid-cols-[60px_340px_1fr]">
        <Rail items={rail} />
        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="relative">
            <button type="button" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} className="field flex items-center gap-3 text-start font-bold"><span>{r.country}</span><span className="flex-1">{L({ ar: r.ar, en: r.en })}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg></button>
            {open && <ul role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-2xl">
              {[['🇸🇦', { ar: 'قراء من السعودية والخليج', en: 'Saudi Arabia & Gulf' }, (x) => x.country !== '🇪🇬'], ['🇪🇬', { ar: 'قراء من مصر', en: 'Egypt' }, (x) => x.country === '🇪🇬']].map(([f, l, fn]) => <li key={f}><p className="muted px-3 pb-1 pt-3 text-xs font-bold">{f} {L(l)}</p><ul>{RECITERS.filter(fn).map((x) => <li key={x.id} role="option" aria-selected={x.id === rid}><button type="button" onClick={() => pick(x.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition hover:bg-brand hover:text-white ${x.id === rid ? 'bg-brand-100 font-bold text-brand dark:bg-[#0A2A1E]' : ''}`}><img src={`./img/reciters/${x.id}.webp`} alt="" width="36" height="36" loading="lazy" className="size-9 rounded-full border-2 border-gold object-cover" /><span className="flex-1">{L({ ar: x.ar, en: x.en })}</span>{x.only && !x.only.includes(n) && <span className="text-[10px] opacity-70">{L({ ar: 'غير متاح', en: 'n/a' })}</span>}</button></li>)}</ul></li>)}
            </ul>}
          </div>
          <Portrait r={r} L={L} surah={name} fav={fav} onFav={onFav} />
        </aside>
        <div>
          <Player src={src} title={name ? `سورة ${name}` : ''} sub={`${r.ar} · ${r.en}`} disabled={unavailable} L={L} onEnded={() => auto && n < 114 && nav(`/quran/${n + 1}/listen`)} />
          <div className="mt-5 flex flex-wrap items-start gap-4">
            <div className="flex-1"><h1 className="text-2xl font-black md:text-3xl">{L({ ar: `سورة ${name} · ${r.ar}`, en: `${s?.englishName || ''} · ${r.en}` })}</h1><p className="muted mt-1 text-sm">{s && `${s.revelationType === 'Meccan' ? L({ ar: 'مكية', en: 'Meccan' }) : L({ ar: 'مدنية', en: 'Medinan' })} · ${s.numberOfAyahs} ${L({ ar: ayahWord(s.numberOfAyahs), en: 'ayahs' })} · `}{L({ ar: 'تلاوة كاملة بدون إعلانات', en: 'Full recitation, no ads' })}</p></div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="size-4 accent-[var(--link)]" />{L({ ar: 'تشغيل السورة التالية تلقائي', en: 'Autoplay next surah' })}</label>
          </div>
          <div className="mt-5 flex flex-wrap gap-3"><Link to={`/quran/${n}`} className="btn btn-ghost">📖 {L({ ar: 'اقرأ نص السورة', en: 'Read the surah' })}</Link>{n > 1 && <Link to={`/quran/${n - 1}/listen`} className="btn btn-ghost">{isAr ? '→' : '←'} {L({ ar: 'السابقة', en: 'Previous' })}</Link>}{n < 114 && <Link to={`/quran/${n + 1}/listen`} className="btn btn-ghost">{L({ ar: 'التالية', en: 'Next' })} {isAr ? '←' : '→'}</Link>}</div>
          {list && <div className="card mt-8 p-5"><label htmlFor="jump" className="text-sm font-bold">{L({ ar: 'اختار سورة تانية', en: 'Jump to another surah' })}</label><select id="jump" className="field mt-2" value={n} onChange={(e) => nav(`/quran/${e.target.value}/listen`)}>{list.map((x) => <option key={x.number} value={x.number}>{x.number}. {cleanName(x.name)} · {x.englishName}</option>)}</select></div>}
          <p className="muted mt-6 text-xs">{L({ ar: 'التلاوات من mp3quran.net ونص المصحف من alquran.cloud. اختصارات: المسافة تشغيل/إيقاف، الأسهم ±10 ثواني، F ملء الشاشة.', en: 'Audio from mp3quran.net, text from alquran.cloud. Shortcuts: Space play/pause, arrows ±10s, F fullscreen.' })}</p>
        </div>
      </div>
    </section>)
}

/* ---------------- Favourites ---------------- */
export function Favorites() {
  const { L, isAr } = usePrefs(); useQuranFont()
  const favs = useFavs(); const [list] = useSurahs(); const me = useStudent()
  return (
    <section className="wrap py-16">
      <span className="text-sm font-bold text-[var(--link)]">❤️ {L({ ar: 'المفضلة', en: 'Favourites' })}</span>
      <h1 className="mt-2 text-4xl font-black">{L({ ar: 'الأقرب إلى قلبي', en: 'Closest to my heart' })}</h1>
      <p className="muted mt-2">{me ? L({ ar: 'تلاواتك المفضلة محفوظة في حسابك وتظهر على أي جهاز.', en: 'Your favourites are saved to your account on every device.' }) : <>{L({ ar: 'المفضلة محفوظة على الجهاز ده بس. ', en: 'Saved on this device only. ' })}<Link to="/account?mode=in" className="font-bold underline">{L({ ar: 'سجّل دخول', en: 'Sign in' })}</Link>{L({ ar: ' عشان تحفظها في حسابك.', en: ' to keep them in your account.' })}</>}</p>
      {!favs.length ? <div className="card mt-10 p-12 text-center"><p className="text-5xl">🤍</p><p className="muted mt-4">{L({ ar: 'لسه ما ضفتش تلاوات. دوس على القلب في صفحة الاستماع.', en: 'No favourites yet. Tap the heart on any listening page.' })}</p><Link to="/quran" className="btn btn-cta mt-6">{L({ ar: 'تصفح السور', en: 'Browse surahs' })}</Link></div> :
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{favs.map((f) => { const r = RECITERS.find((x) => x.id === f.reciter) || RECITERS[0]; const s = list?.[f.surah - 1]; return (
          <li key={f.surah + f.reciter} className="group overflow-hidden rounded-3xl bg-[#0B1512] text-white shadow-lg transition hover:-translate-y-1">
            <div className="relative p-6" style={{ background: `radial-gradient(ellipse at 80% 0%, hsl(${(r.hue + 150) % 360} 35% 28%), transparent 60%)` }}>
              <div className="flex items-start gap-4"><img src={`./img/reciters/${r.id}.webp`} alt={L({ ar: r.ar, en: r.en })} width="56" height="56" loading="lazy" className="size-14 shrink-0 rounded-full border-2 border-gold object-cover" />
                <div className="min-w-0 flex-1"><p className="text-3xl leading-[1.8] text-gold" style={NF}>{s ? `سورة ${cleanName(s.name)}` : `#${f.surah}`}</p><p className="mt-1 text-sm font-bold">{L({ ar: r.ar, en: r.en })}</p></div>
                <button type="button" onClick={() => toggleFav(f.surah, f.reciter)} className="text-xl" aria-label={L({ ar: 'شيل من المفضلة', en: 'Remove' })} title={L({ ar: 'شيل من المفضلة', en: 'Remove' })}>❤️</button></div>
              <p className="mt-4 text-xs text-white/60">{s && `${s.englishName} · ${s.numberOfAyahs} ${L({ ar: ayahWord(s.numberOfAyahs), en: 'ayahs' })} · `}{L({ ar: 'اتحفظت ', en: 'Saved ' })}{new Date(f.created_at).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <div className="mt-5 flex gap-2"><Link to={`/quran/${f.surah}/listen?r=${f.reciter}`} className="btn btn-cta flex-1">▶ {L({ ar: 'استمع', en: 'Listen' })}</Link><Link to={`/quran/${f.surah}`} className="btn border border-white/20 text-white hover:bg-white/10">📖</Link></div>
            </div>
          </li>) })}</ul>}
    </section>)
}
