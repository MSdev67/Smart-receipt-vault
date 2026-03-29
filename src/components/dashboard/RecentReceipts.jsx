import { useReceiptStore } from "../../store/receiptStore";
import { formatDate, formatCurrency, getWarrantyStatus } from "../../utils/dateUtils";
import Badge from "../ui/Badge";
import { Receipt } from "lucide-react";

export default function RecentReceipts() {
  const { receipts, setSelectedReceipt } = useReceiptStore();
  const recent = receipts.slice(0, 5);

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <h3 className="font-display font-bold text-vault-text mb-4">Recent Receipts</h3>
      <div className="space-y-2">
        {recent.map((r) => {
          const ws = getWarrantyStatus(r.warrantyExpiry);
          return (
            <button
              key={r.id}
              onClick={() => setSelectedReceipt(r)}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-vault-border/50 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-vault-accent/10 flex items-center justify-center flex-shrink-0">
                <Receipt className="w-4 h-4 text-vault-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-vault-text truncate">{r.productName}</p>
                <p className="text-xs text-vault-muted">{r.store} · {formatDate(r.purchaseDate)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-mono font-medium text-vault-text">{formatCurrency(r.price, r.currency)}</p>
                <Badge label={ws.label} variant={ws.status === "active" ? "active" : ws.status === "expiring" ? "expiring" : "expired"} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}