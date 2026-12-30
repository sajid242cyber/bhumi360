<div align="center">

# 🌿 BHUMI360

### আপনার জমি, আপনার তথ্য, আপনার নিয়ন্ত্রণ।

**বাংলাদেশের জমির তথ্য, নথি ও প্রাথমিক ঝুঁকি পর্যবেক্ষণ — এক জায়গায়, সহজ বাংলায়।**

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB%20%2B%20Storage-3ecf8e?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel&logoColor=white)

</div>

---

## 📖 পরিচিতি

BHUMI360 বাংলাদেশের সাধারণ মানুষের জন্য তৈরি একটি LandTech ওয়েব অ্যাপ। জমির তথ্য (জেলা, উপজেলা, মৌজা, JL, খতিয়ান, দাগ, পরিমাণ), দলিল/খতিয়ান/নামজারি/খাজনার নথি, AI দিয়ে নথি থেকে খসড়া তথ্য পড়া, নিয়মভিত্তিক ঝুঁকি পর্যবেক্ষণ, বাংলা AI সহকারী ও জমির হিসাব — সব এক অ্যাকাউন্টে, private ও নিরাপদে।

> ⚠️ **BHUMI360 কোনো সরকারি প্ল্যাটফর্ম নয়।** এটি মালিকানার আইনি যাচাই, দলিল প্রত্যয়ন, জালিয়াতি প্রমাণ বা বিরোধমুক্ত থাকার নিশ্চয়তা দেয় না। AI ও ঝুঁকি বিশ্লেষণের ফলাফল প্রাথমিক পর্যবেক্ষণ মাত্র। সরকারি সেবার জন্য [land.gov.bd](https://land.gov.bd/) দেখুন। ভূমি হটলাইন: **১৬১২২**।

## ✨ Features

| Feature | বিবরণ |
|---|---|
| 🏠 Landing Page | বাংলা-first পরিচিতি, feature ও ধাপে ধাপে নির্দেশনা |
| 🔐 Auth | Email + password registration/login (confirmation link ছাড়াই সরাসরি dashboard) |
| 📊 Dashboard | মোট জমি, পরিমাণ, নথি ও সম্ভাব্য সমস্যার সারসংক্ষেপ |
| 🗺️ আমার জমি | জমি যোগ/সম্পাদনা/মুছা, খোঁজা, সংযুক্ত নথি |
| 🤖 AI নথি স্ক্যানার | ছবি/PDF থেকে মালিক, খতিয়ান, দাগ, পরিমাণের খসড়া তথ্য (যাচাই করে সংরক্ষণ) |
| 🔒 ডিজিটাল লকার | Private storage, signed URL দিয়ে preview/download |
| ⚠️ ঝুঁকি বিশ্লেষণ | নাম/খতিয়ান/দাগ/পরিমাণের অমিল, অনুপস্থিত নথি — নিয়মভিত্তিক |
| 💬 বাংলা AI সহকারী | নামজারি, খতিয়ান, খাজনা নিয়ে সহজ বাংলায় উত্তর, সরকারি সূত্রসহ |
| 🧮 জমির হিসাব | শতাংশ ↔ কাঠা ↔ বিঘা ↔ একর ↔ বর্গফুট |
| ⚙️ সেটিংস | প্রোফাইল, পাসওয়ার্ড পরিবর্তন, অ্যাকাউন্ট মোছা, privacy/terms/contact |

## 🖼️ Screenshots

<!-- এখানে app-এর screenshot যোগ করুন, যেমন: -->
<!-- ![Dashboard](docs/screenshots/dashboard.png) -->

_Screenshot শীঘ্রই যোগ করা হবে।_

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript + Vite, Lucide icons, Hind Siliguri font
- **Backend:** Supabase (Auth, PostgreSQL + Row Level Security, private Storage bucket)
- **AI:** Vercel serverless functions (`/api/assistant`, `/api/extract`) + Google Gemini (server-only API key)
- **Hosting:** Vercel

## 🚀 Local Setup

```bash
git clone https://github.com/sajid242cyber/bhumi360.git
cd bhumi360
npm install
cp .env.example .env   # নিজের মান বসান
npm run dev
```

## 🔑 Environment Variables

| Variable | কোথায় | বিবরণ |
|---|---|---|
| `VITE_SUPABASE_URL` | Frontend + Vercel | Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend + Vercel | Supabase publishable (anon) key — **কখনো service_role নয়** |
| `GEMINI_API_KEY` | শুধু Vercel server | AI-এর জন্য; frontend-এ কখনো নয় |
| `GEMINI_MODEL` | Vercel server | ঐচ্ছিক, default `gemini-2.5-flash` |

> 🔒 `.env` ফাইল কখনো GitHub-এ upload করবেন না — `.gitignore`-এ তা বন্ধ করা আছে।

## 🗄️ Supabase Setup

1. [supabase.com](https://supabase.com)-এ project খুলুন।
2. **SQL Editor → New query**-তে [`supabase/setup.sql`](supabase/setup.sql) paste করে **Run** করুন (table, RLS policy, private `land-documents` bucket তৈরি হবে)।
3. **Authentication → Providers → Email** চালু রাখুন, **“Confirm email” toggle OFF** করুন।
4. **Storage**-এ `land-documents` bucket **Private** আছে কিনা যাচাই করুন — কখনো Public করবেন না।
5. Project URL ও publishable key environment variable-এ বসান।

## ▲ Vercel Deploy

1. এই repository Vercel-এ **Import** করুন (framework: Vite)।
2. **Settings → Environment Variables**-এ উপরের ৪টি variable বসান।
3. **Deploy** করুন।
4. Supabase **Authentication → URL Configuration**-এ Site URL ও Redirect URLs-এ আপনার Vercel domain যোগ করুন।

## 🔐 Security

- প্রতিটি user শুধু নিজের তথ্য দেখতে পারে (Row Level Security: `auth.uid() = user_id`)
- নথি private bucket-এ, শুধু স্বল্পমেয়াদি signed URL দিয়ে খোলে
- AI API key শুধু server-এ; AI endpoint-এ login যাচাই ও rate limit আছে
- কোনো secret key code বা repository-তে নেই

## 👤 Author

**Adib Mahamud Sajid** — CSE, Daffodil International University

এই অ্যাপটি তৈরি করেছেন আদিব মাহমুদ সাজিদ।

---

<div align="center"><i>আপনার জমি, আপনার তথ্য, আপনার নিয়ন্ত্রণ।</i></div>
