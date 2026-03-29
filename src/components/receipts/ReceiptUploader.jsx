import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Sparkles } from "lucide-react";
import { extractReceiptData } from "../../utils/ocr";
import { fileToBase64 } from "../../utils/storageUtils";
import { useReceiptStore } from "../../store/receiptStore";
import { calculateWarrantyExpiry, getDaysRemaining } from "../../utils/dateUtils";
import toast from "react-hot-toast";
import Button from "../ui/Button";
import { CATEGORIES } from "../../utils/storageUtils";

export default function ReceiptUploader({ onClose }) {
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [extracted, setExtracted] = useState(null);
  const [form, setForm] = useState({});
  const { addReceipt } = useReceiptStore();

  const onDrop = useCallback(async (files) => {
    const file = files[0];
    if (!file) return;
    const b64 = await fileToBase64(file);
    setPreview(b64);
    setProcessing(true);

    try {
      const data = await extractReceiptData(b64);
      const warrantyExpiry = calculateWarrantyExpiry(
        data.purchaseDate,
        data.warrantyMonths
      );
      const merged = { ...data, warrantyExpiry, imageUrl: b64 };
      setExtracted(merged);
      setForm(merged);
      toast.success("Receipt scanned successfully!");
    } catch (err) {
      toast.error("OCR failed. Please fill manually.");
      setForm({ category: "Other", currency: "₹", warrantyMonths: 12 });
    } finally {
      setProcessing(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpg", ".jpeg", ".png", ".webp"],
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
  });

  const handleChange = (field, value) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "purchaseDate" || field === "warrantyMonths") {
        updated.warrantyExpiry = calculateWarrantyExpiry(
          updated.purchaseDate,
          updated.warrantyMonths
        );
      }
      return updated;
    });
  };

  const handleSave = () => {
    if (!form.productName) return toast.error("Product name is required");

    addReceipt({ ...form, imageUrl: preview });

    // Tell user about email check
    const { email, reminderDays } = (() => {
      try {
        const s = localStorage.getItem("vault-reminder-settings");
        return s ? JSON.parse(s) : { email: "", reminderDays: [] };
      } catch {
        return { email: "", reminderDays: [] };
      }
    })();

    if (email && form.warrantyExpiry) {
      const daysLeft = getDaysRemaining(form.warrantyExpiry);
      const willEmail = reminderDays.some((d) => daysLeft <= d && daysLeft >= 0);
      if (willEmail) {
        toast.success(
          `Receipt saved! Warranty reminder email sent to ${email}`,
          { duration: 4000, icon: "📧" }
        );
      } else {
        toast.success("Receipt saved to vault!", { icon: "✅" });
        toast(
          `Warranty expires in ${daysLeft} days — outside your reminder thresholds (${reminderDays.join(", ")}d)`,
          { duration: 4000, icon: "ℹ️" }
        );
      }
    } else if (!email) {
      toast.success("Receipt saved to vault!");
      toast("Set your email in Settings to get warranty reminders", {
        duration: 4000,
        icon: "💡",
      });
    } else {
      toast.success("Receipt saved to vault!");
    }

    onClose?.();
  };

  return (
    <div className="space-y-4">
      {!preview ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            isDragActive
              ? "border-vault-accent bg-vault-accent/5"
              : "border-vault-border hover:border-vault-accent/50"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-10 h-10 text-vault-muted mx-auto mb-3" />
          <p className="font-display font-semibold text-vault-text">
            Drop receipt here
          </p>
          <p className="text-sm text-vault-subtext mt-1">
            JPG, PNG, PDF · AI-powered extraction
          </p>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden h-40">
          <img
            src={preview}
            alt="Receipt"
            className="w-full h-full object-contain bg-vault-border/30"
          />
          {processing && (
            <div className="absolute inset-0 flex items-center justify-center bg-vault-bg/80 backdrop-blur-sm">
              <div className="text-center">
                <Sparkles className="w-6 h-6 text-vault-accent mx-auto mb-2 animate-pulse" />
                <p className="text-sm text-vault-text">AI extracting data…</p>
              </div>
            </div>
          )}
        </div>
      )}

      {(extracted || (!processing && preview)) && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ["productName", "Product Name", "text"],
            ["store", "Store", "text"],
            ["price", "Price", "number"],
            ["currency", "Currency", "text"],
            ["purchaseDate", "Purchase Date", "date"],
            ["warrantyMonths", "Warranty (months)", "number"],
          ].map(([field, label, type]) => (
            <div key={field}>
              <label className="text-xs text-vault-muted mb-1 block">
                {label}
              </label>
              <input
                type={type}
                value={form[field] || ""}
                onChange={(e) => handleChange(field, e.target.value)}
                className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm text-vault-text focus:outline-none focus:border-vault-accent"
              />
            </div>
          ))}

          {/* Category dropdown */}
          <div>
            <label className="text-xs text-vault-muted mb-1 block">
              Category
            </label>
            <select
              value={form.category || "Other"}
              onChange={(e) => handleChange("category", e.target.value)}
              className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm text-vault-text focus:outline-none focus:border-vault-accent"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Warranty expiry preview */}
          {form.warrantyExpiry && (
            <div>
              <label className="text-xs text-vault-muted mb-1 block">
                Warranty Expires
              </label>
              <div className="bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm font-mono text-vault-accent">
                {form.warrantyExpiry} ({getDaysRemaining(form.warrantyExpiry)}d left)
              </div>
            </div>
          )}

          <div className="col-span-2">
            <label className="text-xs text-vault-muted mb-1 block">Notes</label>
            <textarea
              value={form.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={2}
              className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm text-vault-text focus:outline-none focus:border-vault-accent resize-none"
            />
          </div>
        </div>
      )}

      {/* Manual entry fallback if no image */}
      {!preview && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ["productName", "Product Name", "text"],
            ["store", "Store", "text"],
            ["price", "Price", "number"],
            ["currency", "Currency", "text"],
            ["purchaseDate", "Purchase Date", "date"],
            ["warrantyMonths", "Warranty (months)", "number"],
          ].map(([field, label, type]) => (
            <div key={field}>
              <label className="text-xs text-vault-muted mb-1 block">
                {label}
              </label>
              <input
                type={type}
                value={form[field] || ""}
                onChange={(e) => handleChange(field, e.target.value)}
                placeholder={label}
                className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm text-vault-text focus:outline-none focus:border-vault-accent"
              />
            </div>
          ))}
          <div className="col-span-2">
            <label className="text-xs text-vault-muted mb-1 block">Notes</label>
            <textarea
              value={form.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={2}
              className="w-full bg-vault-bg border-vault rounded-lg px-3 py-2 text-sm text-vault-text focus:outline-none focus:border-vault-accent resize-none"
            />
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} className="flex-1">
          Cancel
        </Button>
        {(extracted || form.productName) && (
          <Button onClick={handleSave} className="flex-1">
            Save to Vault
          </Button>
        )}
      </div>
    </div>
  );
}