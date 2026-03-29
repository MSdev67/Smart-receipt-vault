export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-vault-border flex items-center justify-center mb-5">
          <Icon size={28} className="text-vault-muted" />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-vault-text mb-2">{title}</h3>
      {description && (
        <p className="text-vault-textSub text-sm max-w-xs leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}