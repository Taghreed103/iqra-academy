// Admin access. With Supabase configured: real email/password sign-in + `admins`
// table + Row Level Security (only admins can read data). Without Supabase:
// a demo PIN (NOT real security) so the flow can still be shown.
import { useEffect, useState } from 'react'
import { hasDB, sb, adminSession, adminSignIn, adminSignOut } from './db'
const DEMO_PIN = 'IQRA2026'
const EV = 'iqra-admin'
const demoFlag = () => { try { return sessionStorage.getItem('iqra-admin') === '1' } catch { return false } }
export async function login(emailOrPin, password) {
  if (hasDB) { const r = await adminSignIn(emailOrPin, password); window.dispatchEvent(new Event(EV)); return r }
  if (emailOrPin.trim() !== DEMO_PIN) return { error: 'bad' }
  try { sessionStorage.setItem('iqra-admin', '1') } catch {}
  window.dispatchEvent(new Event(EV)); return { ok: true }
}
export async function logout() { if (hasDB) await adminSignOut(); try { sessionStorage.removeItem('iqra-admin') } catch {} window.dispatchEvent(new Event(EV)) }
export function useAdmin() {
  const [a, setA] = useState(hasDB ? null : demoFlag())
  useEffect(() => {
    const f = () => hasDB ? adminSession().then(setA) : setA(demoFlag())
    f(); window.addEventListener(EV, f)
    const sub = hasDB ? sb.auth.onAuthStateChange(() => f()).data.subscription : null
    return () => { window.removeEventListener(EV, f); sub?.unsubscribe() }
  }, [])
  return a
}
export const seen = () => { try { return new Set(JSON.parse(localStorage.getItem('iqra-seen') || '[]')) } catch { return new Set() } }
export const markSeen = (ids) => { try { localStorage.setItem('iqra-seen', JSON.stringify([...new Set([...seen(), ...ids])])) } catch {} }
export const isToday = (iso) => iso && new Date(iso).toDateString() === new Date().toDateString()
