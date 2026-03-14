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

    const { bmi, goal, avgCalories, targetCalories, weight, height, age, gender } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          {
            role: "system",
            content: `You are a Bangladeshi nutrition and health expert. Provide personalized health tips in Bengali (বাংলা).
Keep tips practical, culturally relevant to Bangladesh, and focused on local foods.
Return exactly 3 short tips. Each tip should be 1-2 sentences max.
You MUST respond by calling the health_tips function.`,
          },
          {
            role: "user",
            content: `আমার তথ্য:
- BMI: ${bmi}
- লক্ষ্য: ${goal === "lose" ? "ওজন কমানো" : goal === "gain" ? "ওজন বাড়ানো" : "ওজন ধরে রাখা"}
- দৈনিক গড় ক্যালোরি: ${avgCalories}
- দৈনিক লক্ষ্য: ${targetCalories} ক্যাল
- ওজন: ${weight} কেজি, উচ্চতা: ${height} সেমি, বয়স: ${age}, লিঙ্গ: ${gender === "male" ? "পুরুষ" : "মহিলা"}

আমার জন্য ৩টি ব্যক্তিগত স্বাস্থ্য ও পুষ্টি টিপস দিন।`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "health_tips",
              description: "Return 3 personalized health tips in Bengali",
              parameters: {
                type: "object",
                properties: {
                  tips: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        emoji: { type: "string", description: "A relevant emoji" },
                        tip: { type: "string", description: "The health tip in Bengali" },
                      },
                      required: ["emoji", "tip"],
                      additionalProperties: false,
                    },
                  },
                  bmi_category: {
                    type: "string",
                    description: "BMI category in Bengali (e.g. স্বাভাবিক, কম ওজন, অতিরিক্ত ওজন, স্থূলকায়)",
                  },
                },
                required: ["tips", "bmi_category"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "health_tips" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI ক্রেডিট শেষ হয়ে গেছে।" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI টিপস পেতে সমস্যা হয়েছে" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI টিপস পাওয়া যায়নি" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const result = JSON.parse(toolCall.function.arguments);
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("health-tips error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
