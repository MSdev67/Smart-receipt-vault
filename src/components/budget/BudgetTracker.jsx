import { useBudgetStore } from "../../store/budgetStore";
import { useReceiptStore } from "../../store/receiptStore";
import { useState } from "react";
import { Edit2, Check } from "lucide-react";
import { clsx } from "clsx";

function BudgetRow({ item, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(item.budget);
  const { setBudget } = useBudgetStore();

  const save = () => {
    setBudget(item.category, val);
    setEditing(false);
  };

  const barColor = item.pct >= 100 ? "bg-vault-red" : item.pct >= 80 ? "bg-vault-gold" : "bg-vault-green";

  return (
    <div className="bg-vault-bg border-vault rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-vault-text">{item.category}</span>
        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <span className="text-sm text-vault-muted">₹</span>
              <input type="number" value={val} onChange={(e) => setVal(e.target.value)}
                className="w-24 bg-vault-card border-vault rounded-lg px-2 py-1 text-xs text-vault-text focus:outline-none focus:border-vault-accent font-mono"
                autoFocus onKeyDown={(e) => e.key === "Enter" && save()} />
              <button onClick={save} className="text-vault-green hover:text-vault-green/80">
                <Check className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <span className={clsx("text-xs font-mono font-bold", item.over ? "text-vault-red" : "text-vault-subtext")}>
                ₹{item.spent.toLocaleString("en-IN")} / ₹{item.budget.toLocaleString("en-IN")}
              </span>
              <button onClick={() => setEditing(true)} className="text-vault-muted hover:text-vault-accent">
                <Edit2 className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="h-2 bg-vault-border rounded-full overflow-hidden">
        <div className={clsx("h-full rounded-full transition-all duration-500", barColor)} style={{ width: `${item.pct}%` }} />
      </div>
      {item.over && (
        <p className="text-xs text-vault-red mt-1.5 font-mono">
          Over budget by ₹{(item.spent - item.budget).toLocaleString("en-IN")}
        </p>
      )}
    </div>
  );
}

export default function BudgetTracker() {
  const { receipts } = useReceiptStore();
  const { getSpendingByCategory, period, setPeriod } = useBudgetStore();
  const data = getSpendingByCategory(receipts);
  const overCount = data.filter((d) => d.over).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-vault-subtext">
            {overCount > 0
              ? <span className="text-vault-red font-medium">{overCount} categories over budget</span>
              : <span className="text-vault-green font-medium">All categories within budget ✓</span>}
          </p>
        </div>
        <div className="flex gap-1 bg-vault-card rounded-lg p-1 border-vault">
          {["monthly", "yearly"].map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${period === p ? "bg-vault-accent text-white" : "text-vault-muted hover:text-vault-text"}`}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.filter((d) => d.budget > 0).map((item) => (
          <BudgetRow key={item.category} item={item} />
        ))}
      </div>
    </div>
  );
}