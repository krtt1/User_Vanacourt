// types/payment.ts

export interface Stay {
  stay_id: string;
  user_id: string;
  user_name: string;
  room_num: string;
  stay_date: string;
  stay_status: number;
}

export interface BillType {
  billtype_id: string;
  bill_type: string;
  billtype_price: number;
}

export enum PaymentStatus {
  Pending = 0,
  Processing = 1,
  Paid = 2
}

export interface PaymentData {
  payment_id: string;
  stay_id: string;
  user_id: string;       // <-- ใช้กรองเฉพาะ user login
  user_name: string;
  room_num: string;
  admin_id: string;
  water_amount: number;
  ele_amount: number;
  other_payment: number;
  other_payment_detail?: string;
  room_price: number;
  payment_date: string;
  status?: PaymentStatus;

  // ตัวช่วยคำนวณรวมเงินสำหรับตาราง
  payment_total?: number;

  // ราคาน้ำ-ไฟ ถ้ามี
  water_price?: number;
  ele_price?: number;
}

// ------------------------ NEW ------------------------
// สำหรับสลิปการชำระเงิน
export interface Slip {
  slip_id: string;
  payment_id: string;
  slip_url: string;        // URL ของไฟล์สลิป
  uploaded_at: string;     // วันเวลาที่อัปโหลด
}
