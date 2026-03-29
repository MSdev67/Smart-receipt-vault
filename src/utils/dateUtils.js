import { format, differenceInDays, isPast, isWithinInterval, addDays } from "date-fns";

export const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  return format(new Date(dateStr), "dd MMM yyyy");
};

export const getDaysRemaining = (dateStr) => {
  if (!dateStr) return null;
  return differenceInDays(new Date(dateStr), new Date());
};

export const isExpired = (dateStr) => {
  if (!dateStr) return false;
  return isPast(new Date(dateStr));
};

export const isExpiringSoon = (dateStr, withinDays = 30) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  if (isPast(date)) return false;
  return isWithinInterval(date, {
    start: new Date(),
    end: addDays(new Date(), withinDays),
  });
};

export const getWarrantyStatus = (expiryDate) => {
  if (!expiryDate) return { status: "unknown", label: "Unknown", color: "vault-muted" };
  if (isExpired(expiryDate)) return { status: "expired", label: "Expired", color: "vault-red" };
  if (isExpiringSoon(expiryDate, 30)) return { status: "expiring", label: "Expiring Soon", color: "vault-gold" };
  return { status: "active", label: "Active", color: "vault-green" };
};

export const formatCurrency = (amount, currency = "₹") => {
  return `${currency}${Number(amount).toLocaleString("en-IN")}`;
};

export const calculateWarrantyExpiry = (purchaseDate, warrantyMonths) => {
  if (!purchaseDate || !warrantyMonths) return null;
  const date = new Date(purchaseDate);
  date.setMonth(date.getMonth() + parseInt(warrantyMonths));
  return date.toISOString().split("T")[0];
};