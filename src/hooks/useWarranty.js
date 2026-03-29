import { useReceiptStore } from "../store/receiptStore";
import { getDaysRemaining, isExpired, isExpiringSoon } from "../utils/dateUtils";

export const useWarranty = () => {
  const { receipts } = useReceiptStore();

  const getWarrantiesByStatus = () => {
    const active = [];
    const expiringSoon = [];
    const expired = [];

    receipts.forEach((r) => {
      if (!r.warrantyExpiry) return;
      if (isExpired(r.warrantyExpiry)) {
        expired.push(r);
      } else if (isExpiringSoon(r.warrantyExpiry, 30)) {
        expiringSoon.push(r);
      } else {
        active.push(r);
      }
    });

    return { active, expiringSoon, expired };
  };

  const getTimelineData = () => {
    return receipts
      .filter((r) => r.warrantyExpiry)
      .map((r) => ({
        ...r,
        daysRemaining: getDaysRemaining(r.warrantyExpiry),
        expired: isExpired(r.warrantyExpiry),
        expiringSoon: isExpiringSoon(r.warrantyExpiry, 30),
      }))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  };

  return { getWarrantiesByStatus, getTimelineData };
};