import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useBudgetStore = create(
  persist(
    (set, get) => ({
      budgets: {
        Electronics: 50000,
        Appliances: 30000,
        Computers: 80000,
        Furniture: 20000,
        Clothing: 10000,
        "Food & Grocery": 8000,
        "Health & Beauty": 5000,
        Sports: 10000,
        Books: 3000,
        Other: 10000,
      },
      period: "monthly", // monthly | yearly

      setBudget: (category, amount) =>
        set((state) => ({
          budgets: { ...state.budgets, [category]: Number(amount) },
        })),

      setPeriod: (period) => set({ period }),

      getSpendingByCategory: (receipts) => {
        const { budgets, period } = get();
        const now = new Date();
        const filtered = receipts.filter((r) => {
          if (!r.purchaseDate) return false;
          const d = new Date(r.purchaseDate);
          if (period === "monthly") {
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          }
          return d.getFullYear() === now.getFullYear();
        });

        return Object.entries(budgets).map(([category, budget]) => {
          const spent = filtered
            .filter((r) => r.category === category)
            .reduce((s, r) => s + (r.price || 0), 0);
          const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
          return { category, budget, spent, pct, over: spent > budget };
        });
      },
    }),
    { name: "vault-budgets" }
  )
);