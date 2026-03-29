import { useReceiptStore } from "../../store/receiptStore";
import { formatCurrency, formatDate } from "../../utils/dateUtils";
import { TrendingUp } from "lucide-react";

export default function TopProducts() {
  const { receipts } = useReceiptStore();
  const top = [...receipts].sort((a, b) => (b.price || 0) - (a.price || 0)).slice(0, 5);

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-vault-accent" />
        <h3 className="font-display font-bold text-vault-text">Top Purchases</h3>
      </div>
      <div className="space-y-2">
        {top.map((r, i) => (
          <div key={r.id} className="flex items-center gap-3 p-3 bg-vault-bg rounded-xl border-vault">
            <span className="text-lg font-display font-bold text-vault-muted w-6">#{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-vault-text truncate">{r.productName}</p>
              <p className="text-xs text-vault-muted">{r.store} · {formatDate(r.purchaseDate)}</p>
            </div>
            <span className="font-mono font-bold text-vault-accent text-sm">{formatCurrency(r.price, r.currency)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}