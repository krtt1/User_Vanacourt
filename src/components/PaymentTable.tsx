"use client";

import React, { useEffect, useState } from "react";
import { PaymentData, Slip } from "@/types/payment";
import { uploadPaymentSlip, getAllPaymentSlips } from "@/lib/api";

interface PaymentTableUserProps {
  payments: PaymentData[];
}

const PaymentTableUser: React.FC<PaymentTableUserProps> = ({ payments }) => {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [fileMap, setFileMap] = useState<Record<string, File | null>>({});
  const [slips, setSlips] = useState<Slip[]>([]);
  const [loadingSlips, setLoadingSlips] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // -------------------- FETCH SLIPS --------------------
  const fetchSlips = async () => {
    try {
      setLoadingSlips(true);
      const data: Slip[] = await getAllPaymentSlips();
      setSlips(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error(err);
      setSlips([]);
      setError("ไม่สามารถโหลดสลิปได้");
    } finally {
      setLoadingSlips(false);
    }
  };

  useEffect(() => {
    fetchSlips();
  }, []);

  // -------------------- FORMAT --------------------
  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatPrice = (price: number | string) =>
    Number(price).toLocaleString("th-TH", { style: "currency", currency: "THB" });

  const getStatusText = (status: string) => {
    switch (status) {
      case "1":
        return "กำลังดำเนินการ";
      case "2":
        return "ชำระแล้ว";
      default:
        return "-";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "1":
        return "bg-yellow-100 text-yellow-800";
      case "2":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // -------------------- HANDLERS --------------------
  const handleFileChange = (paymentId: string, file: File | null) => {
    setFileMap((prev) => ({ ...prev, [paymentId]: file }));
  };

  const handleUpload = async (paymentId: string) => {
    const file = fileMap[paymentId];
    if (!file) return alert("กรุณาเลือกไฟล์ก่อนอัปโหลด");

    try {
      setUploadingId(paymentId);
      await uploadPaymentSlip(paymentId, file);
      alert("อัปโหลดสลิปสำเร็จ");
      setFileMap((prev) => ({ ...prev, [paymentId]: null }));
      fetchSlips();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลด");
    } finally {
      setUploadingId(null);
    }
  };

  // -------------------- RENDER --------------------
  if (payments.length === 0) return <p className="text-gray-500 mt-4">ยังไม่มีข้อมูลการชำระเงิน</p>;

  return (
    <div className="overflow-x-auto mt-4">
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <table className="min-w-full border border-gray-200">
        <thead>
          <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
            <th className="py-3 px-6 text-left">ห้อง</th>
            <th className="py-3 px-6 text-left">วันที่ชำระ</th>
            <th className="py-3 px-6 text-left">รวมเงิน</th>
            <th className="py-3 px-6 text-left">สถานะ</th>
            <th className="py-3 px-6 text-left">สลิป</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => {
            const paymentSlips = Array.isArray(slips)
              ? slips.filter((s) => s.payment_id === p.payment_id)
              : [];

            return (
              <tr key={p.payment_id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors duration-150">
                <td className="py-3 px-6">{p.room_num}</td>
                <td className="py-3 px-6">{formatDate(p.payment_date)}</td>
                <td className="py-3 px-6">{formatPrice(p.payment_total)}</td>
                <td className="py-3 px-6">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(p.payment_status)}`}>
                    {getStatusText(p.payment_status)}
                  </span>
                </td>
                <td className="py-3 px-6">
                  {p.payment_status === "1" && (
                    <div className="flex flex-col gap-2">
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => handleFileChange(p.payment_id, e.target.files?.[0] ?? null)}
                      />
                      <button
                        className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                        disabled={uploadingId === p.payment_id}
                        onClick={() => handleUpload(p.payment_id)}
                      >
                        {uploadingId === p.payment_id ? "กำลังอัปโหลด..." : "อัปโหลด"}
                      </button>
                    </div>
                  )}
                  {loadingSlips && <p className="text-gray-400 text-sm mt-1">กำลังโหลดสลิป...</p>}
                  {paymentSlips.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1">
                      {paymentSlips.map((s) => (
                        <a
                          key={s.slip_id}
                          href={s.slip_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline text-sm"
                        >
                          ดูสลิป
                        </a>
                      ))}
                    </div>
                  )}
                  {p.payment_status === "2" && <span className="text-green-600 text-sm">ชำระแล้ว</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentTableUser;
