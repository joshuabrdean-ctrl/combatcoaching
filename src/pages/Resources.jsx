import { useEffect, useState } from 'react';
import Layout from '@/Layout';
import { Card, Spinner } from '@/components/ui';
import { Resource } from '@/api/entities';
import { useParticipant } from '@/auth/participantAuth';

export default function Resources() {
  const { loading } = useParticipant();
  const [groups, setGroups] = useState(null);

  useEffect(() => {
    (async () => {
      const all = await Resource.list('order', 200);
      const byCategory = {};
      (all || []).forEach((r) => {
        const cat = r.category || 'Other';
        (byCategory[cat] = byCategory[cat] || []).push(r);
      });
      setGroups(byCategory);
    })();
  }, []);

  return (
    <Layout title="Useful links">
      {loading || groups === null ? (
        <Spinner />
      ) : Object.keys(groups).length === 0 ? (
        <Card>
          <p className="text-slate-600">Nothing here yet. Check back soon.</p>
        </Card>
      ) : (
        Object.entries(groups).map(([category, items]) => (
          <div key={category}>
            <h2 className="font-bold text-slate-700 mb-2">{category}</h2>
            <div className="space-y-3">
              {items.map((r) => (
                <a
                  key={r.id}
                  href={r.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-white rounded-2xl border border-slate-100 shadow-sm p-4 active:bg-slate-50"
                >
                  <p className="font-bold">{r.title} ↗</p>
                  {r.description && (
                    <p className="text-sm text-slate-600 mt-1">{r.description}</p>
                  )}
                </a>
              ))}
            </div>
          </div>
        ))
      )}
    </Layout>
  );
}
