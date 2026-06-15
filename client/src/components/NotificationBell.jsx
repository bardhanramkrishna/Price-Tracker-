import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Tag, Mail } from "lucide-react";
import api from "../api/axios";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Poll every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);

    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  const unreadCount = notifications.filter(
    (n) => !n.isRead
  ).length;

  const handleMarkAllRead = async () => {
    try {
      await api.put("/notifications/read-all");

      setNotifications((prev) =>
        prev.map((n) => ({
          ...n,
          isRead: true,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpen = () => {
    setOpen((prev) => !prev);
  };

  const timeAgo = (date) => {
    const diff =
      Date.now() - new Date(date).getTime();

    const mins = Math.floor(diff / 60000);

    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;

    const hours = Math.floor(mins / 60);

    if (hours < 24) return `${hours}h ago`;

    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-300"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
            <h3 className="text-white font-semibold text-sm">
              Notifications
            </h3>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-sm">
                No notifications yet. We'll let you know
                when prices drop!
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-3 px-4 py-3 border-b border-slate-700/50 ${
                    n.isRead
                      ? "opacity-60"
                      : "bg-indigo-500/5"
                  }`}
                >
                  <div className="bg-green-500/10 p-2 rounded-lg mt-0.5">
                    <Tag
                      className="text-green-400"
                      size={14}
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm text-white leading-snug">
                      {n.message}
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-slate-500">
                        {timeAgo(n.createdAt)}
                      </p>

                      {n.emailSent && (
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Mail size={11} />
                          Emailed
                        </span>
                      )}
                    </div>
                  </div>

                  {!n.isRead && (
                    <span className="w-2 h-2 bg-indigo-400 rounded-full mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}