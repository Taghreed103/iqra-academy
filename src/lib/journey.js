// The learner's journey: last position, daily wird, day streak and memorised surahs.
// Always kept in this browser. When a student is signed in it is also saved to their account (table: progress).
import { useEffect, useState } from 'react'
import { sb } from './db'
const KEY = 'iqra-journey', EV = 'iqra-journey'
const EMPTY = { owner: null, last: null, goal: 5, goalAt: 0, days: {}, hifz: {} }
export const GOALS = [5, 10, 20, 30]
let mem = null, timer = null, dirty = false

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const load = () => { if (mem) return mem; try { mem = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = { ...EMPTY } } return mem }
const store = (j, sync = true) => {
  mem = j
  try { localStorage.setItem(KEY, JSON.stringify(j)) } catch { /* storage blocked: keep it in memory */ }
  window.dispatchEvent(new Event(EV))
  if (sync) { dirty = true; clearTimeout(timer); timer = setTimeout(push, 4000) }
}
const session = async () => (sb ? (await sb.auth.getSession()).data.session?.user.id || null : null)

async function push() {
  clearTimeout(timer)
  const uid = await session()
  if (!uid || !dirty) return
  const { last, goal, goalAt, days, hifz } = load()
  const { error } = await sb.from('progress').upsert({ user_id: uid, data: { last, goal, goalAt, days, hifz }, updated_at: new Date().toISOString() })
  if (!error) dirty = false
}
const merge = (a, b) => {
  const days = { ...a.days }; for (const [k, v] of Object.entries(b.days || {})) days[k] = { s: Math.max(days[k]?.s || 0, v.s || 0), ok: !!(days[k]?.ok || v.ok) }
  const hifz = { ...a.hifz }; for (const [k, v] of Object.entries(b.hifz || {})) if (!hifz[k] || v.t > hifz[k].t) hifz[k] = v
  return { ...a, days, hifz, last: (b.last?.t || 0) > (a.last?.t || 0) ? b.last : a.last, ...((b.goalAt || 0) > (a.goalAt || 0) ? { goal: b.goal, goalAt: b.goalAt } : {}) }
}
let current // the account this browser was last synced with
export async function syncJourney() {
  const uid = await session()
  if (uid === current) return
  current = uid
  let j = load()
  // one browser can be shared by siblings: never mix one student's progress with another's
  if (j.owner && j.owner !== uid) { j = { ...EMPTY }; dirty = false; store(j, false) }
  if (!uid) return
  const { data, error } = await sb.from('progress').select('data').eq('user_id', uid).maybeSingle()
  if (error) return
  store({ ...merge(load(), data?.data || {}), owner: uid }); push()
}

export const setLast = (n, a, name, en) => store({ ...load(), last: { n, a, name, en, t: Date.now() } })
export const setGoal = (goal) => { const j = load(), k = dayKey(), d = j.days[k]; store({ ...j, goal, goalAt: Date.now(), days: d ? { ...j.days, [k]: { ...d, ok: d.ok || d.s >= goal * 60 } } : j.days }) }
export const setHifz = (n, on) => { const j = load(); store({ ...j, hifz: { ...j.hifz, [n]: { on, t: Date.now() } } }) }
export function addSeconds(s) {
  const j = load(), k = dayKey(), d = j.days[k] || { s: 0, ok: false }, total = d.s + s
  store({ ...j, days: { ...j.days, [k]: { s: total, ok: d.ok || total >= j.goal * 60 } } })
}
export const isMemorised = (j, n) => !!j.hifz[n]?.on
export const memorisedCount = (j) => Object.values(j.hifz).filter((x) => x.on).length
export const today = (j) => j.days[dayKey()] || { s: 0, ok: false }
/** Days in a row with the wird completed. Today not done yet does not break it. */
export function streak(j) {
  const d = new Date(); let n = 0
  if (!j.days[dayKey(d)]?.ok) d.setDate(d.getDate() - 1)
  while (j.days[dayKey(d)]?.ok) { n++; d.setDate(d.getDate() - 1) }
  return n
}
export function useJourney() {
  const [j, setJ] = useState(load)
  useEffect(() => {
    const f = () => setJ({ ...load() })
    const other = (e) => { if (e.key === KEY) { mem = null; f() } }
    window.addEventListener(EV, f); window.addEventListener('storage', other)
    return () => { window.removeEventListener(EV, f); window.removeEventListener('storage', other) }
  }, [])
  return j
}
/** Counts real reading time: the page is visible and the reader was active in the last 90 seconds. */
export function useReadingTime() {
  useEffect(() => {
    let last = Date.now()
    const act = () => { last = Date.now() }
    const evs = ['scroll', 'pointerdown', 'pointermove', 'keydown', 'touchmove']
    evs.forEach((e) => window.addEventListener(e, act, { passive: true }))
    const id = setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - last < 90000) addSeconds(5) }, 5000)
    return () => { clearInterval(id); evs.forEach((e) => window.removeEventListener(e, act)) }
  }, [])
}
