import { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import { useReceiptStore } from "../store/receiptStore";
import { useNotificationStore } from "../store/notificationStore";
import { exportToPDF, exportToExcel } from "../utils/exportUtils";
import {
  checkAndSendReminders,
  hasCheckedToday,
  setLastCheckedDate,
} from "../utils/emailUtils";
import toast from "react-hot-toast";
import { FileDown, Sheet, Bell, Mail, Send, CheckCircle } from "lucide-react";

const REMINDER_KEY = "vault-reminder-settings";

const loadSettings = () => {
  try {
    const s = localStorage.getItem(REMINDER_KEY);
    return s ? JSON.parse(s) : { email: "", reminderDays: [30, 7, 1] };
  } catch {
    return { email: "", reminderDays: [30, 7, 1] };
  }
};

export default function Settings() {
  const { receipts } = useReceiptStore();
  const { notifications } = useNotificationStore();
  const [email, setEmail] = useState("");
  const [reminderDays, setReminderDays] = useState([30, 7, 1]);
  const [sending, setSending] = useState(false);
  const [lastCheck, setLastCheck] = useState(null);

  // Load saved settings on mount + auto-check reminders once per day
  useEffect(() => {
    const saved = loadSettings();
    setEmail(saved.email);
    setReminderDays(saved.reminderDays);
    setLastCheck(localStorage.getItem("vault-last-reminder-check"));

    // Auto-run reminder check once per day if email is configured
    if (saved.email && !hasCheckedToday() && receipts.length) {
      runReminderCheck(saved.email, saved.reminderDays, receipts, false);
    }
  }, []);

  const toggleDay = (d) =>
    setReminderDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );

  const saveSettings = () => {
    localStorage.setItem(REMINDER_KEY, JSON.stringify({ email, reminderDays }));
    toast.success("Reminder settings saved!");
  };

  const runReminderCheck = async (emailAddr, days, receiptList, showToast = true) => {
    setSending(true);
    try {
      const { sent, errors } = await checkAndSendReminders(receiptList, emailAddr, days);
      setLastCheckedDate();
      setLastCheck(new Date().toDateString());

      if (showToast) {
        if (sent.length > 0) {
          toast.success(`${sent.length} reminder email${sent.length > 1 ? "s" : ""} sent!`);
        } else {
          toast.success("Checked! No warranties match reminder thresholds today.");
        }
      }
      if (errors.length > 0) {
        toast.error(`${errors.length} email(s) failed to send. Check your EmailJS keys.`);
      }
    } catch (err) {
      if (showToast) toast.error("Failed: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleTestEmail = async () => {
    if (!email) return toast.error("Enter your email address first");
    setSending(true);
    try {
      // Send a test using the first receipt with a warranty, or a dummy
      const testReceipt = receipts.find((r) => r.warrantyExpiry) || {
        productName: "Test Product",
        warrantyExpiry: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      };

      const { default: emailjs } = await import("@emailjs/browser");
      const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

      if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        throw new Error("EmailJS keys not set in .env file");
      }

      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          to_email: email,
          product_name: testReceipt.productName + " [TEST]",
          expiry_date: testReceipt.warrantyExpiry,
          days_left: 7,
          vault_url: window.location.origin,
        },
        PUBLIC_KEY
      );
      toast.success("Test email sent! Check your inbox.");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleManualCheck = () => {
    if (!email) return toast.error("Enter your email address first");
    runReminderCheck(email, reminderDays, receipts, true);
  };

  // Count how many receipts match current reminder days
  const matchingReceipts = receipts.filter((r) => {
    if (!r.warrantyExpiry) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const expiry = new Date(r.warrantyExpiry);
    expiry.setHours(0, 0, 0, 0);
    const daysLeft = Math.round((expiry - now) / 86400000);
    return reminderDays.includes(daysLeft) && daysLeft >= 0;
  });

  return (
    <div className="max-w-2xl space-y-6">

      {/* AI Config */}
      <div className="bg-vault-card border-vault rounded-2xl p-6">
        <h3 className="font-display font-bold text-vault-text mb-1">AI Configuration</h3>
        <p className="text-xs text-vault-subtext mb-3">Anthropic API powers OCR and AI Assistant</p>
        <div className="bg-vault-bg border-vault rounded-xl p-3">
          <p className="text-xs text-vault-muted">
            Set <code className="bg-vault-card px-1.5 py-0.5 rounded font-mono text-vault-accent">VITE_ANTHROPIC_API_KEY</code> in your{" "}
            <code className="bg-vault-card px-1.5 py-0.5 rounded font-mono text-vault-accent">.env</code> file, then restart the dev server.
          </p>
        </div>
      </div>

      {/* Email Reminders */}
      <div className="bg-vault-card border-vault rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Mail className="w-4 h-4 text-vault-accent" />
          <h3 className="font-display font-bold text-vault-text">Email Reminders</h3>
        </div>
        <p className="text-xs text-vault-subtext mb-4">
          Get warranty expiry alerts in your inbox. Needs free{" "}
          <a href="https://emailjs.com" target="_blank" className="text-vault-accent underline">EmailJS</a> account with keys in .env
        </p>

        {/* Email input */}
        <label className="text-xs text-vault-muted block mb-1">Your Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@gmail.com"
          className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2.5 text-sm text-vault-text focus:outline-none focus:border-vault-accent mb-4"
        />

        {/* Reminder days */}
        <p className="text-xs text-vault-muted mb-2">Send reminder when warranty expires in exactly:</p>
        <div className="flex gap-2 mb-2">
          {[90, 30, 7, 1].map((d) => (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border ${
                reminderDays.includes(d)
                  ? "bg-vault-accent/15 text-vault-accent border-vault-accent/30"
                  : "bg-vault-bg border-vault-border text-vault-muted"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
        <p className="text-xs text-vault-muted mb-4">
          e.g. selecting <span className="text-vault-accent font-mono">7d</span> means you'll get an email on the day that is exactly 7 days before expiry.
        </p>

        {/* Status */}
        {matchingReceipts.length > 0 && (
          <div className="bg-vault-gold/10 border border-vault-gold/20 rounded-xl p-3 mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-vault-gold flex-shrink-0" />
            <p className="text-xs text-vault-gold">
              <span className="font-bold">{matchingReceipts.length} receipt{matchingReceipts.length > 1 ? "s" : ""}</span> match your reminder thresholds today:{" "}
              {matchingReceipts.map((r) => r.productName).join(", ")}
            </p>
          </div>
        )}

        {lastCheck && (
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-3.5 h-3.5 text-vault-green" />
            <p className="text-xs text-vault-muted">Last checked: <span className="text-vault-subtext">{lastCheck}</span></p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={saveSettings}>
            <Bell className="w-3.5 h-3.5" /> Save Settings
          </Button>
          <Button size="sm" variant="secondary" onClick={handleManualCheck} loading={sending}>
            <Send className="w-3.5 h-3.5" /> Check & Send Now
          </Button>
          <Button size="sm" variant="gold" onClick={handleTestEmail} loading={sending}>
            <Mail className="w-3.5 h-3.5" /> Send Test Email
          </Button>
        </div>
        <p className="text-xs text-vault-muted mt-3">
          The app auto-checks once per day when you open it. Use "Check & Send Now" to trigger manually.
        </p>
      </div>

      {/* Export */}
      <div className="bg-vault-card border-vault rounded-2xl p-6">
        <h3 className="font-display font-bold text-vault-text mb-1">Export Data</h3>
        <p className="text-xs text-vault-subtext mb-4">Download all your receipts as PDF or Excel</p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => { exportToExcel(receipts); toast.success("Excel exported!"); }}>
            <Sheet className="w-3.5 h-3.5" /> Export Excel
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { exportToPDF(receipts); toast.success("PDF exported!"); }}>
            <FileDown className="w-3.5 h-3.5" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-vault-card border-vault rounded-2xl p-6">
        <h3 className="font-display font-bold text-vault-text mb-4">Vault Statistics</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Total Receipts", receipts.length],
            ["Categories", new Set(receipts.map((r) => r.category)).size],
            ["Total Value", `₹${receipts.reduce((s, r) => s + (r.price || 0), 0).toLocaleString("en-IN")}`],
            ["Notifications", notifications.length],
          ].map(([label, val]) => (
            <div key={label} className="bg-vault-bg border-vault rounded-xl p-3">
              <p className="text-xs text-vault-muted">{label}</p>
              <p className="text-sm font-mono font-bold text-vault-text mt-0.5">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Danger */}
      <div className="bg-vault-red/5 border border-vault-red/20 rounded-2xl p-6">
        <h3 className="font-display font-bold text-vault-red mb-1">Danger Zone</h3>
        <p className="text-xs text-vault-subtext mb-4">Permanently delete all stored data.</p>
        <Button variant="danger" onClick={() => {
          if (confirm("Delete ALL data? This cannot be undone.")) {
            localStorage.clear();
            toast.success("Vault cleared");
            setTimeout(() => window.location.reload(), 800);
          }
        }}>Clear All Data</Button>
      </div>

    </div>
  );
}