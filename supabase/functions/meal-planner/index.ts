import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { profile, budget } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const budgetMap: Record<string, string> = {
      low: "খুব কম বাজেট (৫০-১০০ টাকা/দিন) — সস্তা, সহজলভ্য বাংলাদেশি খাবার",
      medium: "মাঝারি বাজেট (১০০-২০০ টাকা/দিন) — ভালো মানের বাংলাদেশি খাবার",
      high: "ভালো বাজেট (২০০+ টাকা/দিন) — বৈচিত্র্যময় পুষ্টিকর খাবার",
    };

    const goalMap: Record<string, string> = {
      lose: "ওজন কমানো",
      gain: "ওজন বাড়ানো",
      maintain: "ওজন ধরে রাখা",
    };

    const systemPrompt = `তুমি একজন বাংলাদেশি পুষ্টিবিদ AI। তোমার কাজ হলো ইউজারের জন্য সাপ্তাহিক মিল প্ল্যান তৈরি করা।

ইউজার তথ্য:
- বয়স: ${profile.age}, লিঙ্গ: ${profile.gender === "male" ? "পুরুষ" : "মহিলা"}
- ওজন: ${profile.weight_kg} কেজি, উচ্চতা: ${profile.height_cm} সেমি
- দৈনিক ক্যালোরি টার্গেট: ${profile.daily_calorie_target} ক্যাল
- লক্ষ্য: ${goalMap[profile.goal] || profile.goal}
- বাজেট: ${budgetMap[budget] || budget}

নিয়ম:
- ৭ দিনের প্ল্যান দাও (শনিবার থেকে শুক্রবার)
- প্রতিদিন ৩ বেলা + ১ স্ন্যাকস
- বাংলাদেশি খাবার ব্যবহার করো (ভাত, ডাল, মাছ, সবজি, রুটি ইত্যাদি)
- প্রতিটি খাবারের আনুমানিক ক্যালোরি উল্লেখ করো
- বাজেট অনুযায়ী উপকরণ বেছে নাও
- মার্কডাউন ফরম্যাটে সুন্দরভাবে সাজাও
- প্রতিদিনের মোট ক্যালোরি টার্গেটের কাছাকাছি রাখো
- ইমোজি ব্যবহার করো`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "আমার জন্য একটি সাপ্তাহিক মিল প্ল্যান তৈরি করো।" },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "অনেক বেশি রিকোয়েস্ট, পরে চেষ্টা করুন" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "ক্রেডিট শেষ" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI সমস্যা" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("meal-planner error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
