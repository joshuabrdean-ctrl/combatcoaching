import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/schedule', label: 'Schedule', icon: '📅' },
  { to: '/news', label: 'News', icon: '📣' },
  { to: '/support', label: 'Support', icon: '🤝' },
  { to: '/profile', label: 'Me', icon: '👤' },
];

// Participant shell: simple header + a fixed bottom tab bar.
export default function Layout({ title, children }) {
  return (
    <div className="min-h-screen pb-24 max-w-lg mx-auto">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-extrabold">{title}</h1>
      </header>
      <main className="px-4 space-y-4">{children}</main>
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 max-w-lg mx-auto">
        <div className="grid grid-cols-5">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center py-2.5 text-xs font-medium ${
                  isActive ? 'text-slate-900' : 'text-slate-400'
                }`
              }
            >
              <span className="text-xl leading-none mb-0.5">{t.icon}</span>
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
