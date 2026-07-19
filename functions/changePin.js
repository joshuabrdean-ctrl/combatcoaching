import { createClientFromRequest } from 'npm:@base44/sdk';

// Change a participant's PIN after verifying the current one server-side.
// The Participant entity has no public update access, so this function is
// the only way participants can change their PIN from the app.
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405 });
  }
  const { participantId, currentPin, newPin } = await req.json().catch(() => ({}));
  if (!participantId || !/^\d{4}$/.test(String(newPin || ''))) {
    return Response.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  const base44 = createClientFromRequest(req);
  const matches = await base44.asServiceRole.entities.Participant.filter({ id: participantId });
  const found = (matches && matches[0]) || null;
  if (!found || String(found.pin) !== String(currentPin)) {
    return Response.json({ ok: false, error: 'wrong_pin' });
  }

  await base44.asServiceRole.entities.Participant.update(participantId, { pin: String(newPin) });
  return Response.json({ ok: true });
});
