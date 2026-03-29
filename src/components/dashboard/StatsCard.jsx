import clsx from "clsx";

export default function StatsCard({
  title,
  value,
  sub,
  icon: Icon,
  accent = "accent",
  trend,
}) {
  const colors = {
    accent: "text-vault-accent bg-vault-accent/10",
    gold: "text-vault-gold bg-vault-gold/10",
    green: "text-vault-green bg-vault-green/10",
    red: "text-vault-red bg-vault-red/10",
  };

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5 hover:border-vault-accent/30 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        
        {/* ✅ SAFE ICON RENDER */}
        <div
          className={clsx(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            colors[accent] || colors.accent
          )}
        >
          {Icon ? (
            <Icon className="w-5 h-5" />
          ) : (
            <span className="text-xs">N/A</span>
          )}
        </div>

        {/* ✅ SAFE TREND */}
        {typeof trend === "number" && (
          <span
            className={clsx(
              "text-xs font-mono font-medium px-2 py-1 rounded-full",
              trend > 0
                ? "text-vault-green bg-vault-green/10"
                : "text-vault-red bg-vault-red/10"
            )}
          >
            {trend > 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>

      <div>
        {/* ✅ SAFE VALUE */}
        <p className="font-display font-bold text-2xl text-vault-text">
          {value ?? 0}
        </p>

        <p className="text-sm font-medium text-vault-subtext mt-0.5">
          {title || "N/A"}
        </p>

        {/* ✅ SAFE SUBTEXT */}
        {sub && (
          <p className="text-xs text-vault-muted mt-1">{sub}</p>
        )}
      </div>
    </div>
  );
}