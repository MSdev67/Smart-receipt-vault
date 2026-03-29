import { useNotificationStore } from "../../store/notificationStore";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";
import Button from "../ui/Button";

const icons = {
  warning: { icon: AlertTriangle, color: "text-vault-gold bg-vault-gold/10" },
  success: { icon: CheckCircle2, color: "text-vault-green bg-vault-green/10" },
  info: { icon: Info, color: "text-vault-accent bg-vault-accent/10" },
  error: { icon: AlertTriangle, color: "text-vault-red bg-vault-red/10" },
};

export default function NotificationPanel() {
  const { notifications, markRead, clearNotification, markAllRead } = useNotificationStore();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-vault-subtext">{notifications.filter(n => !n.read).length} unread</span>
        <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>
      </div>
      <div className="space-y-2">
        {notifications.length === 0 && (
          <p className="text-center py-12 text-vault-subtext text-sm">No notifications</p>
        )}
        {notifications.map((n) => {
          const config = icons[n.type] || icons.info;
          const Icon = config.icon;
          return (
            <div key={n.id}
              onClick={() => markRead(n.id)}
              className={clsx(
                "flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all border",
                n.read ? "bg-vault-card border-vault-border opacity-60" : "bg-vault-card border-vault-accent/20 hover:border-vault-accent/40"
              )}>
              <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", config.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-vault-text">{n.title}</p>
                <p className="text-xs text-vault-subtext mt-0.5">{n.message}</p>
                <p className="text-xs text-vault-muted mt-1 font-mono">
                  {formatDistanceToNow(new Date(n.date), { addSuffix: true })}
                </p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); clearNotification(n.id); }}
                className="text-vault-muted hover:text-vault-text p-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}