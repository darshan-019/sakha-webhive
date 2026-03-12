import nodemailer from "nodemailer";

function makeTransport() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const secure = (process.env.SMTP_SECURE || "true") === "true";
  const user = "codee7499@gmail.com";
  const pass = "tkfzofbjviqaefpk";
  if (!user || !pass) {
    throw new Error("SMTP credentials missing");
  }
  const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
  const from = (process.env.SMTP_FROM && String(process.env.SMTP_FROM).trim()) || `SAKHA Admin <${user}>`;
  return { transporter, from };
}

export async function sendCounselorApprovalEmail(to, name) {
  const { transporter, from } = makeTransport();
  const subject = "Your Counselor Application — Approved";
  const html = `
  <div style="font-family:Segoe UI,Arial,sans-serif;color:#2D3142">
    <h2 style="margin:0 0 10px">Welcome to Sakha, ${escapeHtml(name || "")}</h2>
    <p>We're pleased to inform you that your application has been approved.</p>
    <p>You can now sign in to your counselor portal and start accepting sessions.</p>
    <p style="margin:18px 0"><a href="#" style="display:inline-block;background:#0EA5E9;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open Counselor Portal</a></p>
    <p>If you have any questions, reply to this email.</p>
    <p style="color:#6B7280;font-size:12px;margin-top:22px">— Sakha Admin Team</p>
  </div>`;
  await transporter.sendMail({ from, to, subject, html });
}

export async function sendCounselorRejectionEmail(to, name, reason) {
  const { transporter, from } = makeTransport();
  const subject = "Your Counselor Application — Decision";
  const html = `
  <div style="font-family:Segoe UI,Arial,sans-serif;color:#2D3142">
    <h2 style="margin:0 0 10px">Application Update, ${escapeHtml(name || "")}</h2>
    <p>Thank you for your interest in joining Sakha as a counselor.</p>
    <p>After careful review, we’re unable to approve your application at this time.</p>
    ${reason ? `<p><strong>Reason:</strong> ${escapeHtml(reason)}</p>` : ""}
    <p>You’re welcome to reapply in the future. If you believe this decision was made in error, reply to this email with any additional information.</p>
    <p style="color:#6B7280;font-size:12px;margin-top:22px">— Sakha Admin Team</p>
  </div>`;
  await transporter.sendMail({ from, to, subject, html });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}
