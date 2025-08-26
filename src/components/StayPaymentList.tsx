"use client";

import { useEffect, useState } from "react";
import { PaymentData, Stay } from "@/types/payment";
import { getAllPayments } from "@/app/(dashboard)/payment/paymentAction";

interface Props {
  stay: Stay;
  adminId: string;
  adminUsername: string;
  onClose: () => void;
}

const StayPaymentList = ({ stay, onClose }: Props) => {
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      const data = await getAllPayments(stay.stay_id);
      setPayments(data);
      setLoading(false);
    };
    fetchPayments();
  }, [stay]);

  if (loading) return <p>กำลังโหลดบิล...</p>;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={onClose}>
      <div className="bg-white p-6 rounded-lg w-96 shadow-lg" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold mb-4">รายการบิลของห้อง {stay.room_num}</h2>
        {payments.length === 0 ? (
          <p>ยังไม่มีบิล</p>
        ) : (
          <ul className="space-y-2 max-h-80 overflow-y-auto">
            {payments.map(p => (
              <li key={p.payment_id} className="border p-2 rounded">
                <p>วันที่: {p.payment_date}</p>
                <p>ค่าเช่าห้อง: {p.room_price}</p>
                <p>ค่าน้ำ: {p.water_amount * p.water_price}</p>
                <p>ค่าไฟ: {p.ele_amount * p.ele_price}</p>
                <p>ค่าใช้จ่ายอื่น: {p.other_payment} ({p.other_payment_detail})</p>
                <p>สถานะ: {p.status}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-end mt-4">
          <button onClick={onClose} className="bg-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-400">ปิด</button>
        </div>
      </div>
    </div>
  );
};

export default StayPaymentList;
