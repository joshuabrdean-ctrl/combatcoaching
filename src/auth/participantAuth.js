import { useEffect, useState } from 'react';
import { Cohort } from '@/api/entities';
import { participantLogin, getParticipant } from '@/api/functions';

const STORAGE_KEY = 'openmat_participant_id';

export function normalisePhone(phone) {
  return (phone || '').replace(/[\s()-]/g, '');
}

// Phone + 4-digit PIN sign-in, verified server-side (functions/participantLogin.js)
// so PINs never reach the browser. Returns:
//   { participant }                      on success
//   { error: 'invalid' }                 wrong phone/PIN
//   { error: 'locked', minutes }         too many wrong attempts
export async function loginWithPhonePin(phone, pin) {
  const clean = normalisePhone(phone);
  if (!clean || !/^\d{4}$/.test(pin)) return { error: 'invalid' };
  try {
    const res = await participantLogin({ phone: clean, pin });
    const p = res?.data?.participant;
    if (!p) return { error: 'invalid' };
    localStorage.setItem(STORAGE_KEY, p.id);
    return { participant: p };
  } catch (err) {
    if (err?.response?.status === 429) {
      return { error: 'locked', minutes: err.response?.data?.retryMinutes || 15 };
    }
    throw err;
  }
}

export function logoutParticipant() {
  localStorage.removeItem(STORAGE_KEY);
}

export async function currentParticipant() {
  const id = localStorage.getItem(STORAGE_KEY);
  if (!id) return null;
  try {
    const res = await getParticipant({ participantId: id });
    return res?.data?.participant || null;
  } catch {
    return null;
  }
}

// Loads the signed-in participant (fresh from the server) plus their cohort.
// Redirects to /login when nobody is signed in.
export function useParticipant() {
  const [participant, setParticipant] = useState(null);
  const [cohort, setCohort] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await currentParticipant();
      if (!alive) return;
      if (!p) {
        window.location.href = '/login';
        return;
      }
      setParticipant(p);
      if (p.cohort_id) {
        try {
          const cohorts = await Cohort.filter({ id: p.cohort_id });
          if (alive) setCohort((cohorts && cohorts[0]) || null);
        } catch {
          /* cohort lookup is non-critical */
        }
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return { participant, cohort, loading };
}
