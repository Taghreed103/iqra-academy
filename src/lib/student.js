// Signed-in student (Supabase auth + profiles table). Admins can also be signed in; that's fine.
import { useEffect, useState } from 'react'
import { sb, getProfile } from './db'

export const AVATARS = ['avatar-young-man', 'avatar-teen-girl-hijab', 'avatar-boy', 'avatar-little-girl', 'avatar-teen-boy', 'avatar-girl-khimar', 'avatar-father', 'avatar-mother', 'avatar-malaysian-woman', 'avatar-revert-woman', 'avatar-elderly-man', 'avatar-teacher-woman']
const EV = 'iqra-student'
export const studentChanged = () => window.dispatchEvent(new Event(EV))

export function useStudent() {
  const [s, setS] = useState(sb ? undefined : null) // undefined = loading
  useEffect(() => {
    if (!sb) return
    const f = () => getProfile().then(setS)
    f(); window.addEventListener(EV, f)
    const sub = sb.auth.onAuthStateChange(() => f()).data.subscription
    return () => { window.removeEventListener(EV, f); sub.unsubscribe() }
  }, [])
  return s
}
