import { useEffect, useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { User } from '@/api/entities';
import { Button, Spinner, Card } from '@/components/ui';

const tabs = [
  { to: '/staff/sessions', label: 'Sessions' },
  { to: '/staff/announcements', label: 'News' },
  { to: '/staff/requests', label: 'Inbox' },
  { to: '/staff/resources', label: 'Resources' },
  { to: '/staff/participants', label: 'People' },
];

// Staff area: Base44 built-in auth (email/password) + admin role required.
export default function AdminLayout() {
  const [state, setState] = useState('loading'); // loading | anon | denied | ok

  useEffect(() => {
    User.me()
      .then((u) => setState(u && u.role === 'admin' ? 'ok' : 'denied'))
      .catch(() => setState('anon'));
  }, []);

  if (state === 'loading') return <Spinner />;

  if (state === 'anon') {
    return (
      <div className="min-h-screen max-w-lg mx-auto px-4 flex flex-col justify-center">
        <Card className="text-center py-10">
          <p className="text-4xl mb-3">🔐</p>
          <h1 className="text-xl font-bold mb-2">Staff sign in</h1>
          <p className="text-slate-600 mb-6">This area is for The Open Mat staff only.</p>
          <Button onClick={() => User.login()}>Sign in</Button>
        </Card>
      </div>
    );
  }

  if (state === 'denied') {
    return (
      <div className="min-h-screen max-w-lg mx-auto px-4 flex flex-col justify-center">
        <Card className="text-center py-10">
          <p className="text-4xl mb-3">🚫</p>
          <h1 className="text-xl font-bold mb-2">No access</h1>
          <p className="text-slate-600 mb-6">
            Your account doesn't have staff access. Ask an admin to add you.
          </p>
          <Button variant="secondary" onClick={() => User.logout()}>
            Sign out
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-2xl mx-auto pb-10">
      <header className="px-4 pt-6 pb-2 flex items-center justify-between">
        <h1 className="text-xl font-extrabold">🥋 Staff</h1>
        <button onClick={() => User.logout()} className="text-sm text-slate-500 underline">
          Sign out
        </button>
      </header>
      <nav className="px-4 py-2 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                isActive ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <main className="px-4 pt-4 space-y-4">
        <Outlet />
      </main>
    </div>
  );
}
