# 🥗 AI-Powered Wellness Tracker

A full-stack wellness tracking system with AI-powered meal analysis.

**Color Palette:** `#F0E6DA` (cream) + `#415B06` (olive green) — used across both mobile and web.

---

## Project Structure

```
Task/
├── mobile/          # React Native app (Expo)
├── web/             # React.js web dashboard (Vite)
├── supabase/        # Database schema SQL
└── ENGINEERING_REFLECTION.md
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile App | React Native (Expo managed) |
| Web Dashboard | React.js + Vite |
| Backend & Auth | Supabase |
| Realtime | Supabase Realtime (Postgres changes) |
| AI Analysis | OpenAI GPT-4o-mini |
| Image Storage | Supabase Storage |

---

## Setup Guide

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **SQL Editor** → paste the contents of `supabase/schema.sql` → click **Run**
4. Go to **Storage** → create a bucket named `meal-images` → set it to **Public**
5. Copy your **Project URL** and **Anon Key** from Settings → API

### Step 2: Get an OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. ⚠️ This key goes in the mobile `.env` file — keep it secret and never commit it to Git

### Step 3: Configure Environment Variables

**Web Dashboard:**
```bash
cd web
cp .env.example .env
# Edit .env and fill in your Supabase URL and Anon Key
```

**Mobile App:**
```bash
cd mobile
cp .env.example .env
# Edit .env and fill in your Supabase URL, Anon Key, and OpenAI API Key
```

### Step 4: Create Your First Admin Account

1. Start the web dashboard (see below)
2. Go to `/register` and create an account with role = **Admin**
3. In Supabase → Authentication → Users, confirm the email if email confirmation is enabled
4. Sign in at `/login`

### Step 5: Create a Regular User Account (for Mobile)

1. From the web dashboard, go to `/register`
2. Create an account with role = **User**
3. Use this account to sign in on the mobile app

---

## Running the Web Dashboard

```bash
cd web
npm install        # first time only
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

**Routes:**
- `/login` — Admin sign in
- `/register` — Create new accounts
- `/dashboard` — Admin meal review dashboard

---

## Running the Mobile App

```bash
cd mobile
npm install        # first time only
npx expo start
```

- Press `a` to open in Android emulator
- Press `i` to open in iOS simulator (macOS only)
- Scan the QR code with the **Expo Go** app on your phone

**Screens:**
- **Sign In** — Email + password authentication
- **Home** — Dashboard with meal count stats
- **Log a Meal** — Add meal + optional photo + AI analysis
- **Meal History** — List of all past entries

---

## Features

### Mobile App
- ✅ Sign-in authentication (email + password)
- ✅ Add meal entry with text description
- ✅ Optional image upload (camera or library)
- ✅ AI meal analysis: calories, protein, carbs, fat, health insight
- ✅ Save meal to Supabase database
- ✅ View full meal history with AI data and admin status

### Web Dashboard
- ✅ Create user accounts with role selection (user/admin)
- ✅ Admin login
- ✅ View all meal entries: user info, image, AI analysis, timestamp
- ✅ Filter meals by status (pending/reviewed/flagged)
- ✅ Add admin comment per meal
- ✅ Update meal status (pending → reviewed/flagged)
- ✅ **Real-time**: New meals from mobile appear instantly (no refresh needed)
- ✅ Stats bar: total, pending, reviewed, flagged counts

---

## Realtime Behavior (Option 2)

When a user submits a meal from the mobile app, it appears immediately in the web dashboard without requiring a page refresh. This is powered by Supabase's Postgres Changes realtime subscription.

---

## Security Notes

- Row Level Security (RLS) ensures users can only access their own data
- Admins can view and update all meals
- The OpenAI API key is stored client-side in the mobile app (acceptable for demo; in production, move to a Supabase Edge Function)
- Never commit `.env` files to Git — they are in `.gitignore`

---

## Engineering Reflection

See [ENGINEERING_REFLECTION.md](./ENGINEERING_REFLECTION.md) for a full discussion of:
- Stack & architecture decisions
- Product thinking and UX choices
- Scalability and systems design
- AI reliability and cost strategies
