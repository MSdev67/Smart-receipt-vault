import { useLocation } from "react-router-dom";
import { Bell, Plus } from "lucide-react";
import { useNotificationStore } from "../../store/notificationStore";

const titles = {
  "/dashboard": {
    title: "Dashboard",
    sub: "Overview of your receipts & warranties",
  },
  "/receipts": {
    title: "My Receipts",
    sub: "Manage and search all receipts",
  },
  "/warranties": {
    title: "Warranties",
    sub: "Track warranty & return deadlines",
  },
  "/notifications": {
    title: "Notifications",
    sub: "Alerts and reminders",
  },
  "/settings": {
    title: "Settings",
    sub: "Configure your vault preferences",
  },
};

export default function Header({ onAddReceipt }) {
  const { pathname } = useLocation();
  const info = titles[pathname] || { title: "Vault", sub: "" };

  const notifications = useNotificationStore((s) => s.notifications);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="bg-vault-surface border-b border-vault-border px-6 py-4 flex items-center justify-between">
      {/* Left */}
      <div>
        <h2 className="font-bold text-xl text-vault-text">{info.title}</h2>
        <p className="text-xs text-vault-subtext">{info.sub}</p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Add Receipt Button */}
        <button
          onClick={onAddReceipt}
          className="flex items-center gap-2 bg-vault-accent text-white px-4 py-2 rounded-lg hover:bg-vault-accentHover transition"
        >
          <Plus size={16} />
          Add Receipt
        </button>

        {/* Notification */}
        <div className="relative">
          <button className="w-9 h-9 rounded-lg bg-vault-card border-vault flex items-center justify-center">
            <Bell className="w-4 h-4 text-vault-subtext" />
          </button>

          {unread > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-vault-accent rounded-full text-white text-[10px] flex items-center justify-center">
              {unread}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}