import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useNotificationStore = create(
  persist(
    (set) => ({
      notifications: [
        {
          id: "n1",
          type: "warning",
          title: "Warranty Expiring Soon",
          message: "Sony WH-1000XM5 warranty expires in 15 days.",
          receiptId: "1",
          date: new Date().toISOString(),
          read: false,
        },
        {
          id: "n2",
          type: "info",
          title: "Return Deadline Passed",
          message: "Dyson V15 return deadline has passed.",
          receiptId: "4",
          date: new Date(Date.now() - 86400000).toISOString(),
          read: false,
        },
        {
          id: "n3",
          type: "success",
          title: "Receipt Processed",
          message: "MacBook Air M3 receipt successfully scanned.",
          receiptId: "3",
          date: new Date(Date.now() - 172800000).toISOString(),
          read: true,
        },
      ],

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            { ...notification, id: Date.now().toString(), read: false },
            ...state.notifications,
          ],
        })),

      markRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({
            ...n,
            read: true,
          })),
        })),

      clearNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      getUnreadCount: () => {
        // computed in component via selector
      },
    }),
    { name: "vault-notifications" }
  )
);