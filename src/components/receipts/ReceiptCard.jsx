import { formatDate, formatCurrency, getWarrantyStatus } from "../../utils/dateUtils";
import Badge from "../ui/Badge";
import { Receipt, Trash2, Eye } from "lucide-react";
import { useReceiptStore } from "../../store/receiptStore";
import toast from "react-hot-toast";

export default function ReceiptCard({ receipt }) {
  const { setSelectedReceipt, deleteReceipt } = useReceiptStore();
  const ws = getWarrantyStatus(receipt.warrantyExpiry);

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm(`Delete "${receipt.productName}"?`)) {
      deleteReceipt(receipt.id);
      toast.success("Receipt deleted");
    }
  };

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5 hover:border-vault-accent/30 transition-all duration-300 group cursor-pointer animate-fade-up"
      onClick={() => setSelectedReceipt(receipt)}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-vault-accent/10 flex items-center justify-center">
          <Receipt className="w-5 h-5 text-vault-accent" />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); setSelectedReceipt(receipt); }}
            className="w-7 h-7 rounded-lg bg-vault-border flex items-center justify-center text-vault-subtext hover:text-vault-accent transition-colors">
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleDelete}
            className="w-7 h-7 rounded-lg bg-vault-border flex items-center justify-center text-vault-subtext hover:text-vault-red transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <h3 className="font-display font-semibold text-vault-text text-sm leading-tight mb-1 line-clamp-2">{receipt.productName}</h3>
      <p className="text-xs text-vault-muted mb-3">{receipt.store}</p>

      <div className="flex items-center justify-between mb-3">
        <span className="font-mono font-bold text-vault-text">{formatCurrency(receipt.price, receipt.currency)}</span>
        <Badge label={receipt.category} variant="accent" />
      </div>

      <div className="border-t border-vault-border pt-3 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-vault-muted">Purchased</span>
          <span className="text-vault-subtext font-mono">{formatDate(receipt.purchaseDate)}</span>
        </div>
        <div className="flex justify-between text-xs items-center">
          <span className="text-vault-muted">Warranty</span>
          <Badge label={ws.label} variant={ws.status === "active" ? "active" : ws.status === "expiring" ? "expiring" : "expired"} />
        </div>
      </div>
    </div>
  );
}