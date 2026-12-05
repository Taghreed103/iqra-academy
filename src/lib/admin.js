// Demo-only admin session. A front-end PIN is NOT real security; a production
// version would use real accounts (e.g. Supabase Auth) with server-side checks.
import { useEffect, useState } from 'react'
const PIN = 'IQRA2026'
const EV = 'iqra-admin'
export const isAdmin = () => { try { return sessionStorage.getItem('iqra-admin') === '1' } catch { return false } }
export const login = (pin) => { if (pin.trim() !== PIN) return false; try { sessionStorage.setItem('iqra-admin', '1') } catch {} window.dispatchEvent(new Event(EV)); return true }
export const logout = () => { try { sessionStorage.removeItem('iqra-admin') } catch {} window.dispatchEvent(new Event(EV)) }
export function useAdmin() {
  const [a, setA] = useState(isAdmin)
  useEffect(() => { const f = () => setA(isAdmin()); window.addEventListener(EV, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EV, f); window.removeEventListener('storage', f) } }, [])
  return a
}
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]') } catch { return [] } }
// Today's activity: paid-plan orders + free-trial bookings
export function todaysActivity() {
  const day = new Date().toDateString()
  const orders = read('iqra-orders').map((o) => ({ id: o.id, kind: o.status === 'paid' ? 'paid' : 'order', name: o.name, total: o.total, teacher: o.teacher, at: o.history?.[0]?.at }))
  const trials = read('iqra-bookings').map((b, i) => ({ id: 'TR-' + i + '-' + (b.at || ''), kind: 'trial', name: b.name, teacher: b.teacher, slot: b.slot, at: b.at }))
  return [...orders, ...trials].filter((x) => x.at && new Date(x.at).toDateString() === day).sort((a, b) => (b.at > a.at ? 1 : -1))
}
export const seen = () => new Set(read('iqra-seen'))
export const markSeen = (ids) => { try { localStorage.setItem('iqra-seen', JSON.stringify([...new Set([...seen(), ...ids])])) } catch {} }
export function seedDemo() {
  const now = Date.now(); const iso = (m) => new Date(now - m * 60000).toISOString()
  const o = read('iqra-orders')
  o.unshift({ id: 'IQ-DEMO1', plan: 'standard', teacher: 'ahmed', path: 'hifz', pay: 'wallet', coupon: 'IQRA10', price: 600, discount: 60, total: 540, name: 'Ahmed Ali (demo)', phone: '+20 100 000 0001', email: '', status: 'paid', history: [{ s: 'received', at: iso(65) }, { s: 'paid', at: iso(64) }] })
  localStorage.setItem('iqra-orders', JSON.stringify(o))
  const b = read('iqra-bookings')
  b.push({ path: 'hifz', teacher: 'ahmed', slot: 'السبت 5:00 م|Sat 5:00 PM', who: 'child', name: 'Mona Ahmed (demo)', phone: '+20 100 000 0002', at: iso(5) })
  b.push({ path: 'arabic', teacher: 'hoda', slot: 'الأحد 7:00 م|Sun 7:00 PM', who: 'me', name: 'Sarah (demo)', phone: '+44 7000 000003', at: iso(180) })
  localStorage.setItem('iqra-bookings', JSON.stringify(b))
}
