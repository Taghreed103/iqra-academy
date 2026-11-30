import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Header, Footer, FloatingWhatsApp } from './components/Layout'
import Home from './pages/Home'
import { usePrefs } from './lib/prefs'

const P = () => import('./pages/Pages')
const About = lazy(() => P().then((m) => ({ default: m.About })))
const Teachers = lazy(() => P().then((m) => ({ default: m.Teachers })))
const TeacherProfile = lazy(() => P().then((m) => ({ default: m.TeacherProfile })))
const Paths = lazy(() => P().then((m) => ({ default: m.Paths })))
const Pricing = lazy(() => P().then((m) => ({ default: m.Pricing })))
const FAQ = lazy(() => P().then((m) => ({ default: m.FAQ })))
const Book = lazy(() => P().then((m) => ({ default: m.Book })))
const NotFound = lazy(() => P().then((m) => ({ default: m.NotFound })))

const titles = { '/': ['home'], '/teachers': ['teachers'], '/paths': ['paths'], '/pricing': ['pricing'], '/about': ['about'], '/faq': ['faq'], '/book': ['book'] }

export default function App() {
  const loc = useLocation()
  const { t, lang } = usePrefs()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); const k = titles[loc.pathname]; document.title = `${t('brand')}${k ? ' · ' + t(k[0]) : ''}`; document.getElementById('main')?.focus({ preventScroll: true }) }, [loc.pathname, lang, t])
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
                <Route path="/book" element={<Book />} />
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
