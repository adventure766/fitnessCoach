import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { emailLayout, ctaButton, infoBox, sendEmail } from "../_shared/email.ts";

const supabase   = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_KEY = Deno.env.get("RESEND_API_KEY")!;
const APP_URL    = Deno.env.get("APP_URL") ?? "http://localhost:3000";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "AI Fitness Coach <onboarding@resend.dev>";

const buildReminderEmail = (name: string): string => {
  const content = `
    <!-- Greeting -->
    <p style="margin:0 0 6px;font-size:22px;font-weight:800;color:#ffffff;">
      Hey ${name}, don't break your streak! 🔥
    </p>
    <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.5);line-height:1.6;">
      You haven't logged your fitness progress today. Consistency is what separates results from wishes.
    </p>

    <!-- Reminder card -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:14px;margin-bottom:24px;">
      <tr>
        <td style="padding:20px 22px;">
          <p style="margin:0 0 12px;font-size:11px;font-weight:700;color:rgba(255,165,0,0.8);text-transform:uppercase;letter-spacing:1.5px;">📋 Log these today</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:7px 0;border-bottom:1px solid #242424;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="padding-right:10px;font-size:16px;">⚖️</td>
                  <td style="font-size:13px;color:rgba(255,255,255,0.7);">Current weight</td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:7px 0;border-bottom:1px solid #242424;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="padding-right:10px;font-size:16px;">🔥</td>
                  <td style="font-size:13px;color:rgba(255,255,255,0.7);">Calories intake (optional)</td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:7px 0;border-bottom:1px solid #242424;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="padding-right:10px;font-size:16px;">💪</td>
                  <td style="font-size:13px;color:rgba(255,255,255,0.7);">Did you workout today?</td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:7px 0;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="padding-right:10px;font-size:16px;">📝</td>
                  <td style="font-size:13px;color:rgba(255,255,255,0.7);">How are you feeling?</td>
                </tr></table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Motivation quote -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:linear-gradient(135deg,#0d3d0d,#1a2a1a);border:1px solid rgba(8,200,8,0.2);border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:18px 22px;text-align:center;">
          <p style="margin:0;font-size:15px;font-style:italic;color:rgba(255,255,255,0.7);line-height:1.6;">
            "The secret of getting ahead is getting started."
          </p>
          <p style="margin:6px 0 0;font-size:11px;color:rgba(255,255,255,0.3);">— Mark Twain</p>
        </td>
      </tr>
    </table>

    ${ctaButton(`${APP_URL}/dashboard`, "Log My Progress Now →")}

    <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,0.2);line-height:1.6;">
      This reminder is only sent on days when you haven't logged your progress.
    </p>
  `;

  return emailLayout(content);
};

Deno.serve(async (req) => {
  try {
    let dryRun = false;
    if (req.method === "POST") {
      try { const b = await req.json(); dryRun = b?.dry_run === true; } catch {}
    }

    const now        = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const todayEnd   = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();

    const { data: profiles, error: pErr } = await supabase.from("profiles").select("id, name");
    if (pErr) throw pErr;
    if (!profiles?.length) return new Response(JSON.stringify({ sent: 0 }), { status: 200 });

    const { data: todayLogs } = await supabase
      .from("progress_logs").select("user_id")
      .gte("created_at", todayStart).lt("created_at", todayEnd);

    const loggedIds  = new Set((todayLogs ?? []).map((l: any) => l.user_id));
    const toRemind   = profiles.filter((p: any) => !loggedIds.has(p.id));

    if (!toRemind.length) return new Response(JSON.stringify({ sent: 0, message: "All logged today" }), { status: 200 });

    let sent = 0;
    const results: any[] = [];

    for (const profile of toRemind) {
      const { data: authData } = await supabase.auth.admin.getUserById(profile.id);
      const email = authData?.user?.email;
      if (!email) { results.push({ id: profile.id, status: "no_email" }); continue; }
      if (dryRun)  { results.push({ id: profile.id, email, status: "dry_run" }); continue; }

      const html = buildReminderEmail(profile.name || "there");
      const ok   = await sendEmail(email, "Reminder: Log Your Fitness Progress Today 💪", html, RESEND_KEY, FROM_EMAIL);
      results.push({ id: profile.id, email, status: ok ? "sent" : "failed" });
      if (ok) sent++;
    }

    return new Response(
      JSON.stringify({ sent, total_to_remind: toRemind.length, dry_run: dryRun, results }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
