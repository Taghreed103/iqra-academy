import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring, useReducedMotion, animate } from 'motion/react'

const ease = [0.16, 1, 0.3, 1]

/** Fade/blur/rise reveal with stagger index */
export function Reveal({ children, i = 0, y = 32, className = '', as = 'div' }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M className={className}
      initial={reduce ? false : { opacity: 0, y, scale: 0.97, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease, delay: Math.min(i, 8) * 0.07 }}>
      {children}
    </M>
  )
}

/** Mask reveal for headings, word by word */
export function SplitTitle({ text, className = '', as = 'h2' }) {
  const reduce = useReducedMotion()
  const H = motion[as]
  const words = text.split(' ')
  return (
    <H className={className} initial="h" whileInView="s" viewport={{ once: true }} aria-label={text}>
      {words.map((w, k) => (
        <span key={k} aria-hidden="true" className="inline-block overflow-hidden pt-[0.25em] pb-[0.2em] -mt-[0.25em] -mb-[0.2em] align-bottom">
          <motion.span className="inline-block" variants={reduce ? {} : { h: { y: '110%' }, s: { y: 0, transition: { duration: 0.9, ease, delay: k * 0.06 } } }}>{w}</motion.span>
          {k < words.length - 1 && ' '}
        </span>
      ))}
    </H>
  )
}

/** 3D tilt + cursor glare + gradient border */
export function Tilt({ children, className = '', max = 8 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    const s = ref.current.style
    s.setProperty('--ry', `${(px - 0.5) * max * 1.3}deg`); s.setProperty('--rx', `${(0.5 - py) * max}deg`)
    s.setProperty('--gx', `${px * 100}%`); s.setProperty('--gy', `${py * 100}%`)
  }
  const reset = () => { const s = ref.current.style; s.setProperty('--rx', '0deg'); s.setProperty('--ry', '0deg') }
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`tilt relative ${className}`}>
      {children}<span className="glare" aria-hidden="true" />
    </div>
  )
}

/** Magnetic hover for CTAs */
export function Magnetic({ children, strength = 0.25 }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 18 }), sy = useSpring(y, { stiffness: 260, damping: 18 })
  const reduce = useReducedMotion()
  return (
    <motion.div className="inline-block" style={{ x: sx, y: sy }}
      onPointerMove={(e) => { if (reduce || e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength) }}
      onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

/** Animated counter */
export function Counter({ to, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  const [v, setV] = useState(0)
  useEffect(() => { if (!inView) return; const c = animate(0, to, { duration: 1.8, ease, onUpdate: (n) => setV(Math.round(n)) }); return () => c.stop() }, [inView, to])
  return <span ref={ref}>{prefix}{v.toLocaleString('en-US')}{suffix}</span>
}
