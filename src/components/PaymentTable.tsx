"use client";

import React, { useState } from "react";
import { PaymentData } from "@/types/payment";
import { uploadPaymentSlip } from "@/lib/api";

interface PaymentTableUserProps {
  payments: PaymentData[];
}

const PaymentTableUser: React.FC<PaymentTableUserProps> = ({ payments }) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [fileMap, setFileMap] = useState<Record<string, File | null>>({});

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit", year: "numeric" });

  const formatPrice = (price: number | string) =>
    Number(price).toLocaleString("th-TH", { style: "currency", currency: "THB" });

  const getStatusText = (status?: number) => {
    switch (status) {
      case 1:
        return "กำลังดำเนินการ";
      case 2:
        return "ชำระแล้ว";
      default:
        return "-";
    }
  };

  const getStatusColor = (status?: number) => {
    switch (status) {
      case 1:
        return "bg-yellow-100 text-yellow-800";
      case 2:
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const toggleRow = (paymentId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      newSet.has(paymentId) ? newSet.delete(paymentId) : newSet.add(paymentId);
      return newSet;
    });
  };

  const handleFileChange = (paymentId: string, file: File | null) => {
    setFileMap(prev => ({ ...prev, [paymentId]: file }));
  };

  const handleUpload = async (paymentId: string) => {
    const file = fileMap[paymentId];
    if (!file) return alert("กรุณาเลือกไฟล์ก่อนอัปโหลด");

    try {
      setUploadingId(paymentId);
      await uploadPaymentSlip(paymentId, file);
      alert("อัปโหลดสลิปสำเร็จ");
      setFileMap(prev => ({ ...prev, [paymentId]: null }));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลด");
    } finally {
      setUploadingId(null);
    }
  };

  if (payments.length === 0)
    return <p className="text-gray-500 mt-4">ยังไม่มีข้อมูลการชำระเงิน</p>;

  return (
    <div className="overflow-x-auto mt-4 bg-white p-4 rounded shadow">
      <table className="min-w-full border border-gray-200">
        <thead>
          <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
            <th className="py-3 px-6 text-left">ห้อง</th>
            <th className="py-3 px-6 text-left">วันที่ชำระ</th>
            <th className="py-3 px-6 text-left">รวมเงิน</th>
            <th className="py-3 px-6 text-left">สถานะ</th>
            <th className="py-3 px-6 text-left">สลิป</th>
            <th className="py-3 px-6 text-left">รายละเอียด</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => {
            const isExpanded = expandedRows.has(p.payment_id);

            const statusNum = Number(p.status ?? p.payment_status ?? 0);
            const elePrice = Number(p.ele_price ?? 0);
            const waterPrice = Number(p.water_price ?? 0);
            const otherPayment = Number(p.other_payment ?? 0);
            const total = Number(p.payment_total ?? 0);
            const roomPrice = p.room_price ?? (total - elePrice - waterPrice - otherPayment);

            return (
              <React.Fragment key={p.payment_id}>
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6">{p.room_num}</td>
                  <td className="py-3 px-6">{formatDate(p.payment_date)}</td>
                  <td className="py-3 px-6">{formatPrice(total)}</td>
                  <td className="py-3 px-6">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(statusNum)}`}>
                      {getStatusText(statusNum)}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    {statusNum === 1 ? (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`file-${p.payment_id}`}
                          className="bg-blue-500 hover:bg-blue-700 text-white text-xs py-1 px-2 rounded cursor-pointer"
                        >
                          เลือกไฟล์
                        </label>
                        <input
                          id={`file-${p.payment_id}`}
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={e => handleFileChange(p.payment_id, e.target.files?.[0] ?? null)}
                        />
                        <span className="text-xs text-gray-600">
                          {fileMap[p.payment_id]?.name || "ยังไม่ได้เลือกไฟล์"}
                        </span>
                        <button
                          className="bg-green-500 hover:bg-green-700 text-white text-xs py-1 px-2 rounded"
                          disabled={uploadingId === p.payment_id || !fileMap[p.payment_id]}
                          onClick={e => {
                            e.stopPropagation();
                            handleUpload(p.payment_id);
                          }}
                        >
                          {uploadingId === p.payment_id ? "กำลังอัปโหลด..." : "Upload"}
                        </button>
                      </div>
                    ) : (
                      <span className="text-green-600 text-sm">ชำระแล้ว</span>
                    )}
                  </td>
                  <td className="py-3 px-6">
                    <button
                      onClick={() => toggleRow(p.payment_id)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-1 px-2 rounded text-xs"
                    >
                      {isExpanded ? "ซ่อนรายละเอียด" : "ดูรายละเอียด"}
                    </button>
                  </td>
                </tr>

                {isExpanded && (
                  <tr className="bg-gray-50">
                    <td colSpan={6} className="px-6 py-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <strong>ค่าห้อง:</strong> {formatPrice(roomPrice)}
                        </div>
                        <div>
                          <strong>ค่าไฟ:</strong> {formatPrice(elePrice)}
                        </div>
                        <div>
                          <strong>ค่าน้ำ:</strong> {formatPrice(waterPrice)}
                        </div>
                        <div>
                          <strong>ค่าใช้จ่ายอื่น:</strong> {formatPrice(otherPayment)}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentTableUser;
