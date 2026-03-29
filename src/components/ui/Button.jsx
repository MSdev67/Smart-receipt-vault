export default function Button({
  children, onClick, variant = 'primary', size = 'md',
  disabled = false, className = '', type = 'button', icon,
}) {
  const base = 'inline-flex items-center gap-2 font-display font-semibold rounded-xl transition-all duration-200 select-none';

  const variants = {
    primary:  'bg-vault-accent hover:bg-violet-600 text-white shadow-glow-accent hover:scale-[1.02] active:scale-[0.98]',
    ghost:    'bg-transparent border border-vault-border hover:bg-vault-border text-vault-textSub hover:text-vault-text',
    danger:   'bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20',
    success:  'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20',
    gradient: 'bg-gradient-vault text-white hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
}