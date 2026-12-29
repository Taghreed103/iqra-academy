<div align="center">

# 🕌 Iqra Academy · أكاديمية اقرأ

**A bilingual platform for booking online Quran lessons with verified teachers.**

🌐 [Live demo](https://iqra-academy-one.vercel.app) · 🎨 [UX/UI case study on Behance](https://www.behance.net/gallery/259383757/-Iqra-Academy-UXUI-Case-Study)

</div>

## 🎯 The problem

Finding a trusted Quran teacher online is slow and risky, especially for busy parents, adults who start late and non-Arabic speakers.

- Teachers are found through Facebook and WhatsApp groups, with no way to verify an Ijazah.
- Prices and schedules are unclear until you ask, and payment happens in chats.
- Parents can't follow their child's progress.

## 💡 The solution

One website where anyone can find a teacher, book a time and pay.

- 👩‍🏫 Teacher profiles with filters by path, age, gender, language and price
- 📅 Booking calendar, clear packages and a free trial session
- 📖 Full Quran text and a recitation player with 13 reciters
- ❤️ Student accounts with saved recitations, bookings and notifications
- 🛠️ Admin dashboard for bookings and orders
- 🌍 Arabic (RTL) and English (LTR), in light and dark mode

## 🔍 Design process

| Stage | Output |
| --- | --- |
| Empathize | Stakeholder interview, 34 interview questions, behaviour observation |
| Define | 3 proto-personas, journey map, MoSCoW priorities |
| Ideate | 35+ wireframes, booking flow, 8 unhappy-path states |
| Design | 44 unique screens, each in AR/EN and light/dark (176 in total) |
| Test | Usability sessions on the prototype, then fixes to contrast, spacing, RTL details and booking steps |

Built on **KYAN**, my own design system, themed for Iqra: 83 components and 195 variants.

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
