

# KalBites ফুল ফিচার ইমপ্লিমেন্টেশন প্ল্যান

আগের আলোচনায় উল্লেখ করা ৮টি ফিচার একে একে যোগ করা হবে। এগুলো বড় পরিবর্তন, তাই আমরা ২-৩টি করে ব্যাচে করব। প্রথম ব্যাচে সবচেয়ে গুরুত্বপূর্ণ ফিচারগুলো আগে।

---

## ব্যাচ ১ (এই ধাপে)

### ১. পাসওয়ার্ড রিসেট (ভুলে গেছি)
- Login পেজে "পাসওয়ার্ড ভুলে গেছেন?" লিংক যোগ
- নতুন `/forgot-password` পেজ তৈরি — ইমেইল ইনপুট দিয়ে `supabase.auth.resetPasswordForEmail()` কল
- নতুন `/reset-password` পেজ তৈরি — নতুন পাসওয়ার্ড সেট করার ফর্ম, `supabase.auth.updateUser()` ব্যবহার
- `AuthContext`-এ `onAuthStateChange` এ `PASSWORD_RECOVERY` ইভেন্ট ধরে `/reset-password` এ রিডাইরেক্ট
- রাউট রেজিস্ট্রেশন App.tsx-এ

### ২. প্রোফাইল এডিট
- ProfilePage-এ "এডিট" বাটন যোগ
- নতুন `/edit-profile` পেজ বা Dialog তৈরি — ওজন, উচ্চতা, বয়স, কার্যকলাপ, লক্ষ্য পরিবর্তন করা যাবে
- সেভ করার সময় `calculateDailyCalories()` ফাংশন দিয়ে নতুন ক্যালোরি টার্গেট অটো-ক্যালকুলেট
- `updateProfile()` API কল করে ডেটাবেসে আপডেট

### ৩. ওয়াটার ট্র্যাকার
- DB: `water_logs` টেবিল তৈরি (user_id, glasses, log_date) + RLS
- Dashboard-এ ওয়াটার উইজেট — গ্লাস কাউন্টার (+/- বাটন), দৈনিক লক্ষ্য ৮ গ্লাস
- `lib/api.ts`-এ water log CRUD ফাংশন

### ৪. পুনরায় যোগ বাটন (Quick Re-add)
- FoodLog পেজে প্রতিটি আইটেমের পাশে "আবার যোগ" বাটন
- Dashboard-এ "সাম্প্রতিক খাবার" সেকশন — গত ৩ দিনের ইউনিক খাবার থেকে দ্রুত যোগ
- ক্লিকে meal type সিলেক্ট করে আজকের তারিখে নতুন log তৈরি

## ব্যাচ ২ (পরের ধাপে)

### ৫. BMI ও হেলথ টিপস
- ProfilePage ও ProgressPage-এ BMI ক্যালকুলেশন ও ভিজ্যুয়াল ইনডিকেটর
- Lovable AI (Gemini Flash) দিয়ে ব্যক্তিগত পুষ্টি টিপস — edge function এ কল

### ৬. ডেটা এক্সপোর্ট (CSV)
- ProgressPage-এ "ডাউনলোড" বাটন — সাপ্তাহিক/মাসিক ডেটা CSV ফরম্যাটে

### ৭. নোটিফিকেশন / রিমাইন্ডার
- PWA push notification API দিয়ে মিল রিমাইন্ডার
- সেটিংস পেজে সময় কনফিগার

### ৮. মাল্টি-ল্যাংগুয়েজ সাপোর্ট
- i18n context তৈরি — বাংলা/English টগল
- সব টেক্সট translation ফাইলে সরানো

---

## টেকনিক্যাল সারাংশ

**ডেটাবেস পরিবর্তন:**
- নতুন `water_logs` টেবিল + RLS policies

**নতুন ফাইল:**
- `src/pages/ForgotPassword.tsx`
- `src/pages/ResetPassword.tsx`
- `src/pages/EditProfile.tsx`

**পরিবর্তিত ফাইল:**
- `src/App.tsx` — নতুন রাউট
- `src/contexts/AuthContext.tsx` — PASSWORD_RECOVERY হ্যান্ডলিং
- `src/pages/Login.tsx` — "ভুলে গেছেন?" লিংক
- `src/pages/ProfilePage.tsx` — এডিট বাটন
- `src/pages/Dashboard.tsx` — ওয়াটার উইজেট + সাম্প্রতিক খাবার
- `src/pages/FoodLog.tsx` — পুনরায় যোগ বাটন
- `src/lib/api.ts` — water log + recent meals ফাংশন

---

অনুমোদন দিলে ব্যাচ ১ (৪টি ফিচার) দিয়ে শুরু করব।

