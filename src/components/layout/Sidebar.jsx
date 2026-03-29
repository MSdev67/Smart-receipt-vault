import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Receipt, ShieldCheck, Bell,
  Settings, Vault, BarChart2, Wallet, Sparkles,
} from "lucide-react";
import { useNotificationStore } from "../../store/notificationStore";
import { clsx } from "clsx";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/receipts", icon: Receipt, label: "Receipts" },
  { to: "/warranties", icon: ShieldCheck, label: "Warranties" },
  { to: "/analytics", icon: BarChart2, label: "Analytics" },
  { to: "/budget", icon: Wallet, label: "Budget" },
  { to: "/ai", icon: Sparkles, label: "AI Assistant", accent: true },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const notifications = useNotificationStore((s) => s.notifications);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <aside className="w-64 flex-shrink-0 bg-vault-surface border-r border-vault-border flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-vault-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-vault-accent flex items-center justify-center glow-accent">
            <Vault className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-vault-text leading-none">Smart</h1>
            <p className="font-display text-xs text-vault-accent tracking-widest uppercase">Receipt Vault</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, accent }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive
                  ? accent
                    ? "bg-vault-accent text-white glow-accent"
                    : "bg-vault-accent/15 text-vault-accent border border-vault-accent/25"
                  : accent
                  ? "text-vault-accent hover:bg-vault-accent/10 border border-vault-accent/20"
                  : "text-vault-subtext hover:text-vault-text hover:bg-vault-card"
              )
            }>
            {({ isActive }) => (
              <>
                <Icon size={18} className={clsx(isActive && !accent ? "text-vault-accent" : !isActive && !accent ? "text-vault-muted group-hover:text-vault-text" : "")} />
                <span className="font-body">{label}</span>
                {label === "Notifications" && unread > 0 && (
                  <span className="ml-auto bg-vault-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-mono font-bold">
                    {unread}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-vault-border">
        <div className="bg-vault-card rounded-xl p-3 border-vault">
          <p className="text-xs text-vault-subtext font-mono">v2.0.0 · Smart Receipt Vault</p>
          <p className="text-xs text-vault-muted mt-0.5">AI-Powered · Analytics · Budget</p>
        </div>
      </div>
    </aside>
  );
}