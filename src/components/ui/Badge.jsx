const COLOR_MAP = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  gold:    'bg-amber-500/10  text-amber-400  border-amber-500/20',
  rose:    'bg-rose-500/10   text-rose-400   border-rose-500/20',
  sky:     'bg-sky-500/10    text-sky-400    border-sky-500/20',
  accent:  'bg-violet-500/10 text-violet-400 border-violet-500/20',
  muted:   'bg-zinc-500/10   text-zinc-400   border-zinc-500/20',
  blue:    'bg-blue-500/10   text-blue-400   border-blue-500/20',
};

export default function Badge({ label, color = 'muted', className = '' }) {
  return (
    <span
      className={`tag border ${COLOR_MAP[color] || COLOR_MAP.muted} ${className}`}
    >
      {label}
    </span>
  );
}