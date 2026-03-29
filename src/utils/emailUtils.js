import emailjs from "@emailjs/browser";
import { formatDate } from "./dateUtils";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "";
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "";
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "";

export const sendWarrantyReminder = async ({ toEmail, productName, expiryDate, daysLeft }) => {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    throw new Error("EmailJS not configured. Add keys in .env file.");
  }
  return emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      to_email: toEmail,
      product_name: productName,
      expiry_date: formatDate(expiryDate),
      days_left: daysLeft,
      vault_url: window.location.origin,
    },
    PUBLIC_KEY
  );
};

// Check ALL receipts and send emails for any that match reminder days
export const checkAndSendReminders = async (receipts, userEmail, reminderDays) => {
  if (!userEmail || !receipts.length) return { sent: [], errors: [] };

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const sent = [];
  const errors = [];

  for (const r of receipts) {
    if (!r.warrantyExpiry) continue;

    const expiry = new Date(r.warrantyExpiry);
    expiry.setHours(0, 0, 0, 0);

    const daysLeft = Math.round((expiry - now) / 86400000);

    // Check if today matches any of the reminder thresholds
    if (reminderDays.includes(daysLeft) && daysLeft >= 0) {
      try {
        await sendWarrantyReminder({
          toEmail: userEmail,
          productName: r.productName,
          expiryDate: r.warrantyExpiry,
          daysLeft,
        });
        sent.push({ productName: r.productName, daysLeft });
      } catch (err) {
        errors.push({ productName: r.productName, error: err.message });
      }
    }
  }

  return { sent, errors };
};

// Save last-checked date to avoid duplicate sends on same day
export const getLastCheckedDate = () => localStorage.getItem("vault-last-reminder-check") || null;
export const setLastCheckedDate = () => localStorage.setItem("vault-last-reminder-check", new Date().toDateString());
export const hasCheckedToday = () => getLastCheckedDate() === new Date().toDateString();