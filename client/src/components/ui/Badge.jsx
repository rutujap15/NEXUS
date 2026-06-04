const styles = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  archived: 'bg-zinc-100 text-zinc-700 ring-zinc-200',
  completed: 'bg-sky-50 text-sky-700 ring-sky-200',
  todo: 'bg-zinc-100 text-zinc-700 ring-zinc-200',
  'in-progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  review: 'bg-violet-50 text-violet-700 ring-violet-200',
  done: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  low: 'bg-zinc-100 text-zinc-700 ring-zinc-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  high: 'bg-orange-50 text-orange-700 ring-orange-200',
  urgent: 'bg-rose-50 text-rose-700 ring-rose-200',
  admin: 'bg-zinc-900 text-white ring-zinc-900',
  member: 'bg-teal-50 text-teal-700 ring-teal-200',
  owner: 'bg-zinc-900 text-white ring-zinc-900',
  editor: 'bg-sky-50 text-sky-700 ring-sky-200',
  viewer: 'bg-zinc-100 text-zinc-700 ring-zinc-200'
};

const Badge = ({ value, label }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
      styles[value] || 'bg-zinc-100 text-zinc-700 ring-zinc-200'
    }`}
  >
    {label || value}
  </span>
);

export default Badge;
