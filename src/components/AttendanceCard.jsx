import { useEffect, useState } from 'react';
import { Card } from './ui';
import { Attendance } from '@/api/entities';

// "Are you attending?" Yes/No for the participant's next session.
// Attendance is create-only for participants (updates are admin-only), so
// changing an answer creates a new record; the latest one per
// participant+session is the answer that counts.
export default function AttendanceCard({ participant, session }) {
  const [record, setRecord] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const existing = await Attendance.filter(
          { participant: participant.id, session: session.id },
          '-date_marked',
          1
        );
        setRecord((existing || [])[0] || null);
      } finally {
        setLoaded(true);
      }
    })();
  }, [participant.id, session.id]);

  async function answer(attending) {
    if (saving) return;
    setSaving(true);
    try {
      const data = {
        participant: participant.id,
        participant_name: participant.name,
        session: session.id,
        session_date: session.date_time,
        attended: attending,
        date_marked: new Date().toISOString(),
      };
      const saved = await Attendance.create(data);
      setRecord(saved && saved.id ? saved : data);
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return null;

  const answered = record != null;
  const yes = answered && record.attended === true;
  const no = answered && record.attended === false;

  return (
    <Card>
      <p className="font-bold text-lg">Are you attending?</p>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <button
          onClick={() => answer(true)}
          disabled={saving}
          className={`rounded-xl px-4 py-3 font-semibold text-base disabled:opacity-50 ${
            yes ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-900 active:bg-slate-200'
          }`}
        >
          👍 Yes
        </button>
        <button
          onClick={() => answer(false)}
          disabled={saving}
          className={`rounded-xl px-4 py-3 font-semibold text-base disabled:opacity-50 ${
            no ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-900 active:bg-slate-200'
          }`}
        >
          👎 No
        </button>
      </div>
      {answered && (
        <p className="text-sm text-slate-600 mt-3">
          {yes
            ? 'Great — see you there! Tap No if plans change.'
            : "No worries, thanks for letting us know. Tap Yes if plans change."}
        </p>
      )}
    </Card>
  );
}
