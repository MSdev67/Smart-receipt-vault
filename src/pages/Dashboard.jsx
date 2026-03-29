import StatsCard from "../components/dashboard/StatsCard";
import WarrantyTimeline from "../components/dashboard/WarrantyTimeline";
import RecentReceipts from "../components/dashboard/RecentReceipts";
import ReceiptModal from "../components/receipts/ReceiptModal";
import { useReceipts } from "../hooks/useReceipts";
import { Receipt, ShieldCheck, AlertTriangle, IndianRupee } from "lucide-react";

export default function Dashboard() {
  const { stats } = useReceipts();

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Receipts" value={stats.total} icon={Receipt} accent="accent" sub="Stored securely" />
        <StatsCard title="Total Value" value={`₹${(stats.totalValue / 1000).toFixed(0)}K`} icon={IndianRupee} accent="gold" sub="Across all purchases" />
        <StatsCard title="Active Warranties" value={stats.activeWarranties} icon={ShieldCheck} accent="green" sub="Currently valid" />
        <StatsCard title="Expiring Soon" value={stats.expiringSoon} icon={AlertTriangle} accent="red" sub="Within 30 days" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WarrantyTimeline />
        <RecentReceipts />
      </div>

      <ReceiptModal />
    </div>
  );
}