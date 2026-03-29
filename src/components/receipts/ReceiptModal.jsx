import { useReceiptStore } from "../../store/receiptStore";
import { formatDate, formatCurrency, getWarrantyStatus, getDaysRemaining } from "../../utils/dateUtils";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { X, Receipt, Calendar, Store, Tag, Clock, StickyNote } from "lucide-react";

export default function ReceiptModal() {
  const { selectedReceipt: r, isModalOpen, closeModal, deleteReceipt } = useReceiptStore();
  if (!isModalOpen || !r) return null;

  const ws = getWarrantyStatus(r.warrantyExpiry);
  const days = getDaysRemaining(r.warrantyExpiry);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
      <div className="relative bg-vault-surface border-vault rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto animate-fade-up">
        {/* Header */}
        <div className="p-5 border-b border-vault-border flex items-start justify-between">
          <div>
            <h2 className="font-display font-bold text-vault-text">{r.productName}</h2>
            <p className="text-sm text-vault-subtext">{r.store}</p>
          </div>
          <button onClick={closeModal} className="text-vault-muted hover:text-vault-text p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image */}
        {r.imageUrl && (
          <div className="bg-vault-border/30 h-48 flex items-center justify-center">
            <img src={r.imageUrl} alt="Receipt" className="h-full w-full object-contain" />
          </div>
        )}

        {/* Details */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Detail icon={Tag} label="Price" value={formatCurrency(r.price, r.currency)} accent />
            <Detail icon={Calendar} label="Purchased" value={formatDate(r.purchaseDate)} />
            <Detail icon={Clock} label="Warranty Expiry" value={formatDate(r.warrantyExpiry)} />
            <Detail icon={Store} label="Category" value={r.category} />
          </div>

          {/* Warranty bar */}
          <div className="bg-vault-card border-vault rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-vault-text">Warranty Status</span>
              <Badge label={ws.label} variant={ws.status === "active" ? "active" : ws.status === "expiring" ? "expiring" : "expired"} />
            </div>
            <p className="text-xs text-vault-subtext">
              {ws.status === "expired"
                ? "Warranty has expired"
                : `${days} days remaining until ${formatDate(r.warrantyExpiry)}`}
            </p>
          </div>

          {r.notes && (
            <div className="flex gap-2">
              <StickyNote className="w-4 h-4 text-vault-muted mt-0.5 flex-shrink-0" />
              <p className="text-sm text-vault-subtext">{r.notes}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-5 pt-0 flex gap-2">
          <Button variant="secondary" onClick={closeModal} className="flex-1">Close</Button>
          <Button variant="danger" onClick={() => { deleteReceipt(r.id); closeModal(); }}>Delete</Button>
        </div>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value, accent }) {
  return (
    <div className="bg-vault-card border-vault rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3.5 h-3.5 text-vault-muted" />
        <span className="text-xs text-vault-muted">{label}</span>
      </div>
      <p className={`text-sm font-medium ${accent ? "text-vault-accent font-mono" : "text-vault-text"}`}>{value}</p>
    </div>
  );
}