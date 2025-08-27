export interface NotificationItem {
  notification_id: string;
  user_id: string | null;
  admin_id: string | null;
  title: string;
  message: string;
  read_status: boolean;
  created_at: string;
  updated_at?: string; // optional เพราะ backend ไม่มี field นี้
  user_name?: string;  // map มาจาก user?.user_name
  admin_name?: string; // map มาจาก admin?.admin_name
  room_num?: string;   // เพิ่ม room_num เพื่อใช้แสดงเลขห้อง
}

export interface NotificationPayload {
  user_id?: string | null;
  admin_id?: string | null;
  title: string;
  message: string;
  room_num?: string; // เพิ่ม room_num เวลา create notification
}
