// ── Shared email layout ───────────────────────────────────────────
// All emails use this wrapper for consistent branding

export const emailLayout = (content: string, footerNote = "") => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>AI Fitness Coach</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;">

  <!-- Outer wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0a;padding:40px 16px;">
    <tr>
      <td align="center">

        <!-- Card -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
          style="max-width:580px;width:100%;background:#141414;border-radius:20px;border:1px solid #242424;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.6);">

          <!-- Header bar -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d3d0d 0%,#1a1a1a 100%);padding:28px 36px;border-bottom:1px solid #242424;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:11px;font-weight:700;color:rgb(8,200,8);text-transform:uppercase;letter-spacing:2px;">AI FITNESS COACH</p>
                    <p style="margin:4px 0 0;font-size:20px;font-weight:800;color:#ffffff;line-height:1.2;">Your Personal Fitness Companion</p>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <div style="width:44px;height:44px;background:rgba(8,122,8,0.2);border:1px solid rgba(8,200,8,0.3);border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:22px;line-height:44px;text-align:center;">💪</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 36px 28px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 36px;border-top:1px solid #1e1e1e;background:#0f0f0f;">
              <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.2);text-align:center;line-height:1.6;">
                ${footerNote || "You're receiving this email because you have an account on AI Fitness Coach."}<br/>
                AI Fitness Coach &nbsp;·&nbsp; Stay consistent, stay strong 💪
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

// ── Reusable UI blocks ────────────────────────────────────────────

export const ctaButton = (url: string, label: string, color = "rgb(8,122,8)") => `
  <table cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="border-radius:10px;background:${color};">
        <a href="${url}"
           style="display:inline-block;padding:13px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;letter-spacing:0.3px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>
`;

export const infoBox = (content: string, accent = "rgba(8,122,8,0.15)", border = "rgba(8,122,8,0.25)") => `
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background:${accent};border:1px solid ${border};border-radius:12px;margin:20px 0;">
    <tr>
      <td style="padding:18px 20px;font-size:13px;color:rgba(255,255,255,0.75);line-height:1.7;">
        ${content}
      </td>
    </tr>
  </table>
`;

export const statRow = (label: string, value: string) => `
  <tr>
    <td style="padding:8px 0;border-bottom:1px solid #1e1e1e;font-size:13px;color:rgba(255,255,255,0.45);">${label}</td>
    <td style="padding:8px 0;border-bottom:1px solid #1e1e1e;font-size:13px;font-weight:600;color:rgba(255,255,255,0.85);text-align:right;">${value}</td>
  </tr>
`;

export const sectionTitle = (text: string, emoji = "") => `
  <p style="margin:0 0 12px;font-size:11px;font-weight:700;color:rgb(8,200,8);text-transform:uppercase;letter-spacing:1.5px;">${emoji} ${text}</p>
`;

// ── Resend helper ─────────────────────────────────────────────────
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  apiKey: string,
  from: string
): Promise<boolean> => {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error("Resend error:", err);
  }
  return res.ok;
};
