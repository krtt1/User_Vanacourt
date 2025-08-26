"use client";

import { useEffect, useState } from "react";
import RepairsTable from "@/components/RepairsTable";
import { decodeJWT } from "@/lib/auth";

const RepairsPage = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      // ถ้าไม่มี token ให้ redirect ไป login
      window.location.href = "/sign-in";
      return;
    }

    const decoded = decodeJWT(token);

    if (!decoded?.user_id) {
      // ถ้า token ไม่ถูกต้อง
      localStorage.removeItem("token");
      window.location.href = "/sign-in";
      return;
    }

    setUserId(decoded.user_id);
    setLoading(false);
  }, []);

  if (loading) return <p className="p-6 text-center">กรุณาเข้าสู่ระบบ...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">รายการซ่อมของฉัน</h1>
      {userId && <RepairsTable userId={userId} />}
    </div>
  );
};

export default RepairsPage;
