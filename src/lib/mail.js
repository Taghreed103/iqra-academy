// Sends a free-trial request to the academy inbox through Web3Forms.
// This access key is public by design: it can only deliver mail to the inbox it was created for.
const ACCESS_KEY = '7b4da2fe-09f3-4115-a865-129b6fed7783'

export async function mailTrial({ ref, name, phone, email, path, teacher, lang }) {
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
