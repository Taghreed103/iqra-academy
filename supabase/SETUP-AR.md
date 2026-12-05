# تشغيل قاعدة البيانات (Supabase) لأكاديمية اقرأ

خطة Supabase المجانية كافية للمشروع ده.

## 1) إنشاء المشروع
1. ادخلي على supabase.com وسجلي دخول.
2. New project ← اكتبي الاسم `iqra-academy` واختاري كلمة سر قوية، والـ Region الأقرب ليكي (مثلًا Frankfurt).

## 2) إنشاء الجداول والصلاحيات
1. من القائمة الجانبية: SQL Editor ← New query.
2. انسخي كل اللي في ملف `supabase/schema.sql` والصقيه، ودوسي Run.
3. هيتعمل 3 جداول:
   - `requests`: كل الحجوزات والطلبات.
   - `visits`: الزيارات، من غير أي بيانات شخصية.
   - `admins`: الأدمن.

## 3) حساب الأدمن (إنتِ بس)
1. Authentication ← Users ← Add user ← Create new user، واكتبي إيميلك وكلمة سر، وعلّمي Auto Confirm.
2. ارجعي SQL Editor وشغّلي السطر ده بعد ما تغيّري الإيميل:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR-EMAIL@example.com';
   ```
3. من Authentication ← Sign In / Providers اقفلي **Allow new users to sign up**، عشان محدش يعمل حساب غيرك.

## 4) ربط الموقع
1. Supabase ← Project Settings ← API، وانسخي **Project URL** و **anon public key**.
2. Vercel ← المشروع ← Settings ← Environment Variables، وضيفي:
   - `VITE_SUPABASE_URL` = الـ Project URL
   - `VITE_SUPABASE_ANON_KEY` = الـ anon key
3. Deployments ← آخر نشر ← Redeploy.

## 5) الاستخدام
- لوحة التحكم: `https://iqra-academy-one.vercel.app/#/admin` بإيميلك وكلمة السر.
- كل حجز بيوصل لوحده، ومعاه الاسم ورقم الواتساب والمعلم والميعاد.
- **أزرار كل طلب:** واتساب، تعديل، حذف.
- **فوق الجدول:** فلتر للنهارده أو الكل، وبحث، وتصدير Excel (CSV).
- **الإحصائيات:** زوار النهارده، والحجوزات، والإيراد.

## ليه ده آمن؟
- الـ anon key عام، وده طبيعي. اللي بيحمي البيانات هو **Row Level Security** المكتوب في `schema.sql`:
  - الزائر يقدر **يضيف** حجز بس، ومش يقدر يقرا أي حاجة.
  - **القراءة والتعديل والحذف** للمستخدمين اللي في جدول `admins` بس.
- الطالب بيتابع طلبه برقم الطلب **ورقم موبايله مع بعض**، ومش بيقدر يشوف طلبات حد تاني.
- ما تحطيش الـ `service_role` key في الموقع أبدًا.
