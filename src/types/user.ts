// Stay ของ user
export interface UserStay {
  stay_id: string;
  room_num: string;
}

// Payment ของ user
export enum PaymentStatus {
  Pending = 0,
  Processing = 1,
  Paid = 2
}

export interface UserPayment {
  payment_id: string;
  stay_id: string;
  user_id: string;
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
  payment_total?: number;
  water_price?: number;
  ele_price?: number;
}

// สลิปชำระเงิน
export interface PaymentSlip {
  slip_id: string;
  payment_id: string;
  slip_url: string;
  uploaded_at: string;
}
