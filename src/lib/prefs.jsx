import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const T = {
  home: ['الرئيسية', 'Home'], quran: ['المصحف', 'Quran'], account: ['حسابي', 'My account'], favs: ['المفضلة', 'Favourites'], teachers: ['المعلمين', 'Teachers'], paths: ['المسارات', 'Paths'], pricing: ['الأسعار', 'Pricing'],
  about: ['عن الأكاديمية', 'About'], faq: ['الأسئلة الشائعة', 'FAQ'], book: ['احجز حصة مجانية', 'Book a free session'], journey: ['رحلتي', 'My journey'], quiz: ['اختبار تحديد المسار', 'Find your path'], bookShort: ['حصة مجانية', 'Free session'], bookPaid: ['احجز الآن', 'Book now'],
  brand: ['أكاديمية اقرأ', 'Iqra Academy'], brandSub: ['IQRA ACADEMY', 'ONLINE QURAN ACADEMY'],
  skip: ['تخطّى للمحتوى', 'Skip to content'], menu: ['القائمة', 'Menu'], close: ['إغلاق', 'Close'],
  lang: ['English', 'عربي'], langLabel: ['Switch to English', 'التبديل للعربية'], dark: ['الوضع الليلي', 'Dark mode'], light: ['الوضع النهاري', 'Light mode'],
  topbar: ['🎓 معلمين مجازين بالسند · شرح بالعربي والإنجليزي', '🎓 Certified teachers with sanad · Arabic & English'],
  egp: ['ج', 'EGP'], perSession: ['/ حصة', '/ session'], perMonth: ['/ شهر', '/ month'], sessions: ['حصص', 'sessions'],
  reviews: ['تقييم', 'reviews'], students: ['طالب', 'students'], years: ['سنة خبرة', 'yrs experience'],
  viewProfile: ['شوف البروفايل', 'View profile'], bookWith: ['احجز مع', 'Book with'], all: ['الكل', 'All'],
  footerAbout: ['أكاديمية أونلاين لتحفيظ القرآن الكريم وتعليم التجويد لكل الأعمار، مع معلمين مجازين بالسند.', 'An online academy for Quran memorization and Tajweed for all ages, with teachers certified with sanad.'],
  rights: ['© 2026 أكاديمية اقرأ. جميع الحقوق محفوظة.', '© 2026 Iqra Academy. All rights reserved.'], design: ['تصميم: م. تغريد سعيد', 'Design: Eng. Taghreed Said'],
  quick: ['روابط سريعة', 'Quick links'], contact: ['تواصل معنا', 'Contact us'], academy: ['الأكاديمية', 'Academy'],
}

const Ctx = createContext(null)
export function PrefsProvider({ children }) {
  const [lang, setLang] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem('iqra-lang')) || 'ar')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const h = document.documentElement
    h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('iqra-lang', lang) } catch {}
  }, [lang])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('iqra-theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  const swap = (fn) => (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) ? document.startViewTransition(fn) : fn()
  const toggleLang = useCallback(() => swap(() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))), [])
  const toggleDark = useCallback(() => swap(() => setDark((d) => !d)), [])
  const t = useCallback((k) => (T[k] ? T[k][lang === 'ar' ? 0 : 1] : k), [lang])
  const L = useCallback((o) => (o && typeof o === 'object' ? o[lang] : o), [lang])
  const num = useCallback((n) => n.toLocaleString('en-US'), [lang])
  return <Ctx.Provider value={{ lang, dark, toggleLang, toggleDark, t, L, num, isAr: lang === 'ar' }}>{children}</Ctx.Provider>
}
export const usePrefs = () => useContext(Ctx)
