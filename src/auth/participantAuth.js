import { useEffect, useState } from 'react';
import { Participant, Cohort } from '@/api/entities';

const STORAGE_KEY = 'openmat_participant_id';

export function normalisePhone(phone) {
  return (phone || '').replace(/[\s()-]/g, '');
}

// Phone + 4-digit PIN sign-in. Returns the participant record or null.
export async function loginWithPhonePin(phone, pin) {
  const clean = normalisePhone(phone);
  if (!clean || !/^\d{4}$/.test(pin)) return null;
  const matches = await Participant.filter({ phone: clean });
  const found = (matches || []).find((p) => String(p.pin) === pin);
  if (!found) return null;
  localStorage.setItem(STORAGE_KEY, found.id);
  return found;
}

export function logoutParticipant() {
  localStorage.removeItem(STORAGE_KEY);
}

export async function currentParticipant() {
  const id = localStorage.getItem(STORAGE_KEY);
  if (!id) return null;
  try {
    const matches = await Participant.filter({ id });
    return (matches && matches[0]) || null;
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
