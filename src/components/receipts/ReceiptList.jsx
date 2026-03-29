import ReceiptCard from "./ReceiptCard";
import EmptyState from "../ui/EmptyState";
import { Receipt } from "lucide-react";

export default function ReceiptList({ receipts }) {
  if (!receipts.length) {
    return <EmptyState icon={Receipt} title="No receipts found" description="Upload your first receipt or adjust your search filters." />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {receipts.map((r) => (
        <ReceiptCard key={r.id} receipt={r} />
      ))}
    </div>
  );
}