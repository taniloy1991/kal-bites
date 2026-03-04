

# KalBites — বাংলা ক্যালোরি ট্র্যাকার

A mobile-first PWA for Bangladeshi users to track calories by snapping food photos with AI-powered nutritional analysis.

## Design System
- **Theme**: Clean, minimal with green health palette (primary green, soft backgrounds)
- **Typography**: Bangla-first UI with Noto Sans Bengali font
- **Layout**: Bottom tab navigation, card-based content, mobile-optimized (max-width container)

## Screens & Features

### 1. Onboarding Flow (3-4 steps)
- Welcome screen with app intro in Bangla
- Health goal selection (ওজন কমানো / বাড়ানো / রক্ষা করা)
- Basic info: age, weight, height, activity level
- Auto-calculated daily calorie target using Mifflin-St Jeor formula

### 2. Dashboard (হোম)
- Daily calorie ring/progress indicator
- Macro breakdown (protein, carbs, fat) progress bars
- Today's logged meals list
- Quick-action button to scan food

### 3. Camera / Food Scan
- Camera capture or photo upload
- AI analysis via Lovable AI (Gemini) to identify Bangladeshi food items
- Returns estimated calories, protein, carbs, fat per serving

### 4. Result Screen
- Show identified food with nutritional breakdown
- Allow portion size adjustment
- "Add to log" button with meal type selection (সকাল/দুপুর/রাত/স্ন্যাকস)

### 5. Manual Food Search
- Searchable Bangladeshi food database (rice, dal, fish curry, paratha, etc.)
- Pre-populated with ~100+ common Bangladeshi foods and their nutrition data
- Quick add to meal log

### 6. Food Log (খাদ্য তালিকা)
- Daily meal log grouped by meal type
- Edit/delete entries
- Daily totals summary

### 7. Progress (অগ্রগতি)
- Weekly/monthly calorie intake charts using Recharts
- Weight tracking with trend line
- Goal vs actual comparison

### 8. Profile (প্রোফাইল)
- Edit health info and goals
- Recalculate daily target
- Subscription status
- Language preference

### 9. Paywall
- Free tier: 3 AI scans/day, basic logging
- Premium: unlimited scans, detailed analytics, ad-free
- Stripe subscription integration

## Backend (Supabase + Lovable Cloud)
- **Auth**: Email/password signup
- **Database**: profiles, food_items, meal_logs, daily_summaries tables
- **Edge Functions**: AI food analysis endpoint using Lovable AI
- **Storage**: Food photo uploads

## PWA Setup
- Installable from browser with manifest & service worker
- Offline-capable for viewing logged meals
- Green-themed app icon and splash screen

