const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Graceful development fallback when SMTP credentials are absent
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mail = getTransporter();
    const info = await mail.sendMail({
      from: process.env.EMAIL_FROM || 'SkillBloom <noreply@skillbloom.app>',
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html,
    });

    if (!process.env.SMTP_USER) {
      console.log(`[Email Dev Preview] To: ${to} | Subject: ${subject}`);
    }
    return info;
  } catch (err) {
    console.warn('Email notification skipped due to transport error:', err.message);
    return null;
  }
};

module.exports = { sendEmail };
