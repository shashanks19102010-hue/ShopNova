import nodemailer from "nodemailer";
import { env } from "../config/env";
export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
    if (env.NODE_ENV !== "production") console.info(`[mail:dev] Password reset link for ${to}: ${resetUrl}`);
    return;
  }
  const transporter = nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } });
  await transporter.sendMail({ from: env.EMAIL_FROM, to, subject: "Reset your SuperNova password", text: `Use this link within 30 minutes to reset your password: ${resetUrl}`, html: `<p>Use the secure link below within 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p>` });
}
