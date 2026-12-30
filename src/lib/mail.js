// Delivers a free-trial request to the academy inbox.
// 1) The designed email, sent by a Google Apps Script in the academy's account (email/trial-email.gs).
// 2) If that fails, a plain email through Web3Forms, so a request is never lost.
// Both are public by design: each one can only send to the academy's own inbox.
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzB--ONw9eKPgJn6vUzjzLGdhzgNL3IU_ttNWxjQirZ2m7v3kGN5jGeQ0xOItO3aJe4GQ/exec'
const ACCESS_KEY = '7b4da2fe-09f3-4115-a865-129b6fed7783'

async function designed(data) {
  if (!SCRIPT_URL) return false
  try {
    // text/plain keeps this a simple request (Apps Script does not answer CORS preflights)
    const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: AbortSignal.timeout(20000) })
    return (await res.json()).success === true
  } catch { return false }
}

async function plain({ ref, name, phone, email, path, teacher, lang }) {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=1\d{9}$)/, '20')
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        from_name: 'Iqra Academy · أكاديمية اقرأ',
        subject: `حصة مجانية جديدة: ${name} (${ref})`,
        ...(email ? { replyto: email } : {}),
        'الاسم': name,
        'واتساب': phone,
        'افتح المحادثة': `https://wa.me/${digits}`,
        'الإيميل': email || 'مش مكتوب',
        'عايز يتعلم': path,
        ...(teacher ? { 'المعلم': teacher } : {}),
        'رقم الطلب': ref,
        'لغة الموقع': lang === 'ar' ? 'عربي' : 'English',
      }),
    })
    return !!(await res.json()).success
  } catch { return false }
}

export const mailTrial = async (data) => (await designed(data)) || plain(data)
