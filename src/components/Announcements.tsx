"use client";

import { useState, useEffect } from "react";
import { NotificationItem } from "@/types/notification";
import { getNotifications, markNotificationAsRead } from "@/lib/api";
import { formatDistanceToNow, parseISO } from "date-fns";

interface Props {
  userId?: string;
  adminId?: string;
}

const Announcements = ({ userId, adminId }: Props) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getNotifications(userId, adminId);
      // เลือก 3 รายการล่าสุด
      setNotifications(data.slice(0, 3));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "ไม่สามารถดึง Announcements ได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [userId, adminId]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.notification_id === id ? { ...n, read_status: true } : n)
      );
    } catch (err: any) {
      console.error(err);
      setError(err.message || "ไม่สามารถ mark as read ได้");
    }
  };

  if (loading) return <p className="text-gray-500">กำลังโหลด Announcements...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (notifications.length === 0) return <p className="text-gray-400">ไม่มี Announcements</p>;

  return (
    <div className="bg-white p-4 rounded-md">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Announcements</h1>
        <span className="text-xs text-gray-400 cursor-pointer">View All</span>
      </div>
      <div className="flex flex-col gap-4 mt-4">
        {notifications.map(notif => {
          const displayName = notif.user_name || notif.admin_name || "System";
          const initial = displayName[0].toUpperCase();
          const bgColor = notif.read_status ? "bg-white" : "bg-blue-50";

          return (
            <div key={notif.notification_id} className={`${bgColor} rounded-md p-4`}>
              <div className="flex items-center justify-between">
                <h2 className="font-medium">{notif.title}</h2>
                <span className="text-xs text-gray-400 bg-white rounded-md px-1 py-1">
                  {formatDistanceToNow(parseISO(notif.created_at), { addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
              {!notif.read_status && (
                <button
                  onClick={() => handleMarkAsRead(notif.notification_id)}
                  className="mt-2 bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                >
                  อ่านแล้ว
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Announcements;
