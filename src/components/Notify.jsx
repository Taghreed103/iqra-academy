// Shared notification item (same look as the Figma "Notification Item" component)
import { Link } from 'react-router'
import { usePrefs } from '../lib/prefs'
import { img, teachers, plans } from '../lib/data'

export const isPayment = (r) => r.type === 'order'
export function useNotifText() {
  const { L, isAr } = usePrefs()
  const T = (id) => L(teachers.find((t) => t.id === id)?.name || { ar: '', en: '' })
  const ago = (at) => {
    const d = new Date(at), m = Math.max(1, Math.round((Date.now() - d) / 60000))
    if (m < 60) return L({ ar: `منذ ${m} دقيقة`, en: `${m} min ago` })
    if (m < 60 * 24 && d.toDateString() === new Date().toDateString()) return L({ ar: `منذ ${Math.round(m / 60)} ساعة`, en: `${Math.round(m / 60)} h ago` })
    return d.toLocaleString(isAr ? 'ar-EG' : 'en-GB', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
  }
  const title = (r) => isPayment(r) ? (r.status === 'paid' ? L({ ar: `تم الدفع · ${r.total} ج`, en: `Payment received · ${r.total} EGP` }) : L({ ar: `طلب اشتراك · ${r.total} ج`, en: `New order · ${r.total} EGP` })) : L({ ar: 'حجز جديد', en: 'New booking' })
  const body = (r) => isPayment(r)
    ? `${r.name} · ${L(plans.find((p) => p.id === r.plan)?.name || { ar: '', en: '' })} · ${T(r.teacher)}${r.coupon ? ` · ${r.coupon}` : ''}`
    : `${r.name} · ${T(r.teacher)}${r.slot ? ` · ${r.slot.split('|')[isAr ? 0 : 1] || r.slot}` : ''} · ${L({ ar: 'واتساب', en: 'WhatsApp' })} ${r.phone}`
  return { ago, title, body }
}
export function NotifItem({ r, unread, to, onClick, big }) {
  const { ago, title, body } = useNotifText()
  const icon = isPayment(r) ? '3d-wallet' : r.type === 'trial' && r.who === 'me' ? '3d-badge' : '3d-calendar'
  return (
    <Link to={to} onClick={onClick} className={`flex items-start gap-3 px-4 ${big ? 'py-5' : 'py-3'} transition-colors ${unread ? 'bg-brand-100/60 dark:bg-[#0A2A1E]' : ''} hover:bg-white hover:shadow-sm dark:hover:bg-[#1F2937] focus-visible:bg-white`}>
      <img src={img(icon)} alt="" width="40" height="40" className="size-10 shrink-0 rounded-full bg-brand-100 p-1 dark:bg-[#012E1F]" />
      <span className="min-w-0 flex-1 text-start"><b className="block text-[13px]">{title(r)}</b><span className="muted block text-xs"><bdi>{body(r)}</bdi></span><span className="text-[11px] font-bold text-[var(--link)]">{ago(r.created_at)}</span></span>
      {unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-red-600" aria-label="unread" />}
    </Link>
  )
}
