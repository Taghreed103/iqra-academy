// Favourite recitations: saved to the student's account when signed in, otherwise in this browser.
import { useEffect, useState } from 'react'
import { sb } from './db'
const KEY = 'iqra-favs', EV = 'iqra-favs'
const readLocal = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const writeLocal = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch {} }
const userId = async () => (sb ? (await sb.auth.getSession()).data.session?.user.id : null)

export async function loadFavs() {
  const uid = await userId()
  if (!uid) return readLocal()
  const { data } = await sb.from('favorites').select('surah, reciter, created_at').order('created_at', { ascending: false })
  return data || []
}
export async function toggleFav(surah, reciter) {
  const uid = await userId()
  const list = await loadFavs()
  const has = list.some((f) => f.surah === surah && f.reciter === reciter)
  if (uid) {
    if (has) await sb.from('favorites').delete().eq('surah', surah).eq('reciter', reciter)
    else await sb.from('favorites').insert({ surah, reciter })
  } else writeLocal(has ? list.filter((f) => !(f.surah === surah && f.reciter === reciter)) : [{ surah, reciter, created_at: new Date().toISOString() }, ...list])
  window.dispatchEvent(new Event(EV))
  return !has
}
export function useFavs() {
  const [list, setList] = useState([])
  useEffect(() => {
    const f = () => loadFavs().then(setList)
    f(); window.addEventListener(EV, f)
    const sub = sb?.auth.onAuthStateChange(() => f()).data.subscription
    return () => { window.removeEventListener(EV, f); sub?.unsubscribe() }
  }, [])
  return list
}
