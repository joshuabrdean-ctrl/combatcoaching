import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/Layout';
import { Card, Button, Input, Spinner } from '@/components/ui';
import { changePin } from '@/api/functions';
import { useParticipant, logoutParticipant } from '@/auth/participantAuth';

export default function Profile() {
  const { participant, cohort, loading } = useParticipant();
  const [showPinForm, setShowPinForm] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [message, setMessage] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);

  async function handlePinChange(e) {
    e.preventDefault();
    setMessage(null);
    if (!/^\d{4}$/.test(newPin)) {
      setMessage({ ok: false, text: 'Your new PIN must be 4 numbers.' });
      return;
    }
    if (newPin !== confirmPin) {
      setMessage({ ok: false, text: "The two new PINs don't match." });
      return;
    }
    setBusy(true);
    try {
      // Current PIN is checked server-side (functions/changePin.js).
      const res = await changePin({ participantId: participant.id, currentPin, newPin });
      if (res?.data?.ok) {
        setMessage({ ok: true, text: 'PIN changed. Use the new one next time you sign in.' });
        setShowPinForm(false);
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
      } else {
        setMessage({ ok: false, text: "That current PIN isn't right. Try again." });
      }
    } catch {
      setMessage({ ok: false, text: "That didn't save. Try again." });
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    logoutParticipant();
    window.location.href = '/login';
  }

  if (loading) {
    return (
      <Layout title="Your profile">
        <Spinner />
      </Layout>
    );
  }

  return (
    <Layout title="Your profile">
      <Card>
        <dl className="space-y-3">
          <div>
            <dt className="text-sm text-slate-500">Name</dt>
            <dd className="font-bold text-lg">{participant.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Group</dt>
            <dd className="font-semibold">{cohort?.name || 'Not in a group yet'}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Phone</dt>
            <dd className="font-semibold">{participant.phone}</dd>
          </div>
        </dl>
        <p className="text-xs text-slate-400 mt-3">
          Need to change your name or number? Ask a coach.
        </p>
      </Card>

      {message && (
        <p
          className={`rounded-xl p-3 text-sm font-medium ${
            message.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </p>
      )}

      {!showPinForm ? (
        <Button variant="secondary" onClick={() => setShowPinForm(true)}>
          Change my PIN
        </Button>
      ) : (
        <Card>
          <form onSubmit={handlePinChange} className="space-y-4">
            <Input
              label="Current PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
              required
            />
            <Input
              label="New PIN (4 numbers)"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              required
            />
            <Input
              label="Type the new PIN again"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
              required
            />
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save new PIN'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowPinForm(false)}>
              Cancel
            </Button>
          </form>
        </Card>
      )}

      <Link to="/resources" className="block">
        <Button variant="secondary">Useful links</Button>
      </Link>

      <Button variant="danger" onClick={handleLogout}>
        Sign out
      </Button>
    </Layout>
  );
}
