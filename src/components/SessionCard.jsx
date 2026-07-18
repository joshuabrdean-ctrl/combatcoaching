import { Card, StatusBadge } from './ui';
import { formatDay, formatTime } from '@/utils';

export default function SessionCard({ session, highlight = false }) {
  const cancelled = session.status === 'cancelled';
  return (
    <Card
      className={`${highlight ? 'border-2 border-slate-900' : ''} ${cancelled ? 'opacity-80' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-lg font-bold ${cancelled ? 'line-through text-slate-500' : ''}`}>
            {formatDay(session.date_time)}
          </p>
          <p className={`text-slate-700 ${cancelled ? 'line-through text-slate-400' : ''}`}>
            {formatTime(session.date_time)} · {session.type}
          </p>
          <p className="text-slate-600 text-sm mt-1">📍 {session.location}</p>
        </div>
        <StatusBadge status={session.status} />
      </div>
      {session.notes && (
        <p className="mt-3 text-sm bg-slate-50 rounded-xl p-3 text-slate-700">{session.notes}</p>
      )}
    </Card>
  );
}
