import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { emailLayout, ctaButton, infoBox, sectionTitle, sendEmail } from "../_shared/email.ts";

const supabase    = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_KEY  = Deno.env.get("RESEND_API_KEY")!;
const APP_URL     = Deno.env.get("APP_URL") ?? "http://localhost:3000";
const FROM_EMAIL  = Deno.env.get("FROM_EMAIL") ?? "AI Fitness Coach <onboarding@resend.dev>";

const buildWelcomeEmail = (name: string): string => {
  const content = `
    <!-- Greeting -->
    <p style="margin:0 0 6px;font-size:26px;font-weight:800;color:#ffffff;">
      Welcome, ${name}! 🎉
    </p>
    <p style="margin:0 0 28px;font-size:15px;color:rgba(255,255,255,0.5);line-height:1.6;">
      Your AI-powered fitness journey starts right now.
    </p>

    <!-- Hero banner -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background:linear-gradient(135deg,#0d3d0d,#1a2a1a);border:1px solid rgba(8,200,8,0.2);border-radius:14px;margin-bottom:28px;">
      <tr>
        <td style="padding:24px 24px;">
          <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:rgb(8,200,8);text-transform:uppercase;letter-spacing:1.5px;">What's waiting for you</p>
          <p style="margin:0;font-size:14px;color:rgba(255,255,255,0.65);line-height:1.7;">
            Personalized workout plans, AI diet coaching, progress tracking, and daily insights — all tailored to your unique goals.
          </p>
        </td>
      </tr>
    </table>

    <!-- Steps -->
    ${sectionTitle("Get started in 3 steps", "🚀")}

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
      <tr>
        <td style="padding:0 0 14px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#1e1e1e;border:1px solid #2a2a2a;border-radius:10px;">
            <tr>
              <td style="padding:16px 18px;">
                <table cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="vertical-align:top;padding-right:14px;">
                      <div style="width:32px;height:32px;background:rgba(8,122,8,0.2);border:1px solid rgba(8,200,8,0.3);border-radius:8px;text-align:center;line-height:32px;font-size:14px;font-weight:800;color:rgb(8,200,8);">1</div>
                    </td>
                    <td>
                      <p style="margin:0 0 3px;font-size:14px;font-weight:700;color:#ffffff;">Complete your profile</p>
                      <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.45);line-height:1.5;">Tell us your goals, body stats, and lifestyle so we can personalize everything for you.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:0 0 14px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#1e1e1e;border:1px solid #2a2a2a;border-radius:10px;">
            <tr>
              <td style="padding:16px 18px;">
                <table cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="vertical-align:top;padding-right:14px;">
                      <div style="width:32px;height:32px;background:rgba(8,122,8,0.2);border:1px solid rgba(8,200,8,0.3);border-radius:8px;text-align:center;line-height:32px;font-size:14px;font-weight:800;color:rgb(8,200,8);">2</div>
                    </td>
                    <td>
                      <p style="margin:0 0 3px;font-size:14px;font-weight:700;color:#ffffff;">Chat with your AI coach</p>
                      <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.45);line-height:1.5;">Ask for a workout plan, diet advice, or anything fitness-related. Your coach knows your profile.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td>
          <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#1e1e1e;border:1px solid #2a2a2a;border-radius:10px;">
            <tr>
              <td style="padding:16px 18px;">
                <table cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="vertical-align:top;padding-right:14px;">
                      <div style="width:32px;height:32px;background:rgba(8,122,8,0.2);border:1px solid rgba(8,200,8,0.3);border-radius:8px;text-align:center;line-height:32px;font-size:14px;font-weight:800;color:rgb(8,200,8);">3</div>
                    </td>
                    <td>
                      <p style="margin:0 0 3px;font-size:14px;font-weight:700;color:#ffffff;">Track your progress daily</p>
                      <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.45);line-height:1.5;">Log your weight, calories, and workouts. Watch your charts grow and stay motivated.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- CTA -->
    ${ctaButton(`${APP_URL}/`, "Start My Fitness Journey →")}

    <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,0.25);line-height:1.6;">
      Questions? Just reply to this email — we're here to help.
    </p>
  `;

  return emailLayout(content, "You're receiving this because you just created an account on AI Fitness Coach.");
};

Deno.serve(async (req) => {
  try {
    const body = await req.json();

    // Supabase Auth webhook payload
    const email = body?.record?.email ?? body?.email;
    const name  = body?.record?.raw_user_meta_data?.name ?? body?.name ?? "there";
    const userId = body?.record?.id ?? body?.id;

    if (!email) {
      return new Response(JSON.stringify({ error: "No email in payload" }), { status: 400 });
    }

    const html = buildWelcomeEmail(name);
    const ok   = await sendEmail(
      email,
      `Welcome to AI Fitness Coach, ${name}! 🎉`,
      html,
      RESEND_KEY,
      FROM_EMAIL
    );

    // Store welcome_sent flag in profiles if user id available
    if (ok && userId) {
      await supabase.from("profiles").upsert(
        { id: userId, welcome_sent: true },
        { onConflict: "id" }
      );
    }

    return new Response(
      JSON.stringify({ sent: ok, email }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
