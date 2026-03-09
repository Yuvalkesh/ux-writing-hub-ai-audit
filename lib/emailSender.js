const nodemailer = require('nodemailer');

function createTransport() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

// ── Lead email (sent to the person who filled the form) ──
function buildLeadEmail(report, reportUrl) {
  const { name, displayRole, weeklyHoursSaved, salaryDelta, top3, btSolution, salaryBase, salaryAI, roleData } = report;

  const top3Html = top3.map((o, i) => `
    <tr>
      <td style="padding:0 0 16px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F0F6FF;border-radius:10px;border:1px solid #BFDBFE;">
          <tr>
            <td style="padding:18px 20px;">
              <p style="margin:0 0 4px 0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#2563EB;">Quick Win #${i + 1}</p>
              <p style="margin:0 0 6px 0;font-size:16px;font-weight:700;color:#1E293B;">${o.area}</p>
              <p style="margin:0 0 10px 0;font-size:14px;color:#475569;line-height:1.5;">${o.win}</p>
              <p style="margin:0;font-size:13px;color:#2563EB;font-weight:600;">
                ⏱ ${o.currentHrs} hrs/week → ${o.aiHrs} hrs/week &nbsp;·&nbsp; Tool: ${o.tool}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Your AI Workflow Audit</title></head>
<body style="margin:0;padding:0;background:#EFF6FF;font-family:'Helvetica Neue',Arial,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EFF6FF;padding:32px 16px;">
  <tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">

    <!-- Header -->
    <tr><td style="background:#1E40AF;border-radius:12px 12px 0 0;padding:24px 32px;">
      <p style="margin:0;font-size:15px;font-weight:700;color:#fff;">✍ UX Writing Hub</p>
      <p style="margin:4px 0 0;font-size:12px;color:rgba(255,255,255,0.65);">AI Workflow Audit Report</p>
    </td></tr>

    <!-- Body -->
    <tr><td style="background:#fff;padding:36px 32px;border-radius:0 0 12px 12px;border:1px solid #BFDBFE;border-top:none;">

      <p style="margin:0 0 24px;font-size:24px;font-weight:800;color:#1E293B;line-height:1.3;">
        Hey ${name}, here's your AI Workflow Audit. 👋
      </p>

      <!-- Stats row -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
        <tr>
          <td width="48%" style="background:#1E40AF;border-radius:10px;padding:20px;text-align:center;">
            <p style="margin:0;font-size:36px;font-weight:800;color:#fff;">${weeklyHoursSaved}</p>
            <p style="margin:4px 0 0;font-size:13px;color:rgba(255,255,255,0.8);">hours you could reclaim<br>every single week</p>
          </td>
          <td width="4%"></td>
          <td width="48%" style="background:#F0F6FF;border:1px solid #BFDBFE;border-radius:10px;padding:20px;text-align:center;">
            <p style="margin:0;font-size:36px;font-weight:800;color:#2563EB;">$${(salaryDelta / 1000).toFixed(0)}K</p>
            <p style="margin:4px 0 0;font-size:13px;color:#475569;">salary gap between<br>${displayRole}s with vs. without AI</p>
          </td>
        </tr>
      </table>

      <!-- Intro text -->
      <p style="margin:0 0 20px;font-size:15px;color:#475569;line-height:1.6;">
        PwC analyzed <strong>1 billion job postings</strong>. Content professionals with AI skills earn <strong>56% more</strong>.
        For someone in your role, that's the difference between <strong>$${(salaryBase / 1000).toFixed(0)}K and $${(salaryAI / 1000).toFixed(0)}K</strong>.
      </p>

      <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
        Based on your answers, here are your top ${top3.length} highest-leverage AI opportunities — ranked by time saved.
      </p>

      <!-- Top 3 wins -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        ${top3Html}
      </table>

      <!-- Bottleneck solution -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 28px;">
        <tr><td style="background:#1E3A8A;border-radius:10px;padding:22px 24px;">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.65);">Your Specific Bottleneck</p>
          <p style="margin:0 0 10px;font-size:17px;font-weight:700;color:#fff;">${btSolution.headline}</p>
          <p style="margin:0 0 14px;font-size:14px;color:rgba(255,255,255,0.85);line-height:1.6;">${btSolution.body}</p>
          <p style="margin:0;font-size:13px;color:#93C5FD;font-weight:600;">→ ${btSolution.action}</p>
        </td></tr>
      </table>

      <!-- CTA -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
        <tr><td align="center" style="background:#F0F6FF;border:1px solid #BFDBFE;border-radius:10px;padding:24px;">
          <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#1E293B;">Want the full interactive report?</p>
          <p style="margin:0 0 18px;font-size:14px;color:#475569;">See all your opportunities, prompts, and a personalized action plan in one place.</p>
          <a href="${reportUrl}" style="display:inline-block;background:#2563EB;color:#fff;font-size:15px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:8px;margin-bottom:10px;">View Your Full Report →</a>
          <br><a href="https://uxwritinghub.com/ai-powered-ux-content-design-systems-workshop/" style="display:inline-block;margin-top:10px;color:#2563EB;font-size:13px;font-weight:600;text-decoration:none;">Join the AI Content Design Workshop →</a>
        </td></tr>
      </table>

      <!-- Personal note -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #E2E8F0;padding-top:20px;margin-top:4px;">
        <tr><td style="padding-top:20px;">
          <p style="margin:0 0 12px;font-size:14px;color:#475569;line-height:1.6;">
            I've run this audit live with hundreds of UX writers. The people who act on even <em>one</em> of these wins in the next 7 days see immediate results.
          </p>
          <p style="margin:0;font-size:14px;color:#475569;line-height:1.6;">
            Reply to this email if you want to go deeper — I read every response personally.<br><br>
            — Yuval Keshtcher<br>
            <span style="color:#94A3B8;">UX Writing Hub</span>
          </p>
        </td></tr>
      </table>

    </td></tr>

    <!-- Footer -->
    <tr><td style="padding:20px 0;text-align:center;">
      <p style="margin:0;font-size:12px;color:#94A3B8;">
        © ${new Date().getFullYear()} UX Writing Hub ·
        <a href="https://uxwritinghub.com/privacy-policy" style="color:#94A3B8;">Unsubscribe</a>
      </p>
    </td></tr>

  </table>
  </td></tr>
</table>
</body></html>`;

  return {
    from: `"Yuval @ UX Writing Hub" <${process.env.GMAIL_USER}>`,
    to: report.email,
    subject: `${name}, your AI workflow audit is here (${weeklyHoursSaved}h/week found)`,
    html,
  };
}

// ── Admin notification email (sent to Yuval) ──
function buildAdminEmail(report) {
  const { name, email, displayRole, jobTitle, weeklyHoursSaved, aiLevel, timeAreas = [], bottleneck } = report;

  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;max-width:500px;">
  <h2 style="color:#1E40AF;margin:0 0 16px;">🎯 New Audit Lead</h2>
  <table cellpadding="6" style="font-size:14px;line-height:1.6;width:100%;">
    <tr><td><strong>Name:</strong></td><td>${name}</td></tr>
    <tr><td><strong>Email:</strong></td><td>${email}</td></tr>
    <tr><td><strong>Role:</strong></td><td>${displayRole}${jobTitle ? ` — ${jobTitle}` : ''}</td></tr>
    <tr><td><strong>AI level:</strong></td><td>${aiLevel}</td></tr>
    <tr><td><strong>Hours/week saved:</strong></td><td>${weeklyHoursSaved}h</td></tr>
    <tr><td><strong>Time sinks:</strong></td><td>${(timeAreas || []).join(', ')}</td></tr>
    <tr><td><strong>Bottleneck:</strong></td><td>${bottleneck}</td></tr>
  </table>
  </body></html>`;

  return {
    from: `"AI Workflow Audit" <${process.env.GMAIL_USER}>`,
    to: 'yuval.kesh@gmail.com',
    subject: `New audit lead: ${name} (${email}) — ${weeklyHoursSaved}h/week found`,
    html,
  };
}

// ── Send both emails ──
async function sendEmails(report, reportUrl) {
  const transport = createTransport();
  if (!transport) {
    console.warn('⚠  Email not sent — set GMAIL_USER + GMAIL_APP_PASSWORD in .env.local');
    return;
  }

  try {
    await transport.sendMail(buildLeadEmail(report, reportUrl));
    console.log(`✉  Email sent to ${report.email}`);
  } catch (err) {
    console.error('Lead email failed:', err.message);
  }

  try {
    await transport.sendMail(buildAdminEmail(report));
    console.log(`✉  Admin notification sent`);
  } catch (err) {
    console.error('Admin email failed:', err.message);
  }
}

module.exports = { sendEmails };
