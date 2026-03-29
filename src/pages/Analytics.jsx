import SpendingChart from "../components/analytics/SpendingChart";
import SpendingBreakdown from "../components/analytics/SpendingBreakdown";
import TopProducts from "../components/analytics/TopProducts";
import { useReceiptStore } from "../store/receiptStore";
import { exportToPDF, exportToExcel } from "../utils/exportUtils";
import Button from "../components/ui/Button";
import { FileDown, Sheet } from "lucide-react";
import toast from "react-hot-toast";

export default function Analytics() {
  const { receipts } = useReceiptStore();

  const handlePDF = () => {
    try { exportToPDF(receipts); toast.success("PDF exported!"); }
    catch { toast.error("PDF export failed"); }
  };

  const handleExcel = () => {
    try { exportToExcel(receipts); toast.success("Excel exported!"); }
    catch { toast.error("Excel export failed"); }
  };

  return (
    <div className="space-y-6">
      {/* Export bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-vault-subtext">Analyzing <span className="text-vault-accent font-mono font-bold">{receipts.length}</span> receipts</p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handleExcel} icon={<Sheet className="w-4 h-4" />}>
            Export Excel
          </Button>
          <Button variant="secondary" size="sm" onClick={handlePDF} icon={<FileDown className="w-4 h-4" />}>
            Export PDF
          </Button>
        </div>
      </div>

      <SpendingChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SpendingBreakdown />
        <TopProducts />
      </div>
    </div>
  );
}