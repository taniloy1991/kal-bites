export interface FoodItem {
  id: string;
  name: string;
  nameEn: string;
  calories: number;  // per serving
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  category: string;
}

export const foodDatabase: FoodItem[] = [
  // ভাত ও রুটি
  { id: "1", name: "সাদা ভাত", nameEn: "White Rice", calories: 206, protein: 4.3, carbs: 44.5, fat: 0.4, serving: "১ কাপ", category: "ভাত ও রুটি" },
  { id: "2", name: "পরোটা", nameEn: "Paratha", calories: 260, protein: 5, carbs: 32, fat: 13, serving: "১টি", category: "ভাত ও রুটি" },
  { id: "3", name: "রুটি", nameEn: "Roti", calories: 104, protein: 3, carbs: 18, fat: 2.5, serving: "১টি", category: "ভাত ও রুটি" },
  { id: "4", name: "লুচি", nameEn: "Luchi", calories: 110, protein: 2, carbs: 15, fat: 5, serving: "১টি", category: "ভাত ও রুটি" },
  { id: "5", name: "নান", nameEn: "Naan", calories: 262, protein: 8, carbs: 43, fat: 5, serving: "১টি", category: "ভাত ও রুটি" },
  { id: "6", name: "খিচুড়ি", nameEn: "Khichuri", calories: 210, protein: 7, carbs: 36, fat: 5, serving: "১ কাপ", category: "ভাত ও রুটি" },
  { id: "7", name: "পোলাও", nameEn: "Pulao", calories: 280, protein: 5, carbs: 42, fat: 10, serving: "১ কাপ", category: "ভাত ও রুটি" },
  { id: "8", name: "বিরিয়ানি", nameEn: "Biriyani", calories: 350, protein: 12, carbs: 45, fat: 14, serving: "১ কাপ", category: "ভাত ও রুটি" },
  { id: "9", name: "আটার রুটি", nameEn: "Whole Wheat Roti", calories: 90, protein: 3, carbs: 16, fat: 2, serving: "১টি", category: "ভাত ও রুটি" },

  // মাছ
  { id: "10", name: "ইলিশ ভাজা", nameEn: "Fried Hilsa", calories: 310, protein: 22, carbs: 2, fat: 24, serving: "১০০g", category: "মাছ" },
  { id: "11", name: "রুই মাছ", nameEn: "Rohu Fish", calories: 180, protein: 20, carbs: 0, fat: 9, serving: "১০০g", category: "মাছ" },
  { id: "12", name: "চিংড়ি ভুনা", nameEn: "Shrimp Bhuna", calories: 200, protein: 18, carbs: 6, fat: 12, serving: "১ কাপ", category: "মাছ" },
  { id: "13", name: "মাছের ঝোল", nameEn: "Fish Curry", calories: 160, protein: 18, carbs: 5, fat: 7, serving: "১ টুকরো + ঝোল", category: "মাছ" },
  { id: "14", name: "শুটকি ভর্তা", nameEn: "Dried Fish Mash", calories: 150, protein: 20, carbs: 3, fat: 7, serving: "৩ টেবিল চামচ", category: "মাছ" },
  { id: "15", name: "কাতলা মাছ", nameEn: "Katla Fish", calories: 190, protein: 19, carbs: 0, fat: 10, serving: "১০০g", category: "মাছ" },
  { id: "16", name: "পাঙ্গাস মাছ", nameEn: "Pangasius Fish", calories: 210, protein: 17, carbs: 0, fat: 14, serving: "১০০g", category: "মাছ" },
  { id: "17", name: "টেংরা মাছ", nameEn: "Tengra Fish", calories: 150, protein: 18, carbs: 0, fat: 7, serving: "১০০g", category: "মাছ" },

  // মাংস
  { id: "20", name: "মুরগির ঝোল", nameEn: "Chicken Curry", calories: 240, protein: 22, carbs: 6, fat: 14, serving: "১ টুকরো + ঝোল", category: "মাংস" },
  { id: "21", name: "গরুর ভুনা", nameEn: "Beef Bhuna", calories: 300, protein: 25, carbs: 5, fat: 20, serving: "১ কাপ", category: "মাংস" },
  { id: "22", name: "খাসির রেজালা", nameEn: "Mutton Rezala", calories: 350, protein: 22, carbs: 8, fat: 26, serving: "১ কাপ", category: "মাংস" },
  { id: "23", name: "মুরগির রোস্ট", nameEn: "Chicken Roast", calories: 280, protein: 24, carbs: 8, fat: 17, serving: "১ টুকরো", category: "মাংস" },

  // ডাল ও সবজি
  { id: "30", name: "মসুর ডাল", nameEn: "Lentil Dal", calories: 120, protein: 9, carbs: 20, fat: 1, serving: "১ কাপ", category: "ডাল ও সবজি" },
  { id: "31", name: "আলু ভর্তা", nameEn: "Mashed Potato", calories: 150, protein: 3, carbs: 28, fat: 5, serving: "১ কাপ", category: "ডাল ও সবজি" },
  { id: "32", name: "বেগুন ভাজা", nameEn: "Fried Eggplant", calories: 180, protein: 2, carbs: 12, fat: 14, serving: "৩ টুকরো", category: "ডাল ও সবজি" },
  { id: "33", name: "মিক্সড সবজি", nameEn: "Mixed Vegetables", calories: 100, protein: 3, carbs: 15, fat: 4, serving: "১ কাপ", category: "ডাল ও সবজি" },
  { id: "34", name: "শাক ভাজি", nameEn: "Sauteed Greens", calories: 80, protein: 3, carbs: 8, fat: 4, serving: "১ কাপ", category: "ডাল ও সবজি" },
  { id: "35", name: "ছোলার ডাল", nameEn: "Chana Dal", calories: 140, protein: 10, carbs: 22, fat: 2, serving: "১ কাপ", category: "ডাল ও সবজি" },
  { id: "36", name: "সবজি ভাজি", nameEn: "Fried Vegetables", calories: 120, protein: 3, carbs: 14, fat: 6, serving: "১ কাপ", category: "সকালের নাস্তা" },
  { id: "37", name: "ডাল ভাজি", nameEn: "Fried Lentils", calories: 150, protein: 8, carbs: 18, fat: 5, serving: "১ কাপ", category: "সকালের নাস্তা" },

  // ভর্তা
  { id: "40", name: "ডিম ভর্তা", nameEn: "Egg Mash", calories: 160, protein: 10, carbs: 2, fat: 12, serving: "৩ টেবিল চামচ", category: "ভর্তা" },
  { id: "41", name: "টমেটো ভর্তা", nameEn: "Tomato Mash", calories: 60, protein: 1, carbs: 8, fat: 3, serving: "৩ টেবিল চামচ", category: "ভর্তা" },

  // নাস্তা
  { id: "50", name: "সিঙ্গারা", nameEn: "Singara", calories: 120, protein: 3, carbs: 16, fat: 6, serving: "১টি", category: "নাস্তা" },
  { id: "51", name: "সমুচা", nameEn: "Samucha", calories: 140, protein: 4, carbs: 18, fat: 7, serving: "১টি", category: "নাস্তা" },
  { id: "52", name: "পিঁয়াজু", nameEn: "Piyaju", calories: 90, protein: 3, carbs: 12, fat: 4, serving: "১টি", category: "নাস্তা" },
  { id: "53", name: "বেগুনি", nameEn: "Beguni", calories: 130, protein: 2, carbs: 15, fat: 7, serving: "২টি", category: "নাস্তা" },
  { id: "54", name: "চপ", nameEn: "Chop", calories: 220, protein: 6, carbs: 24, fat: 12, serving: "১টি", category: "নাস্তা" },
  { id: "55", name: "ফুচকা", nameEn: "Fuchka", calories: 300, protein: 5, carbs: 38, fat: 12, serving: "১ প্লেট", category: "নাস্তা" },
  { id: "56", name: "ঝালমুড়ি", nameEn: "Jhalmuri", calories: 200, protein: 5, carbs: 30, fat: 8, serving: "১ কাপ", category: "নাস্তা" },
  { id: "57", name: "চটপটি", nameEn: "Chotpoti", calories: 350, protein: 8, carbs: 42, fat: 14, serving: "১ প্লেট", category: "নাস্তা" },
  { id: "58", name: "মুড়ি", nameEn: "Puffed Rice", calories: 110, protein: 2, carbs: 24, fat: 1, serving: "১ কাপ", category: "নাস্তা" },
  { id: "59", name: "চানাচুর", nameEn: "Chanachur", calories: 250, protein: 5, carbs: 28, fat: 14, serving: "৫০g", category: "নাস্তা" },
  { id: "100", name: "বিস্কুট", nameEn: "Biscuit", calories: 50, protein: 1, carbs: 8, fat: 2, serving: "১টি", category: "নাস্তা" },

  // মিষ্টি
  { id: "60", name: "রসগোল্লা", nameEn: "Rasgulla", calories: 150, protein: 4, carbs: 28, fat: 3, serving: "২টি", category: "মিষ্টি" },
  { id: "61", name: "গোলাপজাম", nameEn: "Gulab Jamun", calories: 180, protein: 3, carbs: 30, fat: 6, serving: "২টি", category: "মিষ্টি" },
  { id: "62", name: "সন্দেশ", nameEn: "Sandesh", calories: 120, protein: 5, carbs: 18, fat: 3, serving: "১টি", category: "মিষ্টি" },
  { id: "63", name: "পায়েস", nameEn: "Payesh", calories: 220, protein: 6, carbs: 35, fat: 7, serving: "১ কাপ", category: "মিষ্টি" },
  { id: "64", name: "জিলাপি", nameEn: "Jilapi", calories: 250, protein: 3, carbs: 40, fat: 10, serving: "৩টি", category: "মিষ্টি" },

  // পানীয়
  { id: "70", name: "চা (চিনি সহ)", nameEn: "Tea with Sugar", calories: 50, protein: 0, carbs: 12, fat: 1, serving: "১ কাপ", category: "পানীয়" },
  { id: "71", name: "দুধ চা", nameEn: "Milk Tea", calories: 60, protein: 2, carbs: 10, fat: 2, serving: "১ কাপ", category: "পানীয়" },
  { id: "72", name: "লাচ্ছি", nameEn: "Lassi", calories: 150, protein: 5, carbs: 22, fat: 4, serving: "১ গ্লাস", category: "পানীয়" },
  { id: "73", name: "আখের রস", nameEn: "Sugarcane Juice", calories: 180, protein: 0, carbs: 45, fat: 0, serving: "১ গ্লাস", category: "পানীয়" },
  { id: "74", name: "ডাবের পানি", nameEn: "Coconut Water", calories: 45, protein: 1, carbs: 9, fat: 0, serving: "১ গ্লাস", category: "পানীয়" },
  { id: "75", name: "লাল চা", nameEn: "Black Tea", calories: 5, protein: 0, carbs: 1, fat: 0, serving: "১ কাপ", category: "পানীয়" },
  { id: "76", name: "দুধ", nameEn: "Milk", calories: 120, protein: 6, carbs: 10, fat: 6, serving: "১ কাপ", category: "পানীয়" },
  { id: "77", name: "দুধ চা চিনিসহ", nameEn: "Milk Tea with Sugar", calories: 80, protein: 2, carbs: 14, fat: 2, serving: "১ কাপ", category: "পানীয়" },
  { id: "78", name: "ব্লাক কফি", nameEn: "Black Coffee", calories: 5, protein: 0, carbs: 1, fat: 0, serving: "১ কাপ", category: "পানীয়" },
  { id: "79", name: "গ্রীন টি", nameEn: "Green Tea", calories: 2, protein: 0, carbs: 0, fat: 0, serving: "১ কাপ", category: "পানীয়" },

  // ডিম
  { id: "80", name: "সেদ্ধ ডিম", nameEn: "Boiled Egg", calories: 78, protein: 6, carbs: 1, fat: 5, serving: "১টি", category: "ডিম" },
  { id: "81", name: "ডিম পোচ", nameEn: "Egg Poach", calories: 90, protein: 6, carbs: 2, fat: 6, serving: "১টি", category: "ডিম" },
  { id: "82", name: "ডিম ভুজি", nameEn: "Scrambled Egg", calories: 110, protein: 7, carbs: 2, fat: 8, serving: "১টি ডিম", category: "ডিম" },
  { id: "83", name: "ডিমের কারি", nameEn: "Egg Curry", calories: 180, protein: 12, carbs: 6, fat: 12, serving: "২টি ডিম + ঝোল", category: "ডিম" },
  { id: "84", name: "ডিম ভাজি", nameEn: "Fried Egg", calories: 120, protein: 6, carbs: 1, fat: 9, serving: "১টি", category: "ডিম" },

  // ফল
  { id: "90", name: "কলা", nameEn: "Banana", calories: 105, protein: 1, carbs: 27, fat: 0, serving: "১টি", category: "ফল" },
  { id: "91", name: "আম", nameEn: "Mango", calories: 100, protein: 1, carbs: 25, fat: 0, serving: "১টি মাঝারি", category: "ফল" },
  { id: "92", name: "পেয়ারা", nameEn: "Guava", calories: 68, protein: 2, carbs: 14, fat: 1, serving: "১টি", category: "ফল" },
  { id: "93", name: "কাঁঠাল", nameEn: "Jackfruit", calories: 95, protein: 2, carbs: 23, fat: 0, serving: "৫ কোয়া", category: "ফল" },
  { id: "94", name: "লিচু", nameEn: "Lychee", calories: 65, protein: 1, carbs: 16, fat: 0, serving: "৫টি", category: "ফল" },
  { id: "95", name: "আপেল", nameEn: "Apple", calories: 95, protein: 0, carbs: 25, fat: 0, serving: "১টি মাঝারি", category: "ফল" },
  { id: "96", name: "ফল মিক্স", nameEn: "Fruit Mix", calories: 120, protein: 1, carbs: 30, fat: 0, serving: "১ বাটি", category: "ফল" },
  { id: "97", name: "খেজুর", nameEn: "Dates", calories: 70, protein: 1, carbs: 18, fat: 0, serving: "৩টি", category: "সকালের নাস্তা" },
  { id: "120", name: "সেদ্ধ ডিম", nameEn: "Boiled Egg", calories: 78, protein: 6, carbs: 1, fat: 5, serving: "১টি", category: "সকালের নাস্তা" },
  { id: "121", name: "ডিম ভাজি", nameEn: "Fried Egg", calories: 120, protein: 6, carbs: 1, fat: 9, serving: "১টি", category: "সকালের নাস্তা" },

  // স্নেক্স
  { id: "130", name: "দুধ চা + চিনি", nameEn: "Milk Tea with Sugar", calories: 80, protein: 2, carbs: 14, fat: 2, serving: "১ কাপ", category: "স্নেক্স" },
  { id: "131", name: "চটপটি", nameEn: "Chotpoti", calories: 350, protein: 8, carbs: 42, fat: 14, serving: "১ প্লেট", category: "স্নেক্স" },
  { id: "132", name: "বার্গার", nameEn: "Burger", calories: 350, protein: 15, carbs: 35, fat: 18, serving: "১টি", category: "স্নেক্স" },
  { id: "133", name: "চিকেন শর্মা", nameEn: "Chicken Shawarma", calories: 400, protein: 20, carbs: 35, fat: 20, serving: "১টি", category: "স্নেক্স" },
  { id: "134", name: "লাল চা", nameEn: "Black Tea", calories: 5, protein: 0, carbs: 1, fat: 0, serving: "১ কাপ", category: "স্নেক্স" },
  { id: "135", name: "গ্রীন টি", nameEn: "Green Tea", calories: 2, protein: 0, carbs: 0, fat: 0, serving: "১ কাপ", category: "স্নেক্স" },
  { id: "136", name: "ব্লাক কফি", nameEn: "Black Coffee", calories: 5, protein: 0, carbs: 1, fat: 0, serving: "১ কাপ", category: "স্নেক্স" },
  { id: "137", name: "দুধ কফি", nameEn: "Milk Coffee", calories: 90, protein: 3, carbs: 10, fat: 4, serving: "১ কাপ", category: "স্নেক্স" },

  // হেলদি খাবার
  { id: "101", name: "পাউরুটি", nameEn: "Bread", calories: 70, protein: 2, carbs: 13, fat: 1, serving: "১ স্লাইস", category: "সকালের নাস্তা" },
  { id: "102", name: "পাউরুটি + বাটার", nameEn: "Bread with Butter", calories: 110, protein: 2, carbs: 13, fat: 5, serving: "১ স্লাইস", category: "সকালের নাস্তা" },
  { id: "103", name: "ওটস", nameEn: "Oats", calories: 150, protein: 5, carbs: 27, fat: 3, serving: "১ বাটি", category: "সকালের নাস্তা" },
  { id: "104", name: "দই", nameEn: "Yogurt", calories: 100, protein: 4, carbs: 12, fat: 4, serving: "১ কাপ", category: "হেলদি খাবার" },
  { id: "105", name: "বাদাম", nameEn: "Almonds", calories: 170, protein: 6, carbs: 6, fat: 15, serving: "৩০g", category: "হেলদি খাবার" },
  { id: "106", name: "সালাদ", nameEn: "Salad", calories: 50, protein: 2, carbs: 8, fat: 1, serving: "১ বাটি", category: "হেলদি খাবার" },

  // রাতের খাবার
  { id: "110", name: "রুটি + সবজি", nameEn: "Roti with Vegetables", calories: 220, protein: 6, carbs: 32, fat: 7, serving: "১ প্লেট", category: "রাতের খাবার" },
  { id: "111", name: "রুটি + ডিম", nameEn: "Roti with Egg", calories: 250, protein: 10, carbs: 20, fat: 14, serving: "১ প্লেট", category: "রাতের খাবার" },
  { id: "112", name: "নুডলস", nameEn: "Noodles", calories: 300, protein: 8, carbs: 42, fat: 10, serving: "১ প্লেট", category: "রাতের খাবার" },
  { id: "113", name: "সবজি স্যুপ", nameEn: "Vegetable Soup", calories: 90, protein: 3, carbs: 14, fat: 2, serving: "১ বাটি", category: "রাতের খাবার" },

  // মাংস (per 100g)
  { id: "24", name: "মুরগির মাংস", nameEn: "Chicken Meat", calories: 239, protein: 27, carbs: 0, fat: 14, serving: "১০০g", category: "মাংস" },
  { id: "25", name: "গরুর মাংস", nameEn: "Beef Meat", calories: 250, protein: 26, carbs: 0, fat: 15, serving: "১০০g", category: "মাংস" },
  { id: "26", name: "খাসির মাংস", nameEn: "Mutton Meat", calories: 294, protein: 25, carbs: 0, fat: 21, serving: "১০০g", category: "মাংস" },
];

export function searchFood(query: string): FoodItem[] {
  const q = query.toLowerCase();
  return foodDatabase.filter(
    (f) => f.name.includes(query) || f.nameEn.toLowerCase().includes(q) || f.category.includes(query)
  );
}

export function getFoodCategories(): string[] {
  return [...new Set(foodDatabase.map((f) => f.category))];
}
