import { Stay, PaymentData } from "@/types/payment";

const BASE_URL = "http://localhost:5000";

// ดึงข้อมูลการเข้าพัก
export const getAllStays = async (): Promise<Stay[]> => {
  const res = await fetch(`${BASE_URL}/stays/getall`);
  if (!res.ok) throw new Error("ไม่สามารถดึงข้อมูลการเข้าพักได้");
  return res.json();
};

// ดึงข้อมูลการชำระเงิน
export const getAllPayments = async (): Promise<PaymentData[]> => {
  const res = await fetch(`${BASE_URL}/payments/getall`);
  if (!res.ok) throw new Error("ไม่สามารถดึงข้อมูลการชำระเงินได้");
  return res.json();
};
