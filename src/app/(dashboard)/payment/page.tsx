"use client";

import React, { useEffect, useState } from "react";
import PaymentTableUser from "@/components/PaymentTable";
import { getAllPayments } from "@/lib/api";
import { PaymentData } from "@/types/payment";
import { decodeJWT } from "@/lib/auth";

const PaymentPage = () => {
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    // อ่าน token และ decode หลังจากรันใน browser
    const token = localStorage.getItem("token");
    const decoded = token ? decodeJWT(token) : null;
    const userId = decoded?.user_id ?? null;
    setCurrentUserId(userId);

    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchPayments = async () => {
      try {
        const data = await getAllPayments();
        const userPayments = data.filter(p => p.user_id === userId);
        setPayments(userPayments);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  if (!currentUserId) return <p>กรุณาล็อกอินก่อนดูข้อมูลการชำระเงิน</p>;
  if (loading) return <p>กำลังโหลดข้อมูล...</p>;
  if (payments.length === 0) return <p>ยังไม่มีข้อมูลการชำระเงิน</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">ข้อมูลการชำระเงินของฉัน</h2>
      <PaymentTableUser payments={payments} />
    </div>
  );
};

export default PaymentPage;
