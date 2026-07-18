// Small shared building blocks. Kept deliberately plain: big text,
// big touch targets, high contrast.

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-4 ${className}`}>
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-slate-900 text-white active:bg-slate-700',
    secondary: 'bg-slate-100 text-slate-900 active:bg-slate-200',
    danger: 'bg-red-600 text-white active:bg-red-700',
  };
  return (
    <button
      className={`w-full rounded-xl px-4 py-3 font-semibold text-base disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>}
      <input
        className="w-full rounded-xl border border-slate-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>}
      <select
        className="w-full rounded-xl border border-slate-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function TextArea({ label, ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>}
      <textarea
        rows={4}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
        {...props}
      />
    </label>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
    </div>
  );
}

// Session status shown in plain words, not jargon.
export const SESSION_STATUS = {
  confirmed: { label: 'On as planned', classes: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', classes: 'bg-red-100 text-red-800' },
  rescheduled: { label: 'New time', classes: 'bg-amber-100 text-amber-900' },
  moved: { label: 'New location', classes: 'bg-amber-100 text-amber-900' },
};

export function StatusBadge({ status }) {
  const s = SESSION_STATUS[status] || SESSION_STATUS.confirmed;
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${s.classes}`}>
      {s.label}
    </span>
  );
}

export const SESSION_TYPES = ['Striking/MMA', 'BJJ', 'Extended Friday'];
