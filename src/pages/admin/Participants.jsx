import { useEffect, useState } from 'react';
import { Card, Button, Input, Select, Spinner } from '@/components/ui';
import { Participant, Cohort } from '@/api/entities';
import { normalisePhone } from '@/auth/participantAuth';
import { formatDate } from '@/utils';

const EMPTY = { name: '', phone: '', email: '', cohort_id: '', status: 'active', pin: '' };

const STATUS_LABELS = {
  active: 'Active',
  completed: 'Completed',
  withdrawn: 'Withdrawn',
  'alumni-volunteer': 'Alumni volunteer',
};

export default function AdminParticipants() {
  const [participants, setParticipants] = useState(null);
  const [cohorts, setCohorts] = useState([]);
  const [form, setForm] = useState(null);
  const [cohortForm, setCohortForm] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [p, c] = await Promise.all([Participant.list('name', 500), Cohort.list('start_date', 100)]);
    setParticipants(p || []);
    setCohorts(c || []);
  }
  useEffect(() => {
    load();
  }, []);

  const cohortName = (id) => cohorts.find((c) => c.id === id)?.name || 'No cohort';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...data } = form;
      data.phone = normalisePhone(data.phone);
      if (!data.email) delete data.email;
      if (!data.cohort_id) delete data.cohort_id;
      if (id) await Participant.update(id, data);
      else await Participant.create(data);
      setForm(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function saveCohort(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...data } = cohortForm;
      if (id) await Cohort.update(id, data);
      else await Cohort.create(data);
      setCohortForm(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this participant? This cannot be undone.')) return;
    await Participant.delete(id);
    await load();
  }

  function randomPin() {
    setForm({ ...form, pin: String(Math.floor(1000 + Math.random() * 9000)) });
  }

  if (participants === null) return <Spinner />;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Participants</h2>
        <Button className="!w-auto" onClick={() => setForm({ ...EMPTY })}>+ Add person</Button>
      </div>

      {form && (
        <Card>
          <form onSubmit={save} className="space-y-3">
            <Input label="Full name" value={form.name} onChange={set('name')} required />
            <Input label="Phone (they sign in with this)" type="tel" value={form.phone} onChange={set('phone')} required />
            <Input label="Email (optional)" type="email" value={form.email || ''} onChange={set('email')} />
            <Select label="Cohort" value={form.cohort_id || ''} onChange={set('cohort_id')}>
              <option value="">No cohort yet</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select label="Status" value={form.status} onChange={set('status')}>
              {Object.entries(STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </Select>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input label="4-digit PIN" inputMode="numeric" maxLength={4} value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })} required />
              </div>
              <Button type="button" variant="secondary" className="!w-auto" onClick={randomPin}>
                Random
              </Button>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{form.id ? 'Save changes' : 'Add person'}</Button>
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {participants.length === 0 && <Card><p className="text-slate-600">Nobody added yet.</p></Card>}
      {participants.map((p) => (
        <Card key={p.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{p.name}</p>
              <p className="text-sm text-slate-600">📞 {p.phone}{p.email ? ` · ✉️ ${p.email}` : ''}</p>
              <p className="text-sm text-slate-500">{cohortName(p.cohort_id)} · PIN: {p.pin}</p>
            </div>
            <span className="rounded-full px-3 py-1 text-sm font-semibold bg-slate-100 text-slate-700">
              {STATUS_LABELS[p.status] || p.status}
            </span>
          </div>
          <div className="flex gap-4 mt-3">
            <button onClick={() => setForm({ ...p })} className="text-sm font-semibold underline">Edit</button>
            <button onClick={() => remove(p.id)} className="text-sm font-semibold text-red-600 underline">Delete</button>
          </div>
        </Card>
      ))}

      <div className="flex items-center justify-between pt-6">
        <h2 className="text-lg font-bold">Cohorts</h2>
        <Button className="!w-auto" variant="secondary"
          onClick={() => setCohortForm({ name: '', start_date: '', end_date: '', status: 'recruiting' })}>
          + Add cohort
        </Button>
      </div>

      {cohortForm && (
        <Card>
          <form onSubmit={saveCohort} className="space-y-3">
            <Input label="Name" value={cohortForm.name}
              onChange={(e) => setCohortForm({ ...cohortForm, name: e.target.value })}
              placeholder="e.g. Cohort 1 — Spring 2026" required />
            <Input label="Start date" type="date" value={cohortForm.start_date}
              onChange={(e) => setCohortForm({ ...cohortForm, start_date: e.target.value })} required />
            <Input label="End date" type="date" value={cohortForm.end_date}
              onChange={(e) => setCohortForm({ ...cohortForm, end_date: e.target.value })} required />
            <Select label="Status" value={cohortForm.status}
              onChange={(e) => setCohortForm({ ...cohortForm, status: e.target.value })}>
              <option value="recruiting">Recruiting</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </Select>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{cohortForm.id ? 'Save changes' : 'Add cohort'}</Button>
              <Button type="button" variant="secondary" onClick={() => setCohortForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {cohorts.map((c) => (
        <Card key={c.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{c.name}</p>
              <p className="text-sm text-slate-600">
                {formatDate(c.start_date)} → {formatDate(c.end_date)}
              </p>
            </div>
            <span className="rounded-full px-3 py-1 text-sm font-semibold bg-slate-100 text-slate-700">{c.status}</span>
          </div>
          <div className="flex gap-4 mt-3">
            <button onClick={() => setCohortForm({ ...c })} className="text-sm font-semibold underline">Edit</button>
          </div>
        </Card>
      ))}
    </>
  );
}
