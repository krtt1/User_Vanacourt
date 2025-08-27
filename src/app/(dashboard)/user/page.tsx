"use client";

import { useEffect, useState } from "react";
import MetricCard from "@/components/MetricCard"; // สำหรับยอดค้างชำระ, รายการซ่อม, การแจ้งเตือน
import EventCalendar from "@/components/EventCalendar";
import Announcements from "@/components/Announcements";
import { decodeJWT } from "@/lib/auth";
import { getUserStay, getAllPayments, getRepairsByUser, getNotifications } from "@/lib/api";
import { PaymentStatus } from "@/types/payment";

const UserDashboard = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [roomNum, setRoomNum] = useState<string>("...");
  const [dueAmount, setDueAmount] = useState<number>(0);
  const [pendingRepairs, setPendingRepairs] = useState<number>(0);
  const [notifications, setNotifications] = useState<number>(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const decoded = decodeJWT(token);
    if (!decoded?.user_id) return;
    setUserId(decoded.user_id);
  }, []);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        // ห้องของ user
        const stay = await getUserStay(userId);
        setRoomNum(stay.room_num || "ไม่พบข้อมูล");

        // ยอดค้างชำระ
        const payments = await getAllPayments();
        const userPayments = payments.filter(
          p => p.user_id === userId && Number(p.status ?? 0) === PaymentStatus.Pending
        );
        setDueAmount(userPayments.reduce((sum, p) => sum + Number(p.payment_total ?? 0), 0));

        // รายการซ่อมรอดำเนินการ
        const repairs = await getRepairsByUser(userId);
        setPendingRepairs(repairs.filter(r => r.repair_status === "pending").length);

        // การแจ้งเตือน
        const notifs = await getNotifications(userId);
        setNotifications(notifs.filter(n => !n.read_status).length);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [userId]);

  return (
    <div className="p-4 flex gap-4 flex-col md:flex-row">
      {/* LEFT Section: Metric Cards */}
      <div className="w-full lg:w-2/3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard type="ห้องของคุณ" value={roomNum} index={0} />
          <MetricCard type="ยอดค้างชำระ" value={`${dueAmount.toLocaleString()}฿`} index={1} />
          <MetricCard type="รายการซ่อมรอดำเนินการ" value={pendingRepairs} index={2} />
          <MetricCard type="การแจ้งเตือน" value={notifications} index={3} />
        </div>
      </div>

      {/* RIGHT Section: Calendar / Announcements */}
      <div className="w-full lg:w-1/3 flex flex-col gap-8">
        <EventCalendar />
        {/* ส่ง userId เข้าไปให้ Announcements */}
        {userId && <Announcements userId={userId} />}
      </div>
    </div>
  );
};

export default UserDashboard;
