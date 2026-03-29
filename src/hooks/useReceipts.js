import { useReceiptStore } from "../store/receiptStore";

export const useReceipts = () => {
  const store = useReceiptStore();

  // ✅ Safe fallback
  const receipts = store?.receipts || [];

  // ✅ Fix: check function exists
  const filteredReceipts =
    typeof store?.getFilteredReceipts === "function"
      ? store.getFilteredReceipts()
      : receipts;

  const categories = ["All", ...new Set(receipts.map((r) => r.category))];

  const stats = {
    total: receipts.length,
    totalValue: receipts.reduce((sum, r) => sum + (r.price || 0), 0),
    activeWarranties: receipts.filter((r) => {
      if (!r.warrantyExpiry) return false;
      return new Date(r.warrantyExpiry) > new Date();
    }).length,
    expiringSoon: receipts.filter((r) => {
      if (!r.warrantyExpiry) return false;
      const days = Math.ceil(
        (new Date(r.warrantyExpiry) - new Date()) / 86400000
      );
      return days > 0 && days <= 30;
    }).length,
  };

  return { ...store, receipts, filteredReceipts, categories, stats };
};