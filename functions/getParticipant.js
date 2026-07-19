import { createClientFromRequest } from 'npm:@base44/sdk';

// Fetch one participant by id, without the PIN. Used to restore a session
// from the id kept on the device. Ids are long random strings, so this
// exposes nothing enumerable — and the record itself is noticeboard-level
// (name, phone, cohort, status).
const stripPin = ({ pin, ...safe }) => safe;

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405 });
  }
  const { participantId } = await req.json().catch(() => ({}));
  if (!participantId) return Response.json({ participant: null });

  const base44 = createClientFromRequest(req);
  const matches = await base44.asServiceRole.entities.Participant.filter({ id: participantId });
  const found = (matches && matches[0]) || null;
  return Response.json({ participant: found ? stripPin(found) : null });
});
