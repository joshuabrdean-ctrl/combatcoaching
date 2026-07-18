import { useState } from 'react';
import Layout from '@/Layout';
import { Card, Button, TextArea, Spinner } from '@/components/ui';
import { Request } from '@/api/entities';
import { useParticipant } from '@/auth/participantAuth';

// Plain-language options mapped to the Request.type values staff see.
const OPTIONS = [
  { value: 'travel', icon: '🚌', label: 'Help with travel', hint: 'Bus fare, getting to sessions' },
  { value: 'foodbank', icon: '🥫', label: 'Food bank referral', hint: 'We can sort a referral for you' },
  { value: 'cohort2', icon: '🥊', label: 'Join the next group', hint: 'Tell us you want a place' },
  { value: 'volunteering', icon: '⭐', label: 'Volunteer with us', hint: 'Help out at future sessions' },
  { value: 'general', icon: '💬', label: 'Something else', hint: 'Anything at all — just ask' },
];

export default function Support() {
  const { participant, loading } = useParticipant();
  const [type, setType] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await Request.create({
        participant_id: participant.id,
        type,
        note,
        status: 'new',
        date_submitted: new Date().toISOString(),
      });
      setDone(true);
    } catch {
      setError("That didn't send. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <Layout title="Support">
        <Spinner />
      </Layout>
    );
  }

  if (done) {
    return (
      <Layout title="Support">
        <Card className="text-center py-10">
          <p className="text-5xl mb-3">✅</p>
          <p className="text-xl font-bold">Got it!</p>
          <p className="text-slate-600 mt-2">
            The team will see this soon. If it's urgent, speak to a coach at your next session.
          </p>
          <Button
            variant="secondary"
            className="mt-6"
            onClick={() => {
              setDone(false);
              setType(null);
              setNote('');
            }}
          >
            Ask for something else
          </Button>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout title="Ask for support">
      {!type ? (
        <>
          <p className="text-slate-600">What do you need? Tap one:</p>
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setType(o.value)}
              className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4 text-left active:bg-slate-50"
            >
              <span className="text-3xl">{o.icon}</span>
              <span>
                <span className="block font-bold">{o.label}</span>
                <span className="block text-sm text-slate-500">{o.hint}</span>
              </span>
            </button>
          ))}
        </>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <p className="font-bold mb-1">{OPTIONS.find((o) => o.value === type)?.label}</p>
            <button type="button" onClick={() => setType(null)} className="text-sm text-slate-500 underline">
              ← Pick something different
            </button>
          </Card>
          <TextArea
            label="Tell us a bit more (optional)"
            placeholder="Anything you want us to know…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          {error && (
            <p className="text-red-700 bg-red-50 rounded-xl p-3 text-sm font-medium">{error}</p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send'}
          </Button>
        </form>
      )}
    </Layout>
  );
}
