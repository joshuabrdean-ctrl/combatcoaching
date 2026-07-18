import { useEffect, useState } from 'react';
import { Card, Select, Spinner } from '@/components/ui';
import { Request, Participant } from '@/api/entities';
import { formatDate } from '@/utils';

const TYPE_LABELS = {
  travel: '🚌 Travel help',
  foodbank: '🥫 Food bank referral',
  general: '💬 General',
  cohort2: '🥊 Cohort 2 interest',
  volunteering: '⭐ Volunteering interest',
};

const STATUS_STYLES = {
  new: 'bg-blue-100 text-blue-800',
  seen: 'bg-slate-100 text-slate-700',
  actioned: 'bg-green-100 text-green-800',
};

export default function AdminRequests() {
  const [requests, setRequests] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  async function load() {
    const [r, p] = await Promise.all([Request.list('-date_submitted', 500), Participant.list('name', 500)]);
    setRequests(r || []);
    setParticipants(p || []);
  }
  useEffect(() => {
    load();
  }, []);

  const participantOf = (id) => participants.find((p) => p.id === id);

  async function setStatus(req, status) {
    await Request.update(req.id, { status });
    setRequests(requests.map((r) => (r.id === req.id ? { ...r, status } : r)));
  }

  if (requests === null) return <Spinner />;

  const filtered = requests.filter(
    (r) =>
      (statusFilter === 'all' || r.status === statusFilter) &&
      (typeFilter === 'all' || r.type === typeFilter)
  );
  const newCount = requests.filter((r) => r.status === 'new').length;

  return (
    <>
      <h2 className="text-lg font-bold">
        Requests inbox{' '}
        {newCount > 0 && (
          <span className="ml-1 text-sm bg-blue-600 text-white rounded-full px-2 py-0.5">{newCount} new</span>
        )}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="seen">Seen</option>
          <option value="actioned">Actioned</option>
        </Select>
        <Select label="Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All types</option>
          {Object.entries(TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 && <Card><p className="text-slate-600">No requests match.</p></Card>}
      {filtered.map((r) => {
        const p = participantOf(r.participant_id);
        return (
          <Card key={r.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{p?.name || 'Unknown participant'}</p>
                <p className="text-sm text-slate-600">
                  {TYPE_LABELS[r.type] || r.type} · {formatDate(r.date_submitted)}
                </p>
                {p?.phone && <p className="text-sm text-slate-500">📞 {p.phone}</p>}
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLES[r.status] || ''}`}>
                {r.status}
              </span>
            </div>
            {r.note && <p className="mt-2 text-sm bg-slate-50 rounded-xl p-3">{r.note}</p>}
            <div className="flex gap-4 mt-3">
              {r.status !== 'seen' && (
                <button onClick={() => setStatus(r, 'seen')} className="text-sm font-semibold underline">
                  Mark seen
                </button>
              )}
              {r.status !== 'actioned' && (
                <button onClick={() => setStatus(r, 'actioned')} className="text-sm font-semibold text-green-700 underline">
                  Mark actioned
                </button>
              )}
              {r.status !== 'new' && (
                <button onClick={() => setStatus(r, 'new')} className="text-sm font-semibold text-blue-700 underline">
                  Back to new
                </button>
              )}
            </div>
          </Card>
        );
      })}
    </>
  );
}
