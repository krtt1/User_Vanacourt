"use client";

import { useState, useEffect } from "react";
import NotificationList from "@/components/NotificationList";
import { decodeJWT } from "@/lib/auth";

const NotificationPage = () => {
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [adminId, setAdminId] = useState<string | undefined>(undefined);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoadingAuth(false);
      return;
    }

    try {
      const decoded = decodeJWT(token);
      if (decoded?.user_id) setUserId(decoded.user_id);
      if (decoded?.admin_id) setAdminId(decoded.admin_id);
    } catch (err) {
      console.error("Invalid token:", err);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  if (loadingAuth) return <p className="text-gray-500 p-6">กำลังตรวจสอบสิทธิ์...</p>;

  if (!userId && !adminId) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 items-center justify-center">
        <p className="text-gray-700 text-lg">กรุณาเข้าสู่ระบบเพื่อดู Notifications</p>
        <a
          href="/sign-in"
          className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          เข้าสู่ระบบ
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-1 p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Notifications</h1>
        {/* ส่งทั้ง userId และ adminId ให้ NotificationList */}
        <NotificationList userId={userId} adminId={adminId} />
      </main>
    </div>
  );
};

export default NotificationPage;
