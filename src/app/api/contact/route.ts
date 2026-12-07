import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';

export const runtime = 'nodejs';

const MAX_NAME = 120;
const MIN_NAME = 2;
const MAX_EMAIL = 254;
const MIN_MESSAGE = 10;
const MAX_MESSAGE = 2000;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 60 * 1000;

const EMAIL_PATTERN = /^[^\s@<>()[\]\\.,;:\s@"]+(\.[^\s@<>()[\]\\.,;:\s@"]+)*@[^\s@<>()[\]\\.,;:\s@"]+(\.[^\s@<>()[\]\\.,;:\s@"]+)+$/;

const rateStore = new Map<string, number[]>();
const duplicateStore = new Map<string, number>();

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  company?: unknown;
};

function hasHeaderInjection(value: string): boolean {
  return /[\r\n]/.test(value);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (rateStore.get(ip) ?? []).filter(stamp => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateStore.set(ip, recent);
  return false;
}

function isDuplicateSubmission(email: string, message: string, now: number): string | null {
  for (const [key, stamp] of duplicateStore.entries()) {
    if (now - stamp >= DUPLICATE_WINDOW_MS) duplicateStore.delete(key);
  }
  const digest = createHash('sha256').update(`${email}\0${message}`).digest('hex');
  const previous = duplicateStore.get(digest);
  if (previous !== undefined && now - previous < DUPLICATE_WINDOW_MS) {
    return null;
  }
  return digest;
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot check: hidden field must remain empty.
  if (typeof body.company === 'string' && body.company.trim().length > 0) {
    return NextResponse.json({ ok: false, error: 'Unable to process submission.' }, { status: 400 });
  }

  const rawName = typeof body.name === 'string' ? body.name.trim() : '';
  const rawEmail = typeof body.email === 'string' ? body.email.trim() : '';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  const fieldErrors: Record<string, string> = {};

  if (!rawName || rawName.length < MIN_NAME || rawName.length > MAX_NAME || hasHeaderInjection(rawName)) {
    fieldErrors.name = `Please enter your name (${MIN_NAME}–${MAX_NAME} characters).`;
  }
  if (!rawEmail || rawEmail.length > MAX_EMAIL || hasHeaderInjection(rawEmail) || !EMAIL_PATTERN.test(rawEmail)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  if (!rawMessage || rawMessage.length < MIN_MESSAGE || rawMessage.length > MAX_MESSAGE) {
    fieldErrors.message = `Please enter a message (${MIN_MESSAGE}–${MAX_MESSAGE} characters).`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, error: 'Please check the highlighted fields and try again.', fieldErrors },
      { status: 400 },
    );
  }

  const now = Date.now();
  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp, now)) {
    return NextResponse.json(
      { ok: false, error: 'Too many messages sent recently. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': '600' } },
    );
  }

  const submissionDigest = isDuplicateSubmission(rawEmail.toLowerCase(), rawMessage, now);
  if (!submissionDigest) {
    return NextResponse.json(
      { ok: false, error: 'This message was already submitted. Please wait a moment before sending again.' },
      { status: 409 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'rohith8483@gmail.com';

  if (!apiKey || !fromEmail) {
    return NextResponse.json(
      {
        ok: false,
        code: 'SERVICE_UNCONFIGURED',
        error: `Direct email delivery is not configured yet. Please email ${toEmail} directly.`,
      },
      { status: 503 },
    );
  }

  const submittedAt = new Date(now).toISOString();
  const emailSubject = 'New Portfolio Inquiry';

  const textBody = [
    'New portfolio contact message',
    '-----------------------------',
    `Name: ${rawName}`,
    `Email: ${rawEmail}`,
    `Submitted (UTC): ${submittedAt}`,
    '',
    'Message:',
    rawMessage,
  ].join('\n');

  const htmlBody = `
    <div style="font-family:Inter,Arial,sans-serif;color:#101116;line-height:1.55;max-width:600px;">
      <p style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#555761;margin:0 0 16px;">
        Portfolio Contact Submission
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        <tr><td style="padding:6px 0;color:#555761;width:110px;">Name</td><td style="padding:6px 0;"><strong>${escapeHtml(rawName)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#555761;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(rawEmail)}">${escapeHtml(rawEmail)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#555761;">Submitted</td><td style="padding:6px 0;">${escapeHtml(submittedAt)}</td></tr>
      </table>
      <div style="border-top:1px solid #d5d7e0;padding-top:16px;white-space:pre-wrap;font-size:15px;">${escapeHtml(rawMessage)}</div>
    </div>
  `;

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: rawEmail,
        subject: emailSubject,
        text: textBody,
        html: htmlBody,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text().catch(() => '');
      console.error('Resend API rejected contact email:', resendResponse.status, errorText);
      return NextResponse.json(
        { ok: false, error: 'Email delivery failed. Please try again or email rohith8483@gmail.com directly.' },
        { status: 502 },
      );
    }

    const result = (await resendResponse.json()) as { id?: string };
    duplicateStore.set(submissionDigest, now);
    return NextResponse.json({ ok: true, id: result.id ?? null }, { status: 200 });
  } catch (error) {
    console.error('Contact API delivery error:', error);
    return NextResponse.json(
      { ok: false, error: 'Unable to reach the email service. Please try again shortly.' },
      { status: 502 },
    );
  }
}
