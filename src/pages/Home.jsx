import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/Layout';
import SessionCard from '@/components/SessionCard';
import AttendanceCard from '@/components/AttendanceCard';
import { Card, Spinner } from '@/components/ui';
import { Session, Announcement } from '@/api/entities';
import { useParticipant } from '@/auth/participantAuth';

export default function Home() {
  const { participant, loading } = useParticipant();
  const [nextSession, setNextSession] = useState(null);
  const [urgent, setUrgent] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!participant) return;
    (async () => {
      try {
        const now = new Date().toISOString();
        const [sessions, announcements] = await Promise.all([
          participant.cohort_id
            ? Session.filter({ cohort_id: participant.cohort_id }, 'date_time', 100)
            : Promise.resolve([]),
          Announcement.filter({ urgent: true }, '-date_posted', 20),
        ]);
        const upcoming = (sessions || []).filter((s) => s.date_time >= now);
        setNextSession(upcoming[0] || null);
        const relevant = (announcements || []).find(
          (a) => !a.cohort_id || a.cohort_id === participant.cohort_id
        );
        setUrgent(relevant || null);
      } finally {
        setReady(true);
      }
    })();
  }, [participant]);

  if (loading || !ready) {
    return (
      <Layout title="The Open Mat">
        <Spinner />
      </Layout>
    );
  }

  const firstName = (participant?.name || '').split(' ')[0];

  return (
    <Layout title={`Hi ${firstName} 👋`}>
      {urgent && (
        <Link to="/news" className="block">
          <div className="bg-red-600 text-white rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wide mb-1">⚠️ Important</p>
            <p className="font-bold">{urgent.title}</p>
            <p className="text-sm text-red-100 mt-1">Tap to read more</p>
          </div>
        </Link>
      )}

      <div>
        <h2 className="font-bold text-slate-700 mb-2">Your next session</h2>
        {nextSession ? (
          <>
            <SessionCard session={nextSession} highlight />
            {nextSession.status !== 'cancelled' && (
              <div className="mt-3">
                <AttendanceCard participant={participant} session={nextSession} />
              </div>
            )}
          </>
        ) : (
          <Card>
            <p className="text-slate-600">
              No sessions booked in yet. Check back soon, or look at{' '}
              <Link to="/news" className="font-semibold underline">
                News
              </Link>{' '}
              for updates.
            </p>
          </Card>
        )}
      </div>

      <div>
        <h2 className="font-bold text-slate-700 mb-2">Quick links</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/schedule" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
            <p className="text-2xl mb-1">📅</p>
            <p className="font-semibold text-sm">Full schedule</p>
          </Link>
          <Link to="/support" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
            <p className="text-2xl mb-1">🤝</p>
            <p className="font-semibold text-sm">Ask for support</p>
          </Link>
          <Link to="/resources" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
            <p className="text-2xl mb-1">🔗</p>
            <p className="font-semibold text-sm">Useful links</p>
          </Link>
          <Link to="/news" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
            <p className="text-2xl mb-1">📣</p>
            <p className="font-semibold text-sm">News</p>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
