import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Header, Footer, FloatingWhatsApp } from './components/Layout'
import Home from './pages/Home'
import { usePrefs } from './lib/prefs'
import { trackVisit, sb } from './lib/db'
import { syncJourney } from './lib/journey'

const P = () => import('./pages/Pages')
const About = lazy(() => P().then((m) => ({ default: m.About })))
const Teachers = lazy(() => P().then((m) => ({ default: m.Teachers })))
const TeacherProfile = lazy(() => P().then((m) => ({ default: m.TeacherProfile })))
const Paths = lazy(() => P().then((m) => ({ default: m.Paths })))
const Pricing = lazy(() => P().then((m) => ({ default: m.Pricing })))
const FAQ = lazy(() => P().then((m) => ({ default: m.FAQ })))
const Book = lazy(() => P().then((m) => ({ default: m.Book })))
const X = () => import('./pages/Extra')
const Checkout = lazy(() => X().then((m) => ({ default: m.Checkout })))
const MyBookings = lazy(() => X().then((m) => ({ default: m.MyBookings })))
const Admin = lazy(() => X().then((m) => ({ default: m.Admin })))
const Contact = lazy(() => X().then((m) => ({ default: m.Contact })))
const Notifications = lazy(() => X().then((m) => ({ default: m.Notifications })))
const Policies = lazy(() => X().then((m) => ({ default: m.Policies })))
const Q = () => import('./pages/Quran')
const QuranIndex = lazy(() => Q().then((m) => ({ default: m.QuranIndex })))
const Surah = lazy(() => Q().then((m) => ({ default: m.Surah })))
const Listen = lazy(() => Q().then((m) => ({ default: m.Listen })))
const Favorites = lazy(() => Q().then((m) => ({ default: m.Favorites })))
const Account = lazy(() => import('./pages/Account').then((m) => ({ default: m.Account })))
const Trial = lazy(() => import('./pages/Trial').then((m) => ({ default: m.Trial })))
const Journey = lazy(() => import('./pages/Journey').then((m) => ({ default: m.Journey })))
const Quiz = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.Quiz })))
const NotFound = lazy(() => P().then((m) => ({ default: m.NotFound })))

const desc = { '/': 'Book one-to-one online Quran, Tajweed and Ijazah sessions with certified teachers, in Arabic and English. Free 20-minute trial.', '/teachers': 'Browse certified Quran teachers with Ijazah, ratings and intro videos. Filter by path, gender and language.', '/pricing': 'Monthly Quran learning plans from 320 EGP: 4, 8 or 12 live sessions with a certified teacher and parent reports.', '/paths': 'Learning paths: Quran memorization, Tajweed, Ijazah, kids program, non-Arabic speakers and revision.' }
const titles = { '/checkout': ['pricing'], '/contact': ['contact'], '/': ['home'], '/teachers': ['teachers'], '/paths': ['paths'], '/pricing': ['pricing'], '/about': ['about'], '/faq': ['faq'], '/trial': ['book'], '/journey': ['journey'], '/quiz': ['quiz'], '/book': ['bookPaid'] }

export default function App() {
  const loc = useLocation()
  const { t, lang } = usePrefs()
  useEffect(() => { syncJourney(); const sub = sb?.auth.onAuthStateChange(() => { setTimeout(syncJourney, 0) }).data.subscription; return () => sub?.unsubscribe() }, [])
  useEffect(() => { if (!['/admin', '/notifications'].includes(loc.pathname)) trackVisit(loc.pathname, lang) }, [loc.pathname])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); const k = titles[loc.pathname]; document.title = `${t('brand')}${k ? ' · ' + t(k[0]) : ''}`; const m = document.querySelector('meta[name=description]'); if (m && desc[loc.pathname]) m.setAttribute('content', desc[loc.pathname]); document.getElementById('main')?.focus({ preventScroll: true }) }, [loc.pathname, lang, t])
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname + lang} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
            <Suspense fallback={<div className="min-h-[60vh]" />}>
              <Routes location={loc}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/teachers" element={<Teachers />} />
                <Route path="/teachers/:id" element={<TeacherProfile />} />
                <Route path="/paths" element={<Paths />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/trial" element={<Trial />} />
                <Route path="/journey" element={<Journey />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/book" element={<Book />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/account" element={<Account />} />
                <Route path="/quran" element={<QuranIndex />} />
                <Route path="/quran/:n" element={<Surah />} />
                <Route path="/quran/:n/listen" element={<Listen />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/policies" element={<Policies />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  )
}
