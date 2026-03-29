import { create } from "zustand";
import { persist } from "zustand/middleware";

const sampleReceipts = [
  {
    id: "1",
    productName: "Sony WH-1000XM5 Headphones",
    store: "Amazon",
    category: "Electronics",
    price: 29999,
    currency: "₹",
    purchaseDate: "2024-01-15",
    warrantyMonths: 12,
    warrantyExpiry: "2025-01-15",
    returnDeadline: "2024-01-30",
    imageUrl: null,
    notes: "Black color, serial: SN123456",
    extractedText: "",
    tags: ["audio", "wireless"],
  },
  {
    id: "2",
    productName: "Samsung 65\" QLED TV",
    store: "Croma",
    category: "Electronics",
    price: 89999,
    currency: "₹",
    purchaseDate: "2024-03-10",
    warrantyMonths: 24,
    warrantyExpiry: "2026-03-10",
    returnDeadline: "2024-03-20",
    imageUrl: null,
    notes: "Model QN65Q80C",
    extractedText: "",
    tags: ["tv", "samsung"],
  },
  {
    id: "3",
    productName: "MacBook Air M3",
    store: "Apple Store",
    category: "Computers",
    price: 114900,
    currency: "₹",
    purchaseDate: "2024-06-01",
    warrantyMonths: 12,
    warrantyExpiry: "2025-06-01",
    returnDeadline: "2024-06-15",
    imageUrl: null,
    notes: "Space Gray, 8GB RAM, 256GB SSD",
    extractedText: "",
    tags: ["apple", "laptop"],
  },
  {
    id: "4",
    productName: "Dyson V15 Detect",
    store: "Dyson Official",
    category: "Appliances",
    price: 62900,
    currency: "₹",
    purchaseDate: "2023-11-20",
    warrantyMonths: 24,
    warrantyExpiry: "2025-11-20",
    returnDeadline: "2023-12-05",
    imageUrl: null,
    notes: "Gold/Iron color",
    extractedText: "",
    tags: ["vacuum", "dyson"],
  },
];

// Load reminder settings saved from Settings page
const loadReminderSettings = () => {
  try {
    const s = localStorage.getItem("vault-reminder-settings");
    return s ? JSON.parse(s) : { email: "", reminderDays: [30, 7, 1] };
  } catch {
    return { email: "", reminderDays: [30, 7, 1] };
  }
};

// Fire-and-forget email check for a single receipt
const checkAndEmailReceipt = async (receipt) => {
  const { email, reminderDays } = loadReminderSettings();
  if (!email || !receipt.warrantyExpiry) return;

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(receipt.warrantyExpiry);
  expiry.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((expiry - now) / 86400000);

  // Send immediately if warranty is within any reminder threshold
  // e.g. if warranty expires in 25 days and user has 30d selected → send
  // Also send if daysLeft is LESS than or equal to the threshold (not just exact match)
  const shouldSend = reminderDays.some((d) => daysLeft <= d && daysLeft >= 0);

  if (shouldSend) {
    try {
      const { sendWarrantyReminder } = await import("../utils/emailUtils");
      await sendWarrantyReminder({
        toEmail: email,
        productName: receipt.productName,
        expiryDate: receipt.warrantyExpiry,
        daysLeft,
      });
      console.log(`Reminder sent for ${receipt.productName} (${daysLeft} days left)`);
    } catch (err) {
      console.warn("Email reminder failed:", err.message);
    }
  }
};

export const useReceiptStore = create(
  persist(
    (set, get) => ({
      receipts: sampleReceipts,
      selectedReceipt: null,
      isModalOpen: false,
      searchQuery: "",
      filterCategory: "All",
      sortBy: "date",

      addReceipt: (receipt) => {
        const newReceipt = { ...receipt, id: Date.now().toString() };
        set((state) => ({
          receipts: [newReceipt, ...state.receipts],
        }));
        // Trigger email check right after adding
        checkAndEmailReceipt(newReceipt);
      },

      updateReceipt: (id, updates) =>
        set((state) => ({
          receipts: state.receipts.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        })),

      deleteReceipt: (id) =>
        set((state) => ({
          receipts: state.receipts.filter((r) => r.id !== id),
        })),

      setSelectedReceipt: (receipt) =>
        set({ selectedReceipt: receipt, isModalOpen: !!receipt }),

      closeModal: () => set({ selectedReceipt: null, isModalOpen: false }),

      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilterCategory: (cat) => set({ filterCategory: cat }),
      setSortBy: (sort) => set({ sortBy: sort }),

      getFilteredReceipts: () => {
        const { receipts, searchQuery, filterCategory, sortBy } = get();
        let filtered = receipts;

        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (r) =>
              r.productName.toLowerCase().includes(q) ||
              r.store.toLowerCase().includes(q) ||
              r.category.toLowerCase().includes(q)
          );
        }

        if (filterCategory !== "All") {
          filtered = filtered.filter((r) => r.category === filterCategory);
        }

        filtered = [...filtered].sort((a, b) => {
          if (sortBy === "date")
            return new Date(b.purchaseDate) - new Date(a.purchaseDate);
          if (sortBy === "price") return b.price - a.price;
          if (sortBy === "expiry")
            return new Date(a.warrantyExpiry) - new Date(b.warrantyExpiry);
          return 0;
        });

        return filtered;
      },
    }),
    { name: "receipt-vault-storage" }
  )
);