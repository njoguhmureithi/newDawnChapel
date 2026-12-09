import nodemailer from 'nodemailer';

/**
 * SMTP transactional email (nodemailer). Used for the book download-link
 * emails sent when an admin approves a purchase. When SMTP is not configured
 * the send fails gracefully and the admin UI reports that email is disabled.
 */

const HOST = process.env.SMTP_HOST ?? '';
const PORT = Number(process.env.SMTP_PORT || '587');
const SECURE = process.env.SMTP_SECURE === 'true' || PORT === 465;
const USER = process.env.SMTP_USER ?? '';
const PASSWORD = process.env.SMTP_PASSWORD ?? '';
const FROM = process.env.MAIL_FROM ?? 'New Dawn Chapel <no-reply@newdawnchapel.org>';

export function isMailConfigured(): boolean {
  return Boolean(HOST && USER && PASSWORD);
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: HOST,
      port: PORT,
      secure: SECURE,
      auth: { user: USER, pass: PASSWORD },
    });
  }
  return transporter;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendMail(message: MailMessage): Promise<void> {
  if (!isMailConfigured()) {
    throw new Error('SMTP is not configured (set SMTP_HOST / SMTP_USER / SMTP_PASSWORD).');
  }
  await getTransporter().sendMail({ from: FROM, ...message });
}

export async function sendBookDownloadLink(options: {
  to: string;
  buyerName: string;
  bookTitle: string;
  downloadUrl: string | null;
  buyUrl: string | null;
}): Promise<void> {
  const { to, buyerName, bookTitle, downloadUrl, buyUrl } = options;
  const greeting = `Hi ${buyerName},`;
  const link = downloadUrl ?? buyUrl;

  if (!link) {
    throw new Error(
      `Book "${bookTitle}" has no file or buy URL attached — cannot send a download link.`,
    );
  }

  const text = [
    greeting,
    '',
    `Thank you for purchasing "${bookTitle}" from New Dawn Chapel.`,
    'Your payment has been confirmed. Download your copy here:',
    link,
    '',
    'If the button does not work, copy and paste the link into your browser.',
    '',
    'Blessings,',
    'New Dawn Chapel',
  ].join('\n');

  const html = [
    `<p>${greeting}</p>`,
    `<p>Thank you for purchasing <strong>${escapeHtml(bookTitle)}</strong> from New Dawn Chapel.</p>`,
    '<p>Your payment has been confirmed. Download your copy here:</p>',
    `<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p>`,
    '<p>Blessings,<br/>New Dawn Chapel</p>',
  ].join('\n');

  await sendMail({
    to,
    subject: `Your copy of "${bookTitle}" — New Dawn Chapel`,
    text,
    html,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
