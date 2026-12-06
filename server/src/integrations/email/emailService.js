import nodemailer from 'nodemailer';
import env from '../../config/env.js';
import logger from '../../config/logger.js';

let transporter = null;

if (env.smtpHost && env.smtpUser && env.smtpPass) {
  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  });
}

export async function sendEmail({ to, subject, html }) {
  if (!transporter) {
    logger.info('Email (dev fallback)', { to, subject });
    return { delivered: false, preview: html };
  }

  const info = await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject,
    html,
  });
  return { delivered: true, messageId: info.messageId };
}
