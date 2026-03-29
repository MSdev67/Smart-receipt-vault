import { useWarranty } from "../../hooks/useWarranty";
import clsx from "clsx";

export default function WarrantyTimeline() {
  const { getTimelineData } = useWarranty();
  const items = getTimelineData().slice(0, 6);

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <h3 className="font-display font-bold text-vault-text mb-4">Warranty Timeline</h3>
      <div className="space-y-3">
        {items.map((item) => {
          const pct = item.expired ? 100 : Math.max(0, Math.min(100, 100 - (item.daysRemaining / 365) * 100));
          const color = item.expired ? "bg-vault-red" : item.expiringSoon ? "bg-vault-gold" : "bg-vault-green";
          return (
            <div key={item.id} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-vault-text truncate max-w-[60%] font-medium">{item.productName}</span>
                <span className={clsx("text-xs font-mono", item.expired ? "text-vault-red" : item.expiringSoon ? "text-vault-gold" : "text-vault-green")}>
                  {item.expired ? "Expired" : `${item.daysRemaining}d left`}
                </span>
              </div>
              <div className="h-1.5 bg-vault-border rounded-full overflow-hidden">
                <div className={clsx("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}