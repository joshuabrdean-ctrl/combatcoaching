import { useEffect, useState } from 'react';
import { Card, Button, Input, Select, TextArea, Spinner } from '@/components/ui';
import { Announcement, Cohort } from '@/api/entities';
import { formatDate } from '@/utils';

const EMPTY = { title: '', body: '', cohort_id: '', urgent: false };

export default function AdminAnnouncements() {
  const [items, setItems] = useState(null);
  const [cohorts, setCohorts] = useState([]);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [a, c] = await Promise.all([Announcement.list('-date_posted', 200), Cohort.list('start_date', 100)]);
    setItems(a || []);
    setCohorts(c || []);
  }
  useEffect(() => {
    load();
  }, []);

  const cohortName = (id) => (id ? cohorts.find((c) => c.id === id)?.name || '—' : 'Everyone');

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...data } = form;
      if (!data.cohort_id) delete data.cohort_id;
      if (id) {
        await Announcement.update(id, data);
      } else {
        data.date_posted = new Date().toISOString();
        await Announcement.create(data);
      }
      setForm(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function toggleUrgent(a) {
    await Announcement.update(a.id, { urgent: !a.urgent });
    await load();
  }

  async function remove(id) {
    if (!window.confirm('Delete this announcement?')) return;
    await Announcement.delete(id);
    await load();
  }

  if (items === null) return <Spinner />;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Announcements</h2>
        <Button className="!w-auto" onClick={() => setForm({ ...EMPTY })}>+ New post</Button>
      </div>

      {form && (
        <Card>
          <form onSubmit={save} className="space-y-3">
            <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <TextArea label="Message" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
            <Select label="Who should see it?" value={form.cohort_id || ''} onChange={(e) => setForm({ ...form, cohort_id: e.target.value })}>
              <option value="">Everyone</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>{c.name} only</option>
              ))}
            </Select>
            <label className="flex items-center gap-3 py-1">
              <input
                type="checkbox"
                className="w-5 h-5"
                checked={!!form.urgent}
                onChange={(e) => setForm({ ...form, urgent: e.target.checked })}
              />
              <span className="font-medium">⚠️ Urgent — show as a red banner on Home</span>
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{form.id ? 'Save changes' : 'Post it'}</Button>
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {items.length === 0 && <Card><p className="text-slate-600">Nothing posted yet.</p></Card>}
      {items.map((a) => (
        <Card key={a.id} className={a.urgent ? 'border-2 border-red-500' : ''}>
          <p className="font-bold">{a.title}</p>
          <p className="text-sm text-slate-600 whitespace-pre-wrap mt-1">{a.body}</p>
          <p className="text-xs text-slate-400 mt-2">
            {formatDate(a.date_posted)} · {cohortName(a.cohort_id)}
            {a.urgent && <span className="text-red-600 font-bold"> · URGENT</span>}
          </p>
          <div className="flex gap-4 mt-3">
            <button onClick={() => toggleUrgent(a)} className="text-sm font-semibold underline">
              {a.urgent ? 'Remove urgent' : 'Mark urgent'}
            </button>
            <button onClick={() => setForm({ ...a })} className="text-sm font-semibold underline">Edit</button>
            <button onClick={() => remove(a.id)} className="text-sm font-semibold text-red-600 underline">Delete</button>
          </div>
        </Card>
      ))}
    </>
  );
}
