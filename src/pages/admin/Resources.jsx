import { useEffect, useState } from 'react';
import { Card, Button, Input, TextArea, Spinner } from '@/components/ui';
import { Resource } from '@/api/entities';

const EMPTY = { title: '', category: '', link: '', description: '', order: 0 };

export default function AdminResources() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setItems((await Resource.list('order', 500)) || []);
  }
  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id, ...data } = form;
      data.order = Number(data.order) || 0;
      if (id) await Resource.update(id, data);
      else await Resource.create(data);
      setForm(null);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this resource?')) return;
    await Resource.delete(id);
    await load();
  }

  if (items === null) return <Spinner />;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Resources</h2>
        <Button className="!w-auto" onClick={() => setForm({ ...EMPTY })}>+ Add resource</Button>
      </div>

      {form && (
        <Card>
          <form onSubmit={save} className="space-y-3">
            <Input label="Title" value={form.title} onChange={set('title')} required />
            <Input label="Category" value={form.category} onChange={set('category')} placeholder="e.g. Mental health, Jobs, Training" required />
            <Input label="Link" type="url" value={form.link} onChange={set('link')} placeholder="https://…" required />
            <TextArea label="Short description (optional)" value={form.description || ''} onChange={set('description')} />
            <Input label="Order (lower shows first)" type="number" value={form.order} onChange={set('order')} />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{form.id ? 'Save changes' : 'Add resource'}</Button>
              <Button type="button" variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {items.length === 0 && <Card><p className="text-slate-600">No resources yet.</p></Card>}
      {items.map((r) => (
        <Card key={r.id}>
          <p className="font-bold">{r.title}</p>
          <p className="text-sm text-slate-600">
            {r.category} · order {r.order ?? 0}
          </p>
          <a href={r.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-700 underline break-all">
            {r.link}
          </a>
          {r.description && <p className="text-sm text-slate-500 mt-1">{r.description}</p>}
          <div className="flex gap-4 mt-3">
            <button onClick={() => setForm({ ...r })} className="text-sm font-semibold underline">Edit</button>
            <button onClick={() => remove(r.id)} className="text-sm font-semibold text-red-600 underline">Delete</button>
          </div>
        </Card>
      ))}
    </>
  );
}
