import { createClientFromRequest } from 'npm:@base44/sdk';

// Server-side phone + PIN check so the Participant entity never needs
// public read access and PINs never reach the browser.
//
// Lockout is best-effort (in-memory, per function instance): 5 wrong
// attempts on a phone number locks it for 15 minutes. Good enough to stop
// casual brute-forcing of a 4-digit PIN; not a substitute for real auth.
const attempts = new Map();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

const stripPin = ({ pin, ...safe }) => safe;

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405 });
  }
  const { phone, pin } = await req.json().catch(() => ({}));
  const clean = String(phone || '').replace(/[\s()-]/g, '');
  if (!clean || !/^\d{4}$/.test(String(pin || ''))) {
    return Response.json({ participant: null });
  }

  const now = Date.now();
  const prev = attempts.get(clean);
  if (prev && prev.until > now) {
    return Response.json(
      { error: 'locked', retryMinutes: Math.ceil((prev.until - now) / 60000) },
      { status: 429 }
    );
  }

  const base44 = createClientFromRequest(req);
  const matches = await base44.asServiceRole.entities.Participant.filter({ phone: clean });
  const found = (matches || []).find((p) => String(p.pin) === String(pin));

  if (!found) {
    const count = (prev && prev.until <= now && prev.until !== 0 ? 0 : prev?.count || 0) + 1;
    attempts.set(clean, { count, until: count >= MAX_ATTEMPTS ? now + LOCKOUT_MS : 0 });
    return Response.json({ participant: null });
  }

  attempts.delete(clean);
  return Response.json({ participant: stripPin(found) });
});
