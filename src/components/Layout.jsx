import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router'
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react'
import { usePrefs } from '../lib/prefs'
import { Globe, Moon, Sun, Menu, X, Whats, Bell } from './Icons'
import { teachers } from '../lib/data'
import { useAdmin, seen, markSeen, isToday } from '../lib/admin'
import { listRequests, onRequestsChange, listChanges, onTableChange } from '../lib/db'
import { useStudent, studentChanged } from '../lib/student'
import { useFavs } from '../lib/favs'
import { studentSignOut } from '../lib/db'
import { img } from '../lib/data'
import { NotifItem, isPayment } from './Notify'
import { Magnetic } from './motion'

const links = [['/', 'home'], ['/quran', 'quran'], ['/teachers', 'teachers'], ['/paths', 'paths'], ['/pricing', 'pricing'], ['/about', 'about'], ['/faq', 'faq']]

function Logo() {
  const { t } = usePrefs()
  return (
    <Link to="/" className="flex items-center gap-3.5 font-bold" aria-label={t('brand')}>
      <img src="./img/3d-mushaf.webp" alt="" width="44" height="44" className="size-11 drop-shadow" />
      <span className="flex flex-col gap-2.5 leading-none"><span className="block text-[17px] text-white">{t('brand')}</span><span className="block text-[10px] tracking-[.2em] text-gold">{t('brandSub')}</span></span>
    </Link>
  )
}

function AdminBell({ pill }) {
  const { L, isAr } = usePrefs()
  const admin = useAdmin()
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState([]); const [, setTick] = useState(0)
  const [chg, setChg] = useState([])
  useEffect(() => { if (!admin) return; const f = () => { listRequests().then(setAll).catch(() => {}); listChanges().then((c) => setChg(c.filter((x) => x.status === 'pending'))) }; f(); const off = onRequestsChange(f), off2 = onTableChange('change_requests', f); const id = setInterval(f, 30000); return () => { off(); off2(); clearInterval(id) } }, [admin])
  if (!admin) return null
  const items = all.filter((r) => isToday(r.created_at)); const s = seen(); const unread = items.filter((x) => !s.has(x.id)).length + chg.length
  const toggle = () => { if (open) markSeen(items.map((x) => x.id)); setOpen(!open); setTick((x) => x + 1) }
  return (
    <div className="relative">
      <button onClick={toggle} className={`${pill} relative w-10`} aria-label={L({ ar: `الإشعارات، ${unread} جديدة`, en: `Notifications, ${unread} new` })} aria-expanded={open}>
        <Bell size={18} />{unread > 0 && <span className="absolute -top-1 -end-1 grid min-w-5 h-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white ring-2 ring-night">{unread}</span>}
      </button>
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute end-0 top-12 z-50 w-[360px] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl" role="dialog" aria-label={L({ ar: 'الإشعارات', en: 'Notifications' })}>
          <div className="flex items-center gap-2 border-b border-[var(--line)] px-4 py-3.5"><b className="text-base">{L({ ar: 'الإشعارات', en: 'Notifications' })}</b><span className="ms-auto rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand">{L({ ar: `${unread} جديدة`, en: `${unread} new` })}</span><span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">🔒 {L({ ar: 'للأدمن فقط', en: 'Admin only' })}</span></div>
          {chg.length > 0 && <Link to="/admin#changes" onClick={() => setOpen(false)} className="flex items-center gap-3 border-b border-[var(--line)] bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 hover:bg-white dark:bg-[#2A2410] dark:text-amber-200">⚠️ {L({ ar: `${chg.length} طلب إلغاء/تغيير ميعاد مستني ردك`, en: `${chg.length} cancel/reschedule request(s) waiting` })}</Link>}
          {items.length ? <div className="max-h-80 divide-y divide-[var(--line)] overflow-auto">{items.slice(0, 6).map((x) => <NotifItem key={x.id} r={x} unread={!s.has(x.id)} to={`/notifications?tab=${isPayment(x) ? 'payments' : 'bookings'}`} onClick={() => setOpen(false)} />)}</div>
            : <p className="muted p-6 text-center text-sm">{L({ ar: 'مفيش حجوزات النهارده لسه', en: 'No bookings yet today' })}</p>}
          <Link to="/notifications" onClick={() => setOpen(false)} className="block border-t border-[var(--line)] p-3 text-center text-sm font-bold text-[var(--link)] hover:bg-white dark:hover:bg-[#1F2937]">{L({ ar: 'عرض كل الطلبات', en: 'View all orders' })}</Link>
        </motion.div>)}</AnimatePresence>
    </div>
  )
}

const ico = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
export const UserIco = () => ico(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>)
export const HeartIco = ({ fill }) => <svg width="18" height="18" viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.3 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3C20.7 5 23 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" /></svg>

function FavBtn({ pill }) {
  const { L } = usePrefs(); const favs = useFavs()
  return <Link to="/favorites" className={`${pill} relative w-10`} aria-label={L({ ar: `المفضلة (${favs.length})`, en: `Favourites (${favs.length})` })} title={L({ ar: 'المفضلة', en: 'Favourites' })}>
    <HeartIco fill={favs.length > 0} />{favs.length > 0 && <span className="absolute -top-1 -end-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-black text-deep ring-2 ring-night">{favs.length}</span>}</Link>
}

function AccountMenu({ pill }) {
  const { L } = usePrefs(); const me = useStudent(); const [open, setOpen] = useState(false); const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname, loc.search])
  useEffect(() => { if (!open) return; const f = (e) => !e.target.closest('[data-acct]') && setOpen(false); document.addEventListener('click', f); return () => document.removeEventListener('click', f) }, [open])
  const item = 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition hover:bg-brand hover:text-white'
  return (
    <div className="relative" data-acct>
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={me ? L({ ar: 'قايمة الحساب', en: 'Account menu' }) : undefined} className={`${pill} !flex items-center gap-1.5 ${me ? 'ps-1 pe-3' : 'px-3'} text-[13px] font-bold`}>
        {me ? <img src={img(me.avatar)} alt="" width="32" height="32" className="size-8 rounded-full bg-mint" /> : <UserIco />}
        {!me && <span>{L({ ar: 'دخول', en: 'Sign in' })}</span>}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={`transition ${open ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <AnimatePresence>{open && <motion.div role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute end-0 top-12 z-50 w-64 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] shadow-2xl">
        {me ? <>
          <div className="mb-1 flex items-center gap-3 border-b border-[var(--line)] p-3"><img src={img(me.avatar)} alt="" width="44" height="44" className="size-11 rounded-full bg-mint" /><div className="min-w-0"><b className="block truncate text-sm">{me.name || '—'}</b><span className="muted block truncate text-xs">{me.email}</span></div></div>
          <Link role="menuitem" to="/account" className={item}>📅 {L({ ar: 'حجوزاتي', en: 'My bookings' })}</Link>
          <Link role="menuitem" to="/favorites" className={item}>❤️ {L({ ar: 'المفضلة', en: 'Favourites' })}</Link>
          <Link role="menuitem" to="/account?tab=settings" className={item}>⚙️ {L({ ar: 'إعدادات الحساب', en: 'Account settings' })}</Link>
          <button role="menuitem" type="button" onClick={async () => { await studentSignOut(); studentChanged() }} className={`${item} w-full text-red-600 hover:!bg-red-600`}>↩ {L({ ar: 'تسجيل خروج', en: 'Sign out' })}</button>
        </> : <>
          <p className="muted px-3 py-2 text-xs">{L({ ar: 'سجّل عشان تتابع حجوزاتك وتحفظ تلاواتك المفضلة', en: 'Sign in to track bookings and save favourite recitations' })}</p>
          <Link role="menuitem" to="/account?mode=in" className={item}>🔑 {L({ ar: 'تسجيل دخول', en: 'Sign in' })}</Link>
          <Link role="menuitem" to="/account?mode=up" className={`${item} bg-brand-100 text-brand dark:bg-[#0A2A1E]`}>✨ {L({ ar: 'إنشاء حساب جديد', en: 'Create an account' })}</Link>
        </>}
      </motion.div>}</AnimatePresence>
    </div>)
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
        <div className="wrap flex h-20 items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {links.map(([to, k]) => (
                <li key={to}><NavLink to={to} end className={({ isActive }) => `relative whitespace-nowrap rounded-lg px-2.5 py-2 text-[14px] font-semibold transition ${isActive ? 'text-gold' : 'text-white/90 hover:text-white'}`}>
                  {({ isActive }) => <>{t(k)}{isActive && <motion.span layoutId="nav" className="absolute inset-x-3 -bottom-1 h-0.5 rounded bg-gold" />}</>}
                </NavLink></li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className={`${pill} !flex items-center gap-1.5 px-3 text-[13px] font-bold`} aria-label={t('langLabel')}><Globe size={17} />{t('lang')}</button>
            <AdminBell pill={pill} />
            <FavBtn pill={pill} />
            <AccountMenu pill={pill} />
            <button onClick={toggleDark} className={`${pill} w-10`} aria-label={dark ? t('light') : t('dark')} aria-pressed={dark}>
              <AnimatePresence mode="wait" initial={false}><motion.span key={dark ? 's' : 'm'} initial={{ rotate: -90, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.4, opacity: 0 }} transition={{ duration: 0.35 }}>{dark ? <Sun size={18} /> : <Moon size={18} />}</motion.span></AnimatePresence>
            </button>
            <div className="hidden sm:block sm:ms-3 sm:border-s sm:border-white/20 sm:ps-5"><Link to="/book" className="btn btn-cta h-11 whitespace-nowrap [animation:none]">{t('book')}</Link></div>
            <button className={`${pill} w-10 xl:hidden`} onClick={() => setOpen(true)} aria-label={t('menu')} aria-expanded={open}><Menu /></button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] overflow-auto bg-deep/97 backdrop-blur xl:hidden" role="dialog" aria-modal="true" aria-label={t('menu')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="wrap flex h-20 items-center justify-between"><Logo /><button className={`${pill} w-10`} onClick={() => setOpen(false)} aria-label={t('close')} autoFocus><X /></button></div>
            <ul className="wrap mt-6 space-y-2">
              {links.map(([to, k], i) => (
                <motion.li key={to} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <NavLink to={to} end className="block rounded-2xl px-4 py-4 text-2xl font-bold text-white hover:bg-white/10">{t(k)}</NavLink>
                </motion.li>
              ))}
              <li><NavLink to="/favorites" className="block rounded-2xl px-4 py-4 text-2xl font-bold text-white hover:bg-white/10">❤️ {t('favs')}</NavLink></li>
              <li><NavLink to="/account" className="block rounded-2xl px-4 py-4 text-2xl font-bold text-white hover:bg-white/10">👤 {t('account')}</NavLink></li>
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
        <nav aria-label={t('academy')}><h2 className="mb-4 font-bold text-white">{t('academy')}</h2><ul className="space-y-2.5 text-sm">{links.slice(4).map(([to, k]) => <li key={to}><Link className="hover:text-gold" to={to}>{t(k)}</Link></li>)}<li><Link className="hover:text-gold" to="/book">{t('book')}</Link></li><li><Link className="hover:text-gold" to="/contact">{t('contact')}</Link></li><li><Link className="hover:text-gold" to="/account">{t('account')}</Link></li><li><Link className="hover:text-gold" to="/policies">Policies</Link></li></ul></nav>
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
