import { useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import Button from "../components/ui/Button";
import SearchBar from "../components/ui/SearchBar";
import ReceiptList from "../components/receipts/ReceiptList";
import ReceiptModal from "../components/receipts/ReceiptModal";
import ReceiptUploader from "../components/receipts/ReceiptUploader";
import { useReceipts } from "../hooks/useReceipts";
import { CATEGORIES } from "../utils/storageUtils";

export default function Receipts() {
  const [showUploader, setShowUploader] = useState(false);
  const { filteredReceipts, searchQuery, setSearchQuery, filterCategory, setFilterCategory, sortBy, setSortBy } = useReceipts();

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-vault-card border-vault rounded-lg px-3 py-2.5 text-sm text-vault-text focus:outline-none focus:border-vault-accent"
        >
          {["All", ...CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-vault-card border-vault rounded-lg px-3 py-2.5 text-sm text-vault-text focus:outline-none focus:border-vault-accent"
        >
          <option value="date">Sort: Date</option>
          <option value="price">Sort: Price</option>
          <option value="expiry">Sort: Expiry</option>
        </select>
        <Button onClick={() => setShowUploader(true)} icon={<Plus />}>Add Receipt</Button>
      </div>

      {/* Upload Modal */}
      {showUploader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUploader(false)} />
          <div className="relative bg-vault-surface border-vault rounded-2xl w-full max-w-lg p-6 animate-fade-up">
            <h2 className="font-display font-bold text-vault-text mb-4">Upload Receipt</h2>
            <ReceiptUploader onClose={() => setShowUploader(false)} />
          </div>
        </div>
      )}

      {/* Count */}
      <p className="text-xs text-vault-muted font-mono">{filteredReceipts.length} receipt{filteredReceipts.length !== 1 ? "s" : ""} found</p>

      <ReceiptList receipts={filteredReceipts} />
      <ReceiptModal />
    </div>
  );
}