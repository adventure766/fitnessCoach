import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { emailLayout, ctaButton, infoBox, sectionTitle, sendEmail } from "../_shared/email.ts";

const supabase   = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_KEY = Deno.env.get("RESEND_API_KEY")!;
const GEMINI_KEY = Deno.env.get("GEMINI_API_KEY")!;
const APP_URL    = Deno.env.get("APP_URL") ?? "http://localhost:3000";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "AI Fitness Coach <onboarding@resend.dev>";

// ── Tip categories rotate daily ───────────────────────────────────
const CATEGORIES = ["nutrition", "workout", "recovery", "mindset", "hydration", "sleep"];

const getTodayCategory = (): string => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return CATEGORIES[dayOfYear % CATEGORIES.length];
};

// ── Generate tip via Gemini ───────────────────────────────────────
const generateTip = async (profile: any, category: string): Promise<{
  subject: string;
  headline: string;
  tip: string;
  fact: string;
  action: string;
} | null> => {
  const prompt = `You are a fitness and health expert writing a daily email tip.
Generate a personalized daily ${category} tip for this user:
- Name: ${profile.name}
- Goal: ${profile.goal_type?.replace("_", " ")}
- Weight: ${profile.weight}kg | Height: ${profile.height}cm
- BMI: ${profile.bmi} (${profile.bmi_category})
- Diet: ${profile.diet_preference?.replace("_", " ")}
- Activity: ${profile.activity_level}
- Country: ${profile.country}

Return ONLY valid JSON with this exact structure:
{
  "subject": "short email subject line (max 60 chars, no emoji in subject)",
  "headline": "catchy headline for the tip (max 80 chars)",
  "tip": "the main tip content (2-3 sentences, practical and specific to this user)",
  "fact": "one interesting science-backed fact related to ${category} (1-2 sentences)",
  "action": "one specific action the user can take TODAY (1 sentence, starts with a verb)"
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const raw  = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

// ── Category metadata ─────────────────────────────────────────────
const CATEGORY_META: Record<string, { emoji: string; color: string; border: string }> = {
  nutrition:  { emoji: "🥗", color: "rgba(8,200,8,0.12)",    border: "rgba(8,200,8,0.25)"    },
  workout:    { emoji: "💪", color: "rgba(100,160,255,0.12)", border: "rgba(100,160,255,0.25)" },
  recovery:   { emoji: "🧘", color: "rgba(180,100,255,0.12)", border: "rgba(180,100,255,0.25)" },
  mindset:    { emoji: "🧠", color: "rgba(255,200,0,0.12)",   border: "rgba(255,200,0,0.25)"   },
  hydration:  { emoji: "💧", color: "rgba(0,180,255,0.12)",   border: "rgba(0,180,255,0.25)"   },
  sleep:      { emoji: "🌙", color: "rgba(100,80,200,0.12)",  border: "rgba(100,80,200,0.25)"  },
};

// ── Build email HTML ──────────────────────────────────────────────
const buildTipEmail = (
  name: string,
  category: string,
  tip: { subject: string; headline: string; tip: string; fact: string; action: string },
  date: string
): string => {
  const meta = CATEGORY_META[category] ?? CATEGORY_META.nutrition;
  const catLabel = category.charAt(0).toUpperCase() + category.slice(1);

  const content = `
    <!-- Date + category badge -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
      <tr>
        <td>
          <span style="font-size:11px;color:rgba(255,255,255,0.35);">${date}</span>
        </td>
        <td align="right">
          <span style="display:inline-block;background:${meta.color};border:1px solid ${meta.border};border-radius:20px;padding:3px 12px;font-size:11px;font-weight:700;color:rgba(255,255,255,0.75);text-transform:uppercase;letter-spacing:1px;">
            ${meta.emoji} ${catLabel} Tip
          </span>
        </td>
      </tr>
    </table>

    <!-- Greeting -->
    <p style="margin:0 0 6px;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3;">
      ${tip.headline}
    </p>
    <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.45);">
      Good morning, ${name} 👋 — here's your daily ${catLabel.toLowerCase()} insight.
    </p>

    <!-- Main tip -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:${meta.color};border:1px solid ${meta.border};border-radius:14px;margin-bottom:20px;">
      <tr>
        <td style="padding:22px 24px;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:1.5px;">Today's Tip</p>
          <p style="margin:0;font-size:15px;color:rgba(255,255,255,0.85);line-height:1.7;">${tip.tip}</p>
        </td>
      </tr>
    </table>

    <!-- Science fact -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:18px 20px;">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:rgba(255,165,0,0.8);text-transform:uppercase;letter-spacing:1.5px;">🔬 Did You Know?</p>
          <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.6);line-height:1.7;">${tip.fact}</p>
        </td>
      </tr>
    </table>

    <!-- Action item -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:rgba(8,122,8,0.1);border:1px solid rgba(8,122,8,0.25);border-left:3px solid rgb(8,200,8);border-radius:0 10px 10px 0;margin-bottom:28px;">
      <tr>
        <td style="padding:16px 20px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:rgb(8,200,8);text-transform:uppercase;letter-spacing:1.5px;">✅ Your Action for Today</p>
          <p style="margin:0;font-size:14px;font-weight:600;color:rgba(255,255,255,0.85);line-height:1.5;">${tip.action}</p>
        </td>
      </tr>
    </table>

    <!-- CTA buttons -->
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding-right:10px;">
          ${ctaButton(`${APP_URL}/chatbot`, "Ask AI Coach →")}
        </td>
        <td>
          ${ctaButton(`${APP_URL}/dashboard`, "Log Progress →", "#1a1a1a")}
        </td>
      </tr>
    </table>

    <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,0.2);line-height:1.6;">
      Daily tips are personalized to your fitness profile and rotate through nutrition, workout, recovery, mindset, hydration, and sleep topics.
    </p>
  `;

  return emailLayout(content, "You're receiving daily tips because you have an account on AI Fitness Coach.");
};

// ── Main handler ──────────────────────────────────────────────────
Deno.serve(async (req) => {
  try {
    let dryRun = false;
    let targetUserId: string | null = null;

    if (req.method === "POST") {
      try {
        const body = await req.json();
        dryRun = body?.dry_run === true;
        targetUserId = body?.user_id ?? null;
      } catch {}
    }

    const category = getTodayCategory();
    const date     = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    // Fetch users with fitness data (only send to onboarded users)
    let query = supabase
      .from("user_fitness_data")
      .select("user_id, name, goal_type, weight, height, bmi, bmi_category, diet_preference, activity_level, country");

    if (targetUserId) query = query.eq("user_id", targetUserId);

    const { data: users, error } = await query;
    if (error) throw error;
    if (!users?.length) return new Response(JSON.stringify({ sent: 0, message: "No onboarded users" }), { status: 200 });

    let sent = 0;
    const results: any[] = [];

    for (const user of users) {
      const { data: authData } = await supabase.auth.admin.getUserById(user.user_id);
      const email = authData?.user?.email;
      if (!email) { results.push({ user_id: user.user_id, status: "no_email" }); continue; }

      if (dryRun) { results.push({ user_id: user.user_id, email, status: "dry_run", category }); continue; }

      // Generate personalized tip
      const tip = await generateTip(user, category);
      if (!tip) { results.push({ user_id: user.user_id, email, status: "ai_failed" }); continue; }

      const html = buildTipEmail(user.name || "there", category, tip, date);
      const ok   = await sendEmail(email, `${tip.subject} — AI Fitness Coach`, html, RESEND_KEY, FROM_EMAIL);

      results.push({ user_id: user.user_id, email, status: ok ? "sent" : "failed", category });
      if (ok) sent++;
    }

    return new Response(
      JSON.stringify({ sent, total: users.length, category, dry_run: dryRun, results }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
