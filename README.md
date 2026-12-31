<div align="center">

# 🕌 Iqra Academy · أكاديمية اقرأ

**A bilingual platform for booking online Quran lessons with verified teachers.**

🌐 [Live demo](https://iqra-academy-one.vercel.app) · 🎨 [UX/UI case study on Behance](https://www.behance.net/gallery/259383757/-Iqra-Academy-UXUI-Case-Study)

</div>

> **Demo data:** the teacher ratings (such as 4.9), review counts (such as 186) and student numbers on the site are sample data, not real ones. Payment is in test mode, so no real money is charged.

## 📸 Screenshots

![Iqra Academy home page](docs/screenshots/home.jpg)

| All 114 surahs | Read a surah | Listen to a surah |
| :---: | :---: | :---: |
| ![Quran page with search and filter](docs/screenshots/quran.jpg) | ![Surah text with numbered ayahs and text size buttons](docs/screenshots/surah.jpg) | ![Recitation player and reciter card](docs/screenshots/listen.jpg) |

**On a phone:** home, the dropdown menu, reading and listening

![Four phone screens of Iqra Academy](docs/screenshots/mobile.jpg)

## 🎯 The problem

Finding a trusted Quran teacher online is slow and risky, especially for busy parents, adults who start late and non-Arabic speakers.

- Teachers are found through Facebook and WhatsApp groups, with no way to verify an Ijazah.
- Prices and schedules are unclear until you ask, and payment happens in chats.
- Parents can't follow their child's progress.

## 💡 The solution

One website where anyone can find a teacher, book a time and pay.

- 👩‍🏫 Teacher profiles with filters by path, age, gender, language and price
- 📅 Booking calendar, clear packages and a free trial session
- 📖 A full Quran page: read every surah or listen to it with 13 reciters
- 🎯 "My journey": continue where you stopped, a daily goal in minutes, days in a row, a 114-surah memorisation map and a certificate you can save and share
- 🧭 A 5-question placement quiz that suggests a path and opens the free session form with it
- 📝 Session reports: the admin writes them, the student sees them, and they can be sent on WhatsApp
- ❤️ Student accounts with saved recitations, bookings and notifications
- 🛠️ Admin dashboard for bookings and orders
- 🌍 Arabic (RTL) and English (LTR), in light and dark mode
- 📱 Responsive on phones, tablets and desktops, with one compact menu on small screens

## 🔍 Design process

| Stage | Output |
| --- | --- |
| Empathize | About 5 user interviews (34 questions), a stakeholder interview, behaviour observation |
| Define | 3 proto-personas, journey map, MoSCoW priorities |
| Ideate | 35+ wireframes, booking flow, 8 unhappy-path states |
| Design | 44 unique screens × 2 languages (AR/EN) × 2 themes (light/dark) = 176 screens |
| Test | 6 people tried the live site; I observed 2 of them booking, then made the changes below |

Built on **KYAN**, my own design system, themed for Iqra: 83 components and 195 variants.

## 🔄 What changed after testing

**Two booking flows, not one:** the first build sent the free trial button to payment. I caught it and split it in two:

- 🎁 **Free trial:** one short form (name, WhatsApp, email). The request reaches the academy by email, then we agree on a time on WhatsApp. No payment.
- 💳 **Paid booking after the trial:** path, teacher and time, then checkout (payment is in test mode).

**A full teachers page:** filters (Hifz, Tajweed, Ijazah, kids, non-Arabic speakers) and a profile for each teacher.

**What they asked for:** the Quran itself, inside the site. So I designed and built a full Quran page, next to Home in the navigation:

- 📖 All 114 surahs, to read or to listen to
- 🔎 Search by name or number, and a Meccan/Medinan filter
- 🏷️ Surah details: Meccan or Medinan, number of ayahs, juz and page
- 🎙️ A reciter picker, grouped by country
- 🔠 **A+ / A−** buttons to change the text size, for older readers and children who need larger text
- 🌗 Clear text contrast on light and dark backgrounds
- 📱 A layout that works on a phone, so it can be used like a mobile app

## 🧰 Tech stack

React 19 · Vite 8 · Tailwind CSS 4 · Motion · React Router · Supabase

## 🚀 Run locally

```bash
git clone https://github.com/Taghreed103/iqra-academy.git
cd iqra-academy
npm install
npm run dev
```

The site runs in demo mode without a database. To connect Supabase, create a `.env.local` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then follow [`supabase/SETUP-AR.md`](supabase/SETUP-AR.md).

## ♿ Accessibility and performance

Semantic landmarks, skip link, keyboard focus, reduced-motion support, WebP images, lazy loading and code-split pages.

## 👩‍💻 Author

**Taghreed Said**, Product Designer · [Portfolio](https://taghreed-said.vercel.app) · [LinkedIn](https://www.linkedin.com/in/taghreed-said) · [Behance](https://www.behance.net/taghreedSaid)
