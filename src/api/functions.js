import { base44 } from './base44Client';

// Backend functions (see functions/ at the repo root). These run on the
// server so participant PINs are checked and changed without the
// Participant entity being publicly readable or writable.
export const participantLogin = base44.functions.participantLogin;
export const getParticipant = base44.functions.getParticipant;
export const changePin = base44.functions.changePin;
