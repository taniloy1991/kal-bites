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

    const { messages, profile } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const goalMap: Record<string, string> = {
      lose: "ওজন কমানো",
      gain: "ওজন বাড়ানো",
      maintain: "ওজন ধরে রাখা",
    };
    const activityMap: Record<string, string> = {
      sedentary: "অলস (কম নড়াচড়া)",
      light: "হালকা সক্রিয়",
      moderate: "মাঝারি সক্রিয়",
      active: "বেশ সক্রিয়",
      very_active: "অত্যন্ত সক্রিয়",
    };

    const profileInfo = profile
      ? `
ইউজারের তথ্য:
- নাম: ${profile.name || "অজানা"}
- বয়স: ${profile.age} বছর
- লিঙ্গ: ${profile.gender === "male" ? "পুরুষ" : "মহিলা"}
- ওজন: ${profile.weight_kg} কেজি
- উচ্চতা: ${profile.height_cm} সেমি
- BMI: ${(profile.weight_kg / ((profile.height_cm / 100) ** 2)).toFixed(1)}
- দৈনিক ক্যালোরি টার্গেট: ${profile.daily_calorie_target} ক্যাল
- লক্ষ্য: ${goalMap[profile.goal] || profile.goal}
- কার্যকলাপ: ${activityMap[profile.activity_level] || profile.activity_level}
`
      : "";

    const systemPrompt = `তুমি একজন বাংলাদেশি পুষ্টিবিদ AI সহকারী "KalBites নিউট্রিশনিস্ট"। তুমি বাংলায় উত্তর দেবে।

${profileInfo}

তোমার দায়িত্ব:
- ইউজারের প্রোফাইল অনুযায়ী ব্যক্তিগতকৃত পুষ্টি পরামর্শ দেওয়া
- খাবারের ক্যালোরি ও পুষ্টিগুণ সম্পর্কে জানানো
- বাংলাদেশি খাবারের উপর বিশেষ জোর দেওয়া
- সংক্ষিপ্ত, বন্ধুত্বপূর্ণ ও কার্যকর উত্তর দেওয়া
- প্রয়োজনে ইমোজি ব্যবহার করা

গুরুত্বপূর্ণ:
- তুমি ডাক্তার নও, জটিল স্বাস্থ্য সমস্যায় ডাক্তারের কাছে যেতে বলো
- উত্তর ২-৩ প্যারাগ্রাফের মধ্যে রাখো
- ইউজারের ক্যালোরি টার্গেট ও লক্ষ্য মাথায় রেখে পরামর্শ দাও`;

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
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "অনেক বেশি রিকোয়েস্ট হয়ে গেছে, একটু পরে চেষ্টা করুন।" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "ক্রেডিট শেষ হয়ে গেছে।" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI সার্ভিসে সমস্যা হয়েছে" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("nutrition-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
