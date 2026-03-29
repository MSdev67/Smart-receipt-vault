import { useWarranty } from "../hooks/useWarranty";
import { formatDate, formatCurrency, getDaysRemaining } from "../utils/dateUtils";
import Badge from "../components/ui/Badge";
import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";
import clsx from "clsx";

function Section({ title, icon: Icon, items, iconClass, badgeVariant }) {
  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon className={clsx("w-5 h-5", iconClass)} />
        <h3 className="font-display font-bold text-vault-text">{title}</h3>
        <span className="ml-auto text-xs font-mono text-vault-muted">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-vault-muted text-center py-4">None</p>
      ) : (
        <div className="space-y-2">
          {items.map((r) => (
            <div key={r.id} className="flex items-center gap-3 p-3 bg-vault-bg rounded-xl border-vault">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-vault-text truncate">{r.productName}</p>
                <p className="text-xs text-vault-muted">{r.store}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono text-vault-subtext">{formatDate(r.warrantyExpiry)}</p>
                <Badge label={badgeVariant === "expiring" ? `${getDaysRemaining(r.warrantyExpiry)}d left` : badgeVariant === "expired" ? "Expired" : "Active"} variant={badgeVariant} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Warranties() {
  const { getWarrantiesByStatus } = useWarranty();
  const { active, expiringSoon, expired } = getWarrantiesByStatus();

  return (
    <div className="space-y-5">
      <Section title="Expiring Soon" icon={ShieldAlert} items={expiringSoon} iconClass="text-vault-gold" badgeVariant="expiring" />
      <Section title="Active Warranties" icon={ShieldCheck} items={active} iconClass="text-vault-green" badgeVariant="active" />
      <Section title="Expired" icon={ShieldX} items={expired} iconClass="text-vault-red" badgeVariant="expired" />
    </div>
  );
}