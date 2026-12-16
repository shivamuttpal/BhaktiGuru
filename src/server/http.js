import { NextResponse } from 'next/server';
import { SupporterError } from './supporter.service';
import { RazorpayError } from './razorpay';

/** Same JSON envelope as the original Express backend: { success, message, data }. */
export const ok = (data, message = 'Success', init) => NextResponse.json({ success: true, message, data }, init);
export const fail = (message, status = 400, errors) => NextResponse.json({ success: false, message, errors }, { status });

export function handleError(error, where) {
  if (error instanceof SupporterError || error instanceof RazorpayError) return fail(error.message, error.statusCode);
  console.error(`[Supporters] ${where} failed:`, error);
  return fail('Something went wrong. Please try again.', 500);
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/**
 * Best-effort rate limit: 10 requests per minute per IP, per warm instance.
 * Serverless instances do not share memory, so this only slows down bursts;
 * add Vercel Firewall rate-limit rules (or Upstash) for a hard global limit.
 */
const hits = new Map();
export function rateLimited(req, { max = 10, windowMs = 60_000 } = {}) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > windowMs) {
    hits.set(ip, { start: now, count: 1 });
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

export const TOO_MANY = () => fail('Too many attempts. Please wait a minute and try again.', 429);
