import { useEffect, useState } from 'react';
import Layout from '@/Layout';
import { Card, Spinner } from '@/components/ui';
import { Announcement } from '@/api/entities';
import { useParticipant } from '@/auth/participantAuth';
import { formatDate } from '@/utils';

export default function Announcements() {
  const { participant, loading } = useParticipant();
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!participant) return;
    (async () => {
      const all = await Announcement.list('-date_posted', 100);
      // Show general announcements (no cohort) plus ones for their cohort.
      setItems(
        (all || []).filter((a) => !a.cohort_id || a.cohort_id === participant.cohort_id)
      );
    })();
  }, [participant]);

  return (
    <Layout title="News">
      {loading || items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <Card>
          <p className="text-slate-600">Nothing posted yet. Check back soon.</p>
        </Card>
      ) : (
        items.map((a) => (
          <Card key={a.id} className={a.urgent ? 'border-2 border-red-500' : ''}>
            {a.urgent && (
              <p className="text-xs font-bold uppercase tracking-wide text-red-600 mb-1">
                ⚠️ Important
              </p>
            )}
            <p className="font-bold text-lg">{a.title}</p>
            <p className="text-slate-700 mt-1 whitespace-pre-wrap">{a.body}</p>
            <p className="text-xs text-slate-400 mt-3">{formatDate(a.date_posted)}</p>
          </Card>
        ))
      )}
    </Layout>
  );
}
