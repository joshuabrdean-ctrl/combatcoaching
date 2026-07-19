import { useEffect, useState } from 'react';
import { Card, Button, Input, Select, TextArea, Spinner, StatusBadge, SESSION_TYPES } from '@/components/ui';
import { Session, Cohort, Attendance } from '@/api/entities';
import { formatDayTime } from '@/utils';

const EMPTY = { date_time: '', cohort_id: '', type: 'Striking/MMA', location: '', status: 'confirmed', notes: '' };

export default function AdminSessions() {
  const [sessions, setSessions] = useState(null);
  const [cohorts, setCohorts] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [form, setForm] = useState(null); // null = closed, {..., id?} = open
  const [busy, setBusy] = useState(false);

  async function load() {
    const [s, c, a] = await Promise.all([
      Session.list('date_time', 500),
      Cohort.list('start_date', 100),
      Attendance.list('-date_marked', 1000),
    ]);
    setSessions(s || []);
    setCohorts(c || []);
    setAttendance(a || []);
  }
  useEffect(() => {
    load();
  }, []);

  const cohortName = (id) => cohorts.find((c) => c.id === id)?.name || '—';
  // Latest answer per participant for a session ("Are you attending?" from the app).
  function rsvps(sessionId) {
    const seen = new Set();
    const yes = [];
    const no = [];
    for (const r of attendance) {
      if (r.session !== sessionId || seen.has(r.participant)) continue;
      seen.add(r.participant);
      (r.attended ? yes : no).push(r.participant_name || 'Unknown');
    }
    return { yes, no };
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...data } = form;
      data.date_time = new Date(data.date_time).toISOString();
      if (id) await Session.update(id, data);
      else await Session.create(data);
      setForm(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this session? Participants will no longer see it.')) return;
    await Session.delete(id);
    await load();
  }

  function edit(s) {
    // datetime-local wants "YYYY-MM-DDTHH:mm" in local time
    const d = new Date(s.date_time);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setForm({ ...s, date_time: local });
  }

  if (sessions === null) return <Spinner />;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Sessions</h2>
        <Button className="!w-auto" onClick={() => setForm({ ...EMPTY })}>
          + Add session
        </Button>
      </div>

      {form && (
        <Card>
          <form onSubmit={save} className="space-y-3">
            <Input label="Date and time" type="datetime-local" value={form.date_time} onChange={set('date_time')} required />
            <Select label="Cohort" value={form.cohort_id} onChange={set('cohort_id')} required>
              <option value="">Pick a cohort…</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select label="Type" value={form.type} onChange={set('type')}>
              {SESSION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
            <Input label="Location" value={form.location} onChange={set('location')} placeholder="e.g. Unit 5 Gym, Mill Road" required />
            <Select label="Status" value={form.status} onChange={set('status')}>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rescheduled">Rescheduled (new time)</option>
              <option value="moved">Moved (new location)</option>
            </Select>
            <TextArea label="Notes (participants see these)" value={form.notes || ''} onChange={set('notes')} placeholder="e.g. Bring water. Enter through the side door." />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{form.id ? 'Save changes' : 'Add session'}</Button>
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {sessions.length === 0 && <Card><p className="text-slate-600">No sessions yet.</p></Card>}
      {sessions.map((s) => (
        <Card key={s.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{formatDayTime(s.date_time)}</p>
              <p className="text-sm text-slate-600">
                {s.type} · {cohortName(s.cohort_id)} · 📍 {s.location}
              </p>
              {s.notes && <p className="text-sm text-slate-500 mt-1">{s.notes}</p>}
            </div>
            <StatusBadge status={s.status} />
          </div>
          {(() => {
            const { yes, no } = rsvps(s.id);
            if (yes.length === 0 && no.length === 0) return null;
            return (
              <div className="mt-2 text-sm">
                <p>
                  <span className="font-semibold text-green-700">👍 {yes.length} attending</span>
                  {' · '}
                  <span className="font-semibold text-red-700">👎 {no.length} not attending</span>
                </p>
                {yes.length > 0 && <p className="text-slate-500">Yes: {yes.join(', ')}</p>}
                {no.length > 0 && <p className="text-slate-500">No: {no.join(', ')}</p>}
              </div>
            );
          })()}
          <div className="flex gap-4 mt-3">
            <button onClick={() => edit(s)} className="text-sm font-semibold underline">Edit</button>
            <button onClick={() => remove(s.id)} className="text-sm font-semibold text-red-600 underline">Delete</button>
          </div>
        </Card>
      ))}
    </>
  );
}
