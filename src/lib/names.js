// Show a student's name in the language of the page. Names are usually typed in Arabic, so in English
// we use the spelling the student saved in Settings, or else suggest one from the Arabic name.
const COMMON = {
  تغريد: 'Taghreed', سعيد: 'Said', محمد: 'Mohamed', احمد: 'Ahmed', محمود: 'Mahmoud', مصطفي: 'Mostafa', علي: 'Ali', عمر: 'Omar', عمرو: 'Amr', عثمان: 'Othman', حسن: 'Hassan', حسين: 'Hussein', ابراهيم: 'Ibrahim', اسماعيل: 'Ismail', يوسف: 'Youssef', يحيي: 'Yahya', موسي: 'Moussa', عيسي: 'Eissa', ادم: 'Adam', نوح: 'Nouh', خالد: 'Khaled', طارق: 'Tarek', هشام: 'Hesham', عصام: 'Essam', كريم: 'Karim', ياسر: 'Yasser', ياسين: 'Yassin', حمزه: 'Hamza', زياد: 'Ziad', سيف: 'Seif', سيد: 'Sayed', السيد: 'Elsayed', صلاح: 'Salah', سامي: 'Sami', سمير: 'Samir', ماجد: 'Maged', وليد: 'Walid', وائل: 'Wael', ايمن: 'Ayman', امير: 'Amir', انس: 'Anas', بلال: 'Belal', جمال: 'Gamal', رامي: 'Ramy', شريف: 'Sherif', فارس: 'Fares', معاذ: 'Moaz', مروان: 'Marwan', هاني: 'Hany', اسلام: 'Islam', اشرف: 'Ashraf', عادل: 'Adel', فتحي: 'Fathy', فاروق: 'Farouk', نبيل: 'Nabil',
  فاطمه: 'Fatma', عائشه: 'Aisha', خديجه: 'Khadija', زينب: 'Zeinab', مريم: 'Mariam', مني: 'Mona', نور: 'Nour', نورا: 'Noura', نورهان: 'Nourhan', ساره: 'Sara', سلمي: 'Salma', اسماء: 'Asmaa', ايمان: 'Eman', اميره: 'Amira', امينه: 'Amina', امل: 'Amal', ايه: 'Aya', الاء: 'Alaa', اسراء: 'Esraa', بسمه: 'Basma', جني: 'Jana', حبيبه: 'Habiba', حنان: 'Hanan', دعاء: 'Doaa', دينا: 'Dina', رحمه: 'Rahma', رنا: 'Rana', ريم: 'Reem', شيماء: 'Shaimaa', شهد: 'Shahd', ليلي: 'Laila', ملك: 'Malak', منه: 'Menna', مروه: 'Marwa', ندي: 'Nada', هبه: 'Heba', هدي: 'Hoda', هاجر: 'Hagar', هند: 'Hend', ياسمين: 'Yasmin', يمني: 'Yomna', رضوي: 'Radwa', روان: 'Rawan', ام: 'Om', ابو: 'Abu', عبد: 'Abd', الله: 'Allah', عبدالله: 'Abdullah', عبدالرحمن: 'Abdelrahman', الرحمن: 'Elrahman',
}
const LETTERS = { ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'g', ح: 'h', خ: 'kh', د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'o', ي: 'i', ء: '', ئ: 'e', ؤ: 'o' }
const norm = (w) => w.normalize('NFC').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1)
const word = (w) => {
  const n = norm(w)
  if (COMMON[n]) return COMMON[n]
  if (/^ال../.test(n)) return 'El' + (COMMON[n.slice(2)] || word(n.slice(2))).toLowerCase()
  if (/^عبدال./.test(n)) return 'Abdel' + word(n.slice(5)).toLowerCase()
  const letters = [...n.replace(/ه$/, 'ا')].map((c) => LETTERS[c] ?? c)
  // Arabic does not write short vowels: put an "a" between two consonants so the word can be read
  return cap(letters.reduce((out, l) => out + (/[^aeiou]$/.test(out) && /^[^aeiou]/.test(l) ? 'a' : '') + l, ''))
}

export const hasArabic = (s) => /[\u0600-\u06FF]/.test(s || '')
export const toEnglishName = (s) => (s || '').trim().split(/\s+/).map((w) => (hasArabic(w) ? word(w) : w)).join(' ')
export const displayName = (me, isAr) => isAr ? me?.name || '' : me?.name_en || toEnglishName(me?.name)
