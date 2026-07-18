import { useEffect, useState } from 'react';
import Layout from '@/Layout';
import SessionCard from '@/components/SessionCard';
import { Card, Spinner } from '@/components/ui';
import { Session } from '@/api/entities';
import { useParticipant } from '@/auth/participantAuth';

export default function Schedule() {
  const { participant, loading } = useParticipant();
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    if (!participant) return;
    (async () => {
      if (!participant.cohort_id) {
        setSessions([]);
        return;
      }
      const all = await Session.filter(
        { cohort_id: participant.cohort_id },
        'date_time',
        200
      );
      const now = new Date().toISOString();
      setSessions((all || []).filter((s) => s.date_time >= now));
    })();
  }, [participant]);

  return (
    <Layout title="Schedule">
      {loading || sessions === null ? (
        <Spinner />
      ) : sessions.length === 0 ? (
        <Card>
          <p className="text-slate-600">No upcoming sessions yet. Check back soon.</p>
        </Card>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            Sessions marked <span className="font-semibold text-red-700">Cancelled</span> are not
            running. <span className="font-semibold text-amber-700">New time / New location</span>{' '}
            means something changed — check the details.
          </p>
          {sessions.map((s) => (
            <SessionCard key={s.id} session={s} />
          ))}
        </>
      )}
    </Layout>
  );
}
