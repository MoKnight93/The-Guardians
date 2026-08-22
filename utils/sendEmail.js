const nodemailer = require('nodemailer');

function isEmailEnabled() {
  return process.env.ENABLE_WAITLIST_EMAIL === 'true';
}

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendWaitlistWelcomeEmail({ to, name }) {
  if (!isEmailEnabled()) return;

  const fromName = process.env.MAIL_FROM_NAME || 'Our Team';
  const fromEmail = process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER;

  await getTransporter().sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject: 'You have been added to the waitlist ✅',
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>Hi ${name} 👋</h2>
        <p>We've received your details and added you to our waitlist.</p>
        <p>We'll reach out to you soon with updates.</p>
        <p>Thanks for your interest 🙏</p>
      </div>
    `,
  });
}

module.exports = { sendWaitlistWelcomeEmail, isEmailEnabled };
