import { UserStay, UserPayment, PaymentSlip } from "@/types/user";

const BASE_URL = "http://localhost:5000";

// ---------------- Helper ----------------
async function handleFetch<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.message || "Something went wrong");
    return data;
  } catch (err: any) {
    console.error("Fetch error:", err);
    throw new Error(err.message || "Network error");
  }
}

// ================= User Stay =================
export async function getUserStay(userId: string): Promise<UserStay> {
  if (!userId) throw new Error("ไม่พบ userId");

  const data = await handleFetch(`${BASE_URL}/stays/getuser/${userId}`, { cache: "no-store" });

  if (!data || !data.stay_id) throw new Error("ไม่พบ stay ของผู้ใช้");

  return {
    stay_id: data.stay_id,
    room_num: data.room_num ?? "ไม่พบเลขห้อง",
  };
}

// ================= Payments =================
export async function getPaymentsByUser(userId: string): Promise<UserPayment[]> {
  if (!userId) throw new Error("ไม่พบ userId");

  const data = await handleFetch<UserPayment[]>(`${BASE_URL}/payments/user/${userId}`, { cache: "no-store" });

  // แปลง field ให้เป็น number
  return data.map(p => ({
    ...p,
    water_amount: Number(p.water_amount || 0),
    ele_amount: Number(p.ele_amount || 0),
    other_payment: Number(p.other_payment || 0),
    room_price: Number(p.room_price || 0),
    payment_total: Number(p.payment_total || 0),
    water_price: Number(p.water_price || 0),
    ele_price: Number(p.ele_price || 0),
  }));
}

export async function uploadPaymentSlip(paymentId: string, file: File) {
  const formData = new FormData();
  formData.append("slip", file);
  formData.append("payment_id", paymentId);
  return handleFetch(`${BASE_URL}/payment-slips`, { method: "POST", body: formData });
}

export async function getAllPaymentSlips(): Promise<PaymentSlip[]> {
  return handleFetch(`${BASE_URL}/payment-slips`);
}
