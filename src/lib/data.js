export const img = (n) => `./img/${n}.webp`

export const teachers = [
  { id: 'ahmed', photo: 'avatar-sheikh', rating: 4.9, reviews: 186, students: 540, years: 12, price: 150,
    name: { ar: 'الشيخ أحمد محمود', en: 'Sheikh Ahmed Mahmoud' }, role: { ar: 'المشرف العلمي · حفظ وتجويد', en: 'Academic supervisor · Hifz & Tajweed' },
    bio: { ar: 'حافظ للقرآن الكريم ومجاز برواية حفص عن عاصم بالسند المتصل. بيدرّس الأطفال والكبار من 12 سنة، وبيهتم بالتجويد العملي والمراجعة اليومية.', en: 'Hafiz with a connected-sanad Ijazah in Hafs. Teaching kids and adults for 12 years with a focus on practical Tajweed and daily revision.' },
    tags: ['hifz', 'tajweed', 'ijazah'], gender: 'm' },
  { id: 'fatma', photo: 'avatar-sheikha', rating: 4.9, reviews: 142, students: 410, years: 15, price: 220,
    name: { ar: 'الشيخة فاطمة علي', en: 'Sheikha Fatma Ali' }, role: { ar: 'القراءات العشر · إجازات', en: "Ten Qira'at · Ijazah" },
    bio: { ar: 'مجازة في القراءات العشر، ومتخصصة في إقراء النساء والبنات حتى الحصول على الإجازة.', en: "Certified in the Ten Qira'at, specialized in guiding women and girls to their Ijazah." },
    tags: ['ijazah', 'tajweed'], gender: 'f' },
  { id: 'mariam', photo: 'avatar-teacher-woman', rating: 4.8, reviews: 97, students: 260, years: 8, price: 130,
    name: { ar: 'أ. مريم حسن', en: 'Ms. Mariam Hassan' }, role: { ar: 'تحفيظ أطفال · نور البيان', en: 'Kids Hifz · Nour Al-Bayan' },
    bio: { ar: 'بتعلّم الأطفال من 5 سنين بأسلوب ممتع وتفاعلي، مع خطة أسبوعية وتقرير لولي الأمر.', en: 'Teaches kids from age 5 in a fun, interactive way with a weekly plan and parent reports.' },
    tags: ['kids', 'hifz'], gender: 'f' },
  { id: 'mohamed', photo: 'avatar-young-man', rating: 4.7, reviews: 88, students: 230, years: 6, price: 140,
    name: { ar: 'أ. محمد سالم', en: 'Mr. Mohamed Salem' }, role: { ar: 'تجويد للكبار · غير الناطقين', en: 'Adult Tajweed · Non-Arabic speakers' },
    bio: { ar: 'بيشرح بالعربي والإنجليزي، ومتخصص في تصحيح التلاوة للكبار وغير الناطقين بالعربية.', en: 'Teaches in Arabic and English, specialized in recitation correction for adults and non-Arabic speakers.' },
    tags: ['tajweed', 'arabic'], gender: 'm' },
  { id: 'youssef', photo: 'avatar-elderly-man', rating: 4.9, reviews: 120, students: 380, years: 20, price: 200,
    name: { ar: 'الشيخ يوسف كامل', en: 'Sheikh Youssef Kamel' }, role: { ar: 'إجازة بالسند · متون', en: 'Ijazah · Classical texts' },
    bio: { ar: 'خبرة 20 سنة في الإقراء وتدريس متن الجزرية وتحفة الأطفال.', en: '20 years teaching recitation, Al-Jazariyyah and Tuhfat Al-Atfal.' },
    tags: ['ijazah'], gender: 'm' },
  { id: 'hoda', photo: 'avatar-revert-woman', rating: 4.8, reviews: 76, students: 190, years: 9, price: 140,
    name: { ar: 'أ. هدى إبراهيم', en: 'Ms. Hoda Ibrahim' }, role: { ar: 'عربي للمسلمين الجدد', en: 'Arabic for new Muslims' },
    bio: { ar: 'بتساعد المسلمين الجدد يقرأوا القرآن من الصفر بالنورانية.', en: 'Helps new Muslims read the Quran from scratch with Noorania.' },
    tags: ['arabic', 'kids'], gender: 'f' },
]

export const paths = [
  { id: 'hifz', image: 'path-hifz', title: { ar: 'حفظ القرآن', en: 'Quran Memorization' }, desc: { ar: 'خطة حفظ ومراجعة يومية مع تقرير لولي الأمر.', en: 'Daily memorization & revision plan with parent reports.' }, tag: { ar: 'أطفال وكبار', en: 'Kids & adults' } },
  { id: 'tajweed', image: 'path-tajweed', title: { ar: 'التجويد وتصحيح التلاوة', en: 'Tajweed & Recitation' }, desc: { ar: 'أحكام التلاوة بالتطبيق العملي وتصحيح مباشر.', en: 'Tajweed rules in practice with live correction.' }, tag: { ar: 'كل الأعمار', en: 'All ages' } },
  { id: 'ijazah', image: 'path-ijazah', title: { ar: 'الإجازة بالسند', en: 'Ijazah with Sanad' }, desc: { ar: 'قراءة كاملة على شيخ مجاز وشهادة معتمدة.', en: 'Full recitation to a certified sheikh, accredited certificate.' }, tag: { ar: 'متقدم', en: 'Advanced' } },
  { id: 'kids', image: 'path-kids', title: { ar: 'تعليم الأطفال', en: 'Kids Program' }, desc: { ar: 'النورانية ونور البيان بأسلوب ممتع وتفاعلي.', en: 'Noorania & Nour Al-Bayan, fun and interactive.' }, tag: { ar: 'من 5 سنين', en: 'Age 5+' } },
  { id: 'arabic', image: 'path-arabic', title: { ar: 'لغير الناطقين بالعربية', en: 'Non-Arabic Speakers' }, desc: { ar: 'شرح بالإنجليزي وتدريب على النطق الصحيح.', en: 'Taught in English with pronunciation practice.' }, tag: { ar: 'English', en: 'English' } },
  { id: 'revision', image: 'path-revision', title: { ar: 'المراجعة والتثبيت', en: 'Revision & Retention' }, desc: { ar: 'تثبيت المحفوظ بخطة مراجعة ذكية.', en: 'Lock in what you memorized with a smart revision plan.' }, tag: { ar: 'للحفاظ', en: 'For huffaz' } },
]

export const plans = [
  { id: 'basic', sessions: 4, price: 320, name: { ar: 'الأساسية', en: 'Basic' } },
  { id: 'standard', sessions: 8, price: 600, name: { ar: 'المتوسطة', en: 'Standard' }, popular: true },
  { id: 'intensive', sessions: 12, price: 850, name: { ar: 'المكثفة', en: 'Intensive' } },
]

export const testimonials = [
  { photo: 'avatar-mother', name: { ar: 'أم يوسف · مصر', en: 'Umm Youssef · Egypt' }, text: { ar: 'ابني بقى بيستنى الحصة بنفسه، وحفظ جزء عمّ في 3 شهور.', en: 'My son now looks forward to every session and memorized Juz\' Amma in 3 months.' } },
  { photo: 'avatar-father', name: { ar: 'أبو سارة · السعودية', en: 'Abu Sara · Saudi Arabia' }, text: { ar: 'التقرير بعد كل حصة بيطمّني إنها ماشية صح.', en: 'The report after every session reassures me she\'s on track.' } },
  { photo: 'avatar-malaysian-woman', name: { ar: 'عائشة · ماليزيا', en: 'Aisha · Malaysia' }, text: { ar: 'الشرح بالإنجليزي خلاني أفهم أحكام التجويد لأول مرة.', en: 'English explanations helped me understand Tajweed for the first time.' } },
  { photo: 'avatar-revert-woman', name: { ar: 'سارة · بريطانيا', en: 'Sarah · UK' }, text: { ar: 'كمسلمة جديدة، بدأت من الصفر ودلوقتي بقرأ سورة الملك.', en: 'As a new Muslim I started from zero and now I recite Surah Al-Mulk.' } },
  { photo: 'avatar-teen-girl-hijab', name: { ar: 'مريم · الإمارات', en: 'Mariam · UAE' }, text: { ar: 'المعلمة صبورة جدًا والمواعيد مرنة مع المدرسة.', en: 'The teacher is so patient and the schedule fits around school.' } },
]

export const faqs = [
  { q: { ar: 'هل أول حصة مجانية؟', en: 'Is the first session free?' }, a: { ar: 'أيوه، أول حصة تجريبية 20 دقيقة مجانًا مع أي معلم تختاره.', en: 'Yes, your first 20-minute trial is free with any teacher you choose.' } },
  { q: { ar: 'إزاي بيوصلني لينك الحصة؟', en: 'How do I get the session link?' }, a: { ar: 'بعد تأكيد الحجز المعلم بيضيفك لجروب واتساب ويبعت اللينك قبل الحصة بساعة.', en: 'After booking, the teacher adds you to a WhatsApp group and sends the link an hour before.' } },
  { q: { ar: 'أقدر ألغي أو أغيّر الميعاد؟', en: 'Can I cancel or reschedule?' }, a: { ar: 'أيوه، مجانًا قبل الحصة بـ 12 ساعة.', en: 'Yes, free of charge up to 12 hours before.' } },
  { q: { ar: 'هل في معلمات للبنات والأطفال؟', en: 'Are there female teachers?' }, a: { ar: 'أيوه، عندنا معلمات مجازات ومتخصصات في تحفيظ الأطفال والبنات.', en: 'Yes, we have certified female teachers specialized in kids and girls.' } },
  { q: { ar: 'إيه طرق الدفع المتاحة؟', en: 'What payment methods do you accept?' }, a: { ar: 'بطاقة ائتمان، فوري، فودافون كاش وإنستاباي.', en: 'Credit card, Fawry, Vodafone Cash and InstaPay.' } },
]

export const slots = ['السبت 5:00 م|Sat 5:00 PM', 'الأحد 7:00 م|Sun 7:00 PM', 'الإثنين 6:00 م|Mon 6:00 PM', 'الثلاثاء 8:00 م|Tue 8:00 PM', 'الأربعاء 5:00 م|Wed 5:00 PM', 'الخميس 7:30 م|Thu 7:30 PM']
