import { useState } from 'react';
import { loginWithPhonePin } from '@/auth/participantAuth';
import { Button, Input, Card } from '@/components/ui';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await loginWithPhonePin(phone, pin);
      if (res.participant) {
        window.location.href = '/';
      } else if (res.error === 'locked') {
        setError(`Too many tries. Wait ${res.minutes} minutes, then try again.`);
      } else {
        setError("That phone number and PIN don't match. Check and try again.");
      }
    } catch {
      setError("Something went wrong. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto px-4 flex flex-col justify-center">
      <div className="text-center mb-8">
        <p className="text-5xl mb-3">🥋</p>
        <h1 className="text-3xl font-extrabold">The Open Mat</h1>
        <p className="text-slate-600 mt-2">Sign in with your phone number and PIN</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Your phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="07123 456789"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            label="Your 4-digit PIN"
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            placeholder="••••"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            required
          />
          {error && (
            <p className="text-red-700 bg-red-50 rounded-xl p-3 text-sm font-medium">{error}</p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>
      <p className="text-center text-sm text-slate-500 mt-6">
        Forgotten your PIN? Ask a coach at your next session — they can reset it for you.
      </p>
    </div>
  );
}
