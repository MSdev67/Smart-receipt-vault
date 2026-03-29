import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ReceiptModal from "../receipts/ReceiptModal";
import { useReceiptStore } from "../../store/receiptStore";
import { useNotificationStore } from "../../store/notificationStore";

export default function Layout() {
  const [showAdd, setShowAdd] = useState(false);

  const receipts = useReceiptStore((s) => s.receipts || []);
  const seedFromReceipts = useNotificationStore(
    (s) => s.seedFromReceipts
  );

  useEffect(() => {
    // ✅ SAFE CALL (prevents crash)
    if (typeof seedFromReceipts === "function") {
      seedFromReceipts(receipts);
    }
  }, [seedFromReceipts, receipts]); // ✅ FIXED deps

  return (
    <div className="min-h-screen bg-vault-bg flex">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[500px] h-[500px] rounded-full bg-vault-accent/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[5%] w-[400px] h-[400px] rounded-full bg-vault-emerald/5 blur-[100px]" />
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <Header onAddReceipt={() => setShowAdd(true)} />

        <main className="flex-1 px-8 py-7 overflow-auto">
          <Outlet /> {/* ✅ correct */}
        </main>
      </div>

      {/* Modal */}
      {showAdd && (
        <ReceiptModal
          mode="add"
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}