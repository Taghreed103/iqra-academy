// Data layer. Uses Supabase when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set
// (Vercel → Settings → Environment Variables). Without them the site still works
// in demo mode and keeps data in the visitor's browser only.
import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb = URL && KEY ? createClient(URL, KEY) : null
export const hasDB = !!sb

const LOCAL = 'iqra-requests'
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL) || '[]') } catch { return [] } }
const writeLocal = (a) => { try { localStorage.setItem(LOCAL, JSON.stringify(a)) } catch {} }
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random())

/** Save a booking or order. Returns the saved row (with ref). */
export async function saveRequest(r) {
  const id = uid(), ref = 'IQ-' + Math.random().toString(36).slice(2, 8).toUpperCase()
  const row = { ...r, id, ref, status: r.status || 'received' }
  if (sb) {
    // no .select(): guests are not allowed to read rows back (privacy), so we create id/ref here
    const { error } = await sb.from('requests').insert(row)
    if (!error) return { ...row, created_at: new Date().toISOString(), online: true }
    console.warn('Supabase insert failed, saved locally', error)
  }
  const local = { ...row, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  writeLocal([local, ...readLocal()])
  return local
}

/** Anonymous page view (no personal data). */
export function trackVisit(path, lang) {
  if (!sb) return
  let visitor = null
  try { visitor = localStorage.getItem('iqra-vid') || uid(); localStorage.setItem('iqra-vid', visitor) } catch {}
  const device = matchMedia('(max-width: 768px)').matches ? 'mobile' : 'desktop'
  sb.from('visits').insert({ path, lang, device, referrer: document.referrer || null, visitor }).then(() => {})
}

/* ---------------- Admin ---------------- */
export async function adminSignIn(email, password) {
  if (!sb) return { error: 'no-db' }
  const { error } = await sb.auth.signInWithPassword({ email, password })
  if (error) return { error: error.message }
  const { data } = await sb.from('admins').select('user_id').maybeSingle()
  if (!data) { await sb.auth.signOut(); return { error: 'not-admin' } }
  return { ok: true }
}
export async function adminSignOut() { if (sb) await sb.auth.signOut() }
export async function adminSession() {
  if (!sb) return false
  const { data } = await sb.auth.getSession()
  if (!data.session) return false
  const r = await sb.from('admins').select('user_id').maybeSingle()
  return !!r.data
}

export async function listRequests() {
  if (!sb) return readLocal()
  const { data, error } = await sb.from('requests').select('*').order('created_at', { ascending: false }).limit(500)
  if (error) throw error
  return data
}
export async function updateRequest(id, patch) {
  if (!sb) { writeLocal(readLocal().map((r) => r.id === id ? { ...r, ...patch, updated_at: new Date().toISOString() } : r)); return }
  const { error } = await sb.from('requests').update(patch).eq('id', id); if (error) throw error
}
export async function deleteRequest(id) {
  if (!sb) { writeLocal(readLocal().filter((r) => r.id !== id)); return }
  const { error } = await sb.from('requests').delete().eq('id', id); if (error) throw error
}
export async function visitStats() {
  if (!sb) return null
  const start = new Date(); start.setHours(0, 0, 0, 0)
  const { data } = await sb.from('visits').select('visitor, path, device, created_at').gte('created_at', start.toISOString()).limit(5000)
  const rows = data || []
  return { views: rows.length, visitors: new Set(rows.map((r) => r.visitor)).size, mobile: rows.filter((r) => r.device === 'mobile').length, top: Object.entries(rows.reduce((a, r) => (a[r.path] = (a[r.path] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5) }
}
export function onRequestsChange(cb) {
  if (!sb) return () => {}
  const ch = sb.channel('requests-live-' + uid()).on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, cb).subscribe()
  return () => sb.removeChannel(ch)
}

export async function trackRequest(ref, phone) {
  if (!sb) { const r = readLocal().find((x) => x.ref === ref.trim().toUpperCase() && x.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')); return r || null }
  const { data } = await sb.rpc('track_request', { p_ref: ref, p_phone: phone })
  return data?.[0] || null
}

/* ---------------- Students ---------------- */
export async function studentSignUp({ email, password, name, phone, avatar }) {
  if (!sb) return { error: 'no-db' }
  const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name, phone, avatar } } })
  if (error) return { error: error.message }
  return { ok: true, needsConfirm: !data.session }
}
export async function studentSignIn(email, password) {
  if (!sb) return { error: 'no-db' }
  const { error } = await sb.auth.signInWithPassword({ email, password })
  return error ? { error: error.message } : { ok: true }
}
export async function studentSignOut() { if (sb) await sb.auth.signOut() }
export async function getProfile() {
  if (!sb) return null
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return null
  const { data } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle()
  return { id: user.id, email: user.email, name: data?.name || user.user_metadata?.name || '', name_en: user.user_metadata?.name_en || '', phone: data?.phone || user.user_metadata?.phone || '', avatar: data?.avatar || user.user_metadata?.avatar || 'avatar-teen-girl-hijab' }
}
export async function updateProfile(id, patch) {
  const { error } = await sb.from('profiles').upsert({ id, ...patch }); if (error) throw error
}
export async function myRequests(userId) {
  const { data, error } = await sb.from('requests').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  if (error) throw error; return data
}
export async function myChanges(userId) {
  const { data } = await sb.from('change_requests').select('*').eq('user_id', userId).order('created_at', { ascending: false }); return data || []
}
export async function requestChange(request_id, kind, new_slot, reason) {
  const { error } = await sb.from('change_requests').insert({ request_id, kind, new_slot: new_slot || null, reason: reason || null }); if (error) throw error
}
export async function listChanges() {
  if (!sb) return []
  const { data } = await sb.from('change_requests').select('*, requests(ref, name, phone, slot, plan, teacher, total)').order('created_at', { ascending: false }).limit(200); return data || []
}
export async function decideChange(id, approve, note) {
  const { error } = await sb.rpc('decide_change', { p_id: id, p_approve: approve, p_note: note || null }); if (error) throw error
}
/* ---------------- Session reports ---------------- */
export async function listReports(requestIds) {
  if (!sb || !requestIds.length) return []
  const { data } = await sb.from('reports').select('*').in('request_id', requestIds).order('session_date', { ascending: false }).order('created_at', { ascending: false }); return data || []
}
export async function addReport(r) { const { error } = await sb.from('reports').insert(r); if (error) throw error }
export function onTableChange(table, cb) {
  if (!sb) return () => {}
  const ch = sb.channel(table + '-live-' + uid()).on('postgres_changes', { event: '*', schema: 'public', table }, cb).subscribe()
  return () => sb.removeChannel(ch)
}
