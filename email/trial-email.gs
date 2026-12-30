/**
 * Iqra Academy: free-trial email.
 * Runs in the academy's own Google account (script.google.com → Deploy → Web app).
 * It can only send to the address in TO, never to an address that comes from the form.
 */
const TO = 'engtaghreedsaid@gmail.com';
const SITE = 'https://iqra-academy-one.vercel.app';
const MAX_PER_HOUR = 30;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const c = (v, n) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);
    const r = { ref: c(d.ref, 20), name: c(d.name, 80), phone: c(d.phone, 24), email: c(d.email, 120), path: c(d.path, 60), teacher: c(d.teacher, 60), lang: d.lang === 'en' ? 'en' : 'ar' };
    if (r.name.length < 2 || r.phone.replace(/\D/g, '').length < 8) return reply_({ success: false });
    if (r.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(r.email)) r.email = '';

    const cache = CacheService.getScriptCache();
    const hour = 'n' + Math.floor(Date.now() / 36e5);
    const count = Number(cache.get(hour) || 0);
    if (count >= MAX_PER_HOUR) return reply_({ success: false });
    cache.put(hour, String(count + 1), 3600);

    const mail = {
      to: TO, name: 'أكاديمية اقرأ',
      subject: 'حصة مجانية جديدة: ' + r.name + ' · ' + r.path,
      body: ['طلب حصة مجانية جديد', 'الاسم: ' + r.name, 'واتساب: ' + r.phone, 'الإيميل: ' + (r.email || 'مش مكتوب'), 'عايز يتعلم: ' + r.path, 'رقم الطلب: ' + r.ref].join('\n'),
      htmlBody: template_(r, Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy/MM/dd · HH:mm')),
    };
    if (r.email) mail.replyTo = r.email;
    MailApp.sendEmail(mail);
    return reply_({ success: true });
  } catch (err) { return reply_({ success: false }); }
}

function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function template_(r, when) {
  const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const digits = r.phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=1\d{9}$)/, '20');
  const hello = r.lang === 'en'
    ? 'Assalamu alaikum ' + r.name + ', this is Iqra Academy. We received your free session request (' + r.ref + '). What day and time suit you?'
    : 'السلام عليكم ' + r.name + '، معاك أكاديمية اقرأ. وصلنا طلب الحصة المجانية (' + r.ref + '). إيه اليوم والميعاد اللي يناسبك؟';
  const wa = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(hello);
  const F = "font-family:'Segoe UI',Tahoma,Arial,sans-serif;";
  const row = (label, value, ltr) => '<tr><td style="' + F + 'padding:14px 0;border-bottom:1px solid #D7F2E4;font-size:14px;color:#4B5B54;width:38%;text-align:right;vertical-align:top">' + label + '</td><td style="' + F + 'padding:14px 0;border-bottom:1px solid #D7F2E4;font-size:16px;font-weight:bold;color:#0B1F17;text-align:right;word-break:break-word">' + (ltr ? '<span dir="ltr">' + value + '</span>' : value) + '</td></tr>';
  return '<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#F0FDF4">'
    + '<div style="display:none;max-height:0;overflow:hidden">' + x(r.name) + ' عايز يبدأ ' + x(r.path) + '. واتساب ' + x(r.phone) + '</div>'
    + '<table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDF4"><tr><td align="center" style="padding:28px 12px">'
    + '<table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #D7F2E4">'
    + '<tr><td style="background:#00291D;padding:20px 28px"><table role="presentation" dir="rtl" cellpadding="0" cellspacing="0"><tr><td><img src="' + SITE + '/email/3d-mushaf.png" width="48" height="48" alt="" style="display:block;border:0"></td><td style="' + F + 'padding-right:12px;text-align:right"><div style="font-size:19px;font-weight:bold;color:#FFFFFF">أكاديمية اقرأ</div><div style="font-size:11px;letter-spacing:2px;color:#FFA100">IQRA ACADEMY</div></td></tr></table></td></tr>'
    + '<tr><td style="background:#FFA100;height:4px;line-height:4px;font-size:0">&nbsp;</td></tr>'
    + '<tr><td style="padding:30px 28px 6px"><table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0"><tr><td style="' + F + 'text-align:right"><div style="font-size:14px;font-weight:bold;color:#B54708">طلب حصة مجانية جديد</div><div style="font-size:26px;line-height:1.4;font-weight:bold;color:#0B1F17;padding-top:4px">' + x(r.name) + '</div><div style="font-size:15px;color:#4B5B54;padding-top:4px">مستني رسالة منك عشان تحددوا الميعاد.</div></td><td width="92" style="text-align:left;vertical-align:top"><img src="' + SITE + '/email/3d-calendar.png" width="84" alt="" style="display:block;border:0"></td></tr></table></td></tr>'
    + '<tr><td style="padding:12px 28px 4px"><table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0">'
    + row('عايز يتعلم', x(r.path)) + row('رقم الواتساب', x(r.phone), true)
    + row('الإيميل', r.email ? '<a href="mailto:' + x(r.email) + '" style="color:#006643">' + x(r.email) + '</a>' : 'مش مكتوب', !!r.email)
    + (r.teacher ? row('المعلم', x(r.teacher)) : '') + row('لغة الموقع', r.lang === 'en' ? 'إنجليزي' : 'عربي')
    + '</table></td></tr>'
    + '<tr><td style="padding:24px 28px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#B54708;border-radius:12px"><a href="' + x(wa) + '" style="' + F + 'display:block;padding:16px;font-size:17px;font-weight:bold;color:#FFFFFF;text-decoration:none">كلّمه على واتساب</a></td></tr></table><div style="' + F + 'font-size:13px;color:#4B5B54;text-align:center;padding-top:10px">الزرار بيفتح المحادثة ورسالة الترحيب مكتوبة جاهزة.</div></td></tr>'
    + '<tr><td style="' + F + 'padding:18px 28px 26px;font-size:13px;color:#4B5B54;text-align:center">رقم الطلب <b dir="ltr" style="color:#0B1F17">' + x(r.ref) + '</b> &nbsp;·&nbsp; <span dir="ltr">' + when + '</span><br><a href="' + SITE + '/#/admin" style="color:#006643;font-weight:bold;line-height:2.2">افتح لوحة الطلبات</a></td></tr>'
    + '</table></td></tr></table></body></html>';
}
