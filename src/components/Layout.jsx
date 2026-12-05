import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router'
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react'
import { usePrefs } from '../lib/prefs'
import { Globe, Moon, Sun, Menu, X, Whats } from './Icons'
import { Magnetic } from './motion'

const links = [['/', 'home'], ['/teachers', 'teachers'], ['/paths', 'paths'], ['/pricing', 'pricing'], ['/about', 'about'], ['/faq', 'faq']]

function Logo() {
  const { t } = usePrefs()
  return (
    <Link to="/" className="flex items-center gap-3 font-bold" aria-label={t('brand')}>
      <img src="./img/3d-mushaf.webp" alt="" width="44" height="44" className="size-11 drop-shadow" />
      <span className="leading-tight"><span className="block text-[17px] text-white">{t('brand')}</span><span className="block text-[10px] tracking-[.2em] text-gold">{t('brandSub')}</span></span>
    </Link>
  )
}

export function Header() {
  const { t, toggleLang, toggleDark, dark } = usePrefs()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { const f = () => setScrolled(scrollY > 8); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const pill = 'grid h-10 place-items-center rounded-full border border-white/30 text-white transition hover:bg-white/15'
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] btn btn-cta">{t('skip')}</a>
      <div className="bg-[var(--surface)] text-xs muted border-b border-[var(--line)]"><div className="wrap flex justify-between py-2"><span>{t('topbar')}</span><span aria-hidden="true">★★★★★ 4.9</span></div></div>
      <header className={`sticky top-0 z-50 bg-deep transition-shadow ${scrolled ? 'shadow-[0_12px_30px_-12px_rgba(0,0,0,.5)]' : ''}`}>
        <motion.div style={{ scaleX: progress }} className="absolute bottom-0 inset-x-0 h-[3px] origin-[var(--o)] bg-gradient-to-r from-brand-300 to-gold [--o:left] rtl:[--o:right]" aria-hidden="true" />
        <div className="wrap flex h-20 items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map(([to, k]) => (
                <li key={to}><NavLink to={to} end className={({ isActive }) => `relative rounded-lg px-3.5 py-2 text-[15px] font-semibold transition ${isActive ? 'text-gold' : 'text-white/90 hover:text-white'}`}>
                  {({ isActive }) => <>{t(k)}{isActive && <motion.span layoutId="nav" className="absolute inset-x-3 -bottom-1 h-0.5 rounded bg-gold" />}</>}
                </NavLink></li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className={`${pill} !flex items-center gap-1.5 px-3 text-[13px] font-bold`} aria-label={t('langLabel')}><Globe size={17} />{t('lang')}</button>
            <button onClick={toggleDark} className={`${pill} w-10`} aria-label={dark ? t('light') : t('dark')} aria-pressed={dark}>
              <AnimatePresence mode="wait" initial={false}><motion.span key={dark ? 's' : 'm'} initial={{ rotate: -90, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.4, opacity: 0 }} transition={{ duration: 0.35 }}>{dark ? <Sun size={18} /> : <Moon size={18} />}</motion.span></AnimatePresence>
            </button>
            <div className="hidden sm:block"><Link to="/book" className="btn btn-cta h-11 [animation:none]">{t('book')}</Link></div>
            <button className={`${pill} w-10 lg:hidden`} onClick={() => setOpen(true)} aria-label={t('menu')} aria-expanded={open}><Menu /></button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] bg-deep/97 backdrop-blur lg:hidden" role="dialog" aria-modal="true" aria-label={t('menu')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="wrap flex h-20 items-center justify-between"><Logo /><button className={`${pill} w-10`} onClick={() => setOpen(false)} aria-label={t('close')} autoFocus><X /></button></div>
            <ul className="wrap mt-6 space-y-2">
              {links.map(([to, k], i) => (
                <motion.li key={to} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <NavLink to={to} end className="block rounded-2xl px-4 py-4 text-2xl font-bold text-white hover:bg-white/10">{t(k)}</NavLink>
                </motion.li>
              ))}
              <li className="pt-4"><Link to="/book" className="btn btn-cta w-full">{t('book')}</Link></li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function Footer() {
  const { t } = usePrefs()
  return (
    <footer className="bg-deep text-white/85 pattern">
      <div className="wrap grid gap-10 py-16 md:grid-cols-4">
        <div className="space-y-4"><Logo /><p className="text-sm text-white/75">{t('footerAbout')}</p></div>
        <nav aria-label={t('quick')}><h2 className="mb-4 font-bold text-white">{t('quick')}</h2><ul className="space-y-2.5 text-sm">{links.slice(0, 4).map(([to, k]) => <li key={to}><Link className="hover:text-gold" to={to}>{t(k)}</Link></li>)}</ul></nav>
        <nav aria-label={t('academy')}><h2 className="mb-4 font-bold text-white">{t('academy')}</h2><ul className="space-y-2.5 text-sm">{links.slice(4).map(([to, k]) => <li key={to}><Link className="hover:text-gold" to={to}>{t(k)}</Link></li>)}<li><Link className="hover:text-gold" to="/book">{t('book')}</Link></li><li><Link className="hover:text-gold" to="/contact">{t('contact')}</Link></li><li><Link className="hover:text-gold" to="/my-bookings">My bookings</Link></li><li><Link className="hover:text-gold" to="/policies">Policies</Link></li></ul></nav>
        <div><h2 className="mb-4 font-bold text-white">{t('contact')}</h2><ul className="space-y-2.5 text-sm"><li><a href="https://wa.me/201021012724" className="hover:text-gold"><bdi dir="ltr">+20 102 101 2724</bdi></a></li><li><a href="mailto:engtaghreedsaid@gmail.com" className="hover:text-gold">engtaghreedsaid@gmail.com</a></li></ul></div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-3 border-t border-white/15 py-6 text-xs"><span>{t('rights')}</span><span className="text-gold">{t('design')}</span></div>
    </footer>
  )
}

export function FloatingWhatsApp() {
  return (
    <motion.a href="https://wa.me/201021012724" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
      className="fixed bottom-6 end-6 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: 'spring' }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" aria-hidden="true" /><Whats />
    </motion.a>
  )
}
