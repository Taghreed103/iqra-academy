import { Link } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img } from '../lib/data'
import { Tilt, Reveal, SplitTitle } from './motion'
import { Star, Users, Arrow } from './Icons'

export function SectionHead({ eyebrow, title, sub, center = false }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>}
      <SplitTitle text={title} className="mt-4 text-3xl font-extrabold leading-tight md:text-[44px]" />
      {sub && <Reveal i={1}><p className="muted mt-4 text-lg">{sub}</p></Reveal>}
    </div>
  )
}

export function Stars({ n = 5 }) {
  return <span className="flex text-gold" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < n ? '' : 'opacity-25'} />)}</span>
}

export function TeacherCard({ x, i = 0 }) {
  const { L, t } = usePrefs()
  return (
    <Reveal i={i} className="h-full">
      <Tilt className="card h-full overflow-hidden p-4">
        <article className="flex h-full flex-col gap-4">
          <Link to={`/teachers/${x.id}`} className="block overflow-hidden rounded-2xl bg-mint dark:bg-brand-700/40" aria-label={L(x.name)}>
            <img src={img(x.photo)} alt="" width="288" height="288" loading="lazy" decoding="async" className="aspect-square w-full object-cover transition duration-700 ease-[var(--ease-expo)] hover:scale-105" />
          </Link>
          <div className="space-y-1"><h3 className="text-lg font-bold">{L(x.name)}</h3><p className="muted text-sm">{L(x.role)}</p></div>
          <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Stars /><span className="font-bold">{x.rating}</span><span className="muted">({x.reviews})</span></span><span className="muted flex items-center gap-1"><Users size={16} />{x.students}</span></div>
          <div className="mt-auto flex items-center justify-between border-t border-[var(--line)] pt-4">
            <span className="font-bold text-[var(--link)]">{x.price} {t('egp')} <span className="muted text-xs font-normal">{t('perSession')}</span></span>
            <Link to={`/teachers/${x.id}`} className="group inline-flex items-center gap-1 text-sm font-bold text-[var(--link)]">{t('viewProfile')}<Arrow size={16} className="transition group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" /></Link>
          </div>
        </article>
      </Tilt>
    </Reveal>
  )
}

export function PathCard({ p, i = 0 }) {
  const { L } = usePrefs()
  return (
    <Reveal i={i} className="h-full">
      <Tilt className="card group h-full overflow-hidden">
        <Link to={`/book?path=${p.id}`} className="block h-full">
          <div className="relative grid place-items-center bg-gradient-to-b from-mint to-brand-100/60 p-6 dark:from-brand-700/40 dark:to-night">
            <img src={img(p.image)} alt="" width="340" height="340" loading="lazy" decoding="async" className="aspect-square w-3/5 object-contain drop-shadow-xl transition duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-2 group-hover:scale-110" />
            <span className="absolute top-4 start-4 rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--link)] shadow">{L(p.tag)}</span>
          </div>
          <div className="space-y-2 p-6"><h3 className="text-xl font-bold">{L(p.title)}</h3><p className="muted text-sm">{L(p.desc)}</p></div>
        </Link>
      </Tilt>
    </Reveal>
  )
}
