// src/lib/api.ts
import { RepairItem, RepairFormData, RepairlistItem } from "@/types/repair";
import { Stay,  BillType, PaymentData, PaymentStatus } from "@/types/payment";
import { NotificationItem, NotificationPayload } from "@/types/notification";

const BASE_URL = "http://localhost:5000";
const NOTIF_BASE = `${BASE_URL}/notificationrepairs`;

// -------------------- Helper --------------------
async function handleFetch<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || data.message || "Something went wrong");
    }
    return data;
  } catch (err: any) {
    console.error("Fetch error:", err);
    throw new Error(err.message || "Network error");
  }
}

function safeNumber(value: any): number {
  return value != null ? Number(value) : 0;
}

// ==================== USER ====================
export async function getAllUsers(): Promise<User[]> {
  return handleFetch(`${BASE_URL}/users/getall`, { cache: "no-store" });
}

export async function createUser(userData: UserFormData): Promise<User> {
  return handleFetch(`${BASE_URL}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
}

export async function updateUser(userId: string, userData: Partial<UserFormData>): Promise<User> {
  return handleFetch(`${BASE_URL}/users/${userId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
}

export async function deleteUser(userId: string): Promise<boolean> {
  await handleFetch(`${BASE_URL}/users/${userId}`, { method: "DELETE" });
  return true;
}

// ==================== ROOM ====================
export async function getAllRooms(): Promise<Room[]> {
  return handleFetch(`${BASE_URL}/rooms/getall`, { cache: "no-store" });
}

export async function createRoom(roomData: RoomFormData): Promise<Room> {
  return handleFetch(`${BASE_URL}/rooms/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(roomData),
  });
}

export async function updateRoom(roomId: string, roomData: Partial<RoomFormData>): Promise<Room> {
  return handleFetch(`${BASE_URL}/rooms/${roomId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(roomData),
  });
}

export async function deleteRoom(roomId: string): Promise<boolean> {
  await handleFetch(`${BASE_URL}/rooms/${roomId}`, { method: "DELETE" });
  return true;
}

// ==================== REPAIR ====================
export async function getAllRepairs(): Promise<RepairItem[]> {
  const data: any[] = await handleFetch(`${BASE_URL}/repairs/getall`, { cache: "no-store" });
  return data.map(mapRepair);
}

export async function getRepairsByUser(userId?: string): Promise<RepairItem[]> {
  try {
    const uid = userId || localStorage.getItem("userId");
    if (!uid) throw new Error("ไม่พบ userId สำหรับดึงรายการซ่อม");

    const data = await handleFetch(`${BASE_URL}/repairs/getuser/${uid}`, { cache: "no-store" });
    return data.map(mapRepair);
  } catch (err: any) {
    if (err.message.includes("ไม่พบข้อมูลการซ่อม")) return [];
    throw err;
  }
}

export async function getRepairById(repairId: string): Promise<RepairItem> {
  const r: any = await handleFetch(`${BASE_URL}/repairs/${repairId}`, { cache: "no-store" });
  return mapRepair(r);
}

export async function createRepairItem(repairData: RepairFormData): Promise<RepairItem> {
  const reportedDate = repairData.reported_date
    ? new Date(repairData.reported_date).toISOString()
    : new Date().toISOString();
  const payload = {
    stay_id: repairData.stay_id,
    room_id: repairData.room_id,
    admin_id: repairData.admin_id,
    repairlist_id: String(repairData.repairlist_id),
    repair_status: repairData.status || "pending",
    repair_date: reportedDate,
  };
  const r = await handleFetch(`${BASE_URL}/repairs/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return mapRepair(r);
}

export async function updateRepairItem(repairId: string, payload: Partial<RepairFormData> & { repair_status?: string }): Promise<RepairItem> {
  const r = await handleFetch(`${BASE_URL}/repairs/${repairId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return mapRepair(r);
}

export async function deleteRepairItem(repairId: string): Promise<boolean> {
  await handleFetch(`${BASE_URL}/repairs/${repairId}`, { method: "DELETE" });
  return true;
}

function mapRepair(r: any): RepairItem {
  return {
    ...r,
    repairlist: r.repairlist
      ? {
          repairlist_details: r.repairlist.repairlist_details ?? "",
          repairlist_price: safeNumber(r.repairlist.repairlist_price),
        }
      : null,
  };
}

// ==================== REPAIRLIST ====================
export async function getAllRepairlists(): Promise<RepairlistItem[]> {
  const data: any[] = await handleFetch(`${BASE_URL}/repairlists/getall`, { cache: "no-store" });
  return data.map(r => ({
    repairlist_id: r.repairlist_id,
    repairlist_details: r.repairlist_details ?? "",
    repairlist_price: safeNumber(r.repairlist_price),
  }));
}

// ==================== USER STAY ====================
export async function getUserStay(userId: string): Promise<{ stay_id: string; room_num: string }> {
  if (!userId) throw new Error("ไม่พบ userId");

  // เรียก API backend ของคุณที่ดึง stay ของ user
  const data = await handleFetch(`${BASE_URL}/stays/getuser/${userId}`, { cache: "no-store" });

  if (!data || !data.stay_id) {
    throw new Error("ไม่พบ stay ของผู้ใช้");
  }

  return {
    stay_id: data.stay_id,
    room_num: data.room_num ?? "ไม่พบเลขห้อง",
  };
}


// ==================== STAY ====================
export async function getAllStays(): Promise<Stay[]> {
  const data: Stay[] = await handleFetch(`${BASE_URL}/stays/getall`, { cache: "no-store" });
  return data.map(s => ({
    ...s,
    user_name: s.user_name ?? "Unknown User",
    room_num: s.room_num ?? "Unknown Room",
  }));
}

export async function createStay(stayData: StayFormData): Promise<Stay> {
  if (!stayData.user_id || !stayData.room_id) throw new Error("กรุณาเลือกผู้ใช้และห้องก่อนบันทึก");
  const newStay = await handleFetch<Stay>(`${BASE_URL}/stays/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(stayData),
  });
  newStay.user_name = newStay.user_name ?? "Unknown User";
  newStay.room_num = newStay.room_num ?? "Unknown Room";
  return newStay;
}

export async function updateStay(stayId: string, stayData: Partial<StayFormData>): Promise<Stay> {
  const updatedStay = await handleFetch<Stay>(`${BASE_URL}/stays/${stayId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(stayData),
  });
  updatedStay.user_name = updatedStay.user_name ?? "Unknown User";
  updatedStay.room_num = updatedStay.room_num ?? "Unknown Room";
  return updatedStay;
}

export async function deleteStay(stayId: string): Promise<boolean> {
  await handleFetch(`${BASE_URL}/stays/${stayId}`, { method: "DELETE" });
  return true;
}

// ==================== BILLTYPE ====================
export async function getAllBillTypes(): Promise<BillType[]> {
  return handleFetch(`${BASE_URL}/billtype/getall`, { cache: "no-store" });
}

// ==================== PAYMENT ====================
export async function getAllPayments(): Promise<PaymentData[]> {
  return handleFetch<PaymentData[]>(`${BASE_URL}/payments/getall`, { cache: "no-store" });
}

export async function createPayment(data: PaymentData): Promise<PaymentData> {
  return handleFetch<PaymentData>(`${BASE_URL}/payments/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

// upload slip
export async function uploadPaymentSlip(paymentId: string, file: File) {
  const formData = new FormData();
  formData.append("slip", file);
  formData.append("payment_id", paymentId);
  return handleFetch(`${BASE_URL}/payment-slips`, { method: "POST", body: formData });
}

// get all slips
export async function getAllPaymentSlips() {
  return handleFetch(`${BASE_URL}/payment-slips`);
}

// ==================== NOTIFICATION ====================
export async function getNotifications(userId?: string, adminId?: string): Promise<NotificationItem[]> {
  try {
    let notifications: NotificationItem[] = [];

    // ---------------- User ----------------
    if (userId) {
      // 1. ดึง stay ของ user
      const stay = await getUserStay(userId);
      const stayId = stay.stay_id;

      // 2. ดึง NotificationRepair ทั้งหมด แล้ว filter ด้วย stay_id
      const allRepairNotifs: NotificationItem[] = await handleFetch(`${BASE_URL}/notificationrepairs/getall`, { cache: "no-store" });
      const repairNotifs = allRepairNotifs
        .filter(n => n.user_id === stayId || n.room_num === stay.room_num) // ถ้า backend ไม่เก็บ user_id ใช้ room_num หรือ stay_id
        .map(n => ({
          ...n,
          read_status: n.read_status ?? false,
          room_num: stay.room_num,
        }));

      // 3. ดึง notification ปกติจาก admin (บิล)
      const generalNotifs: NotificationItem[] = await handleFetch(`${BASE_URL}/notifications/user/${userId}`, { cache: "no-store" });

      notifications = [...repairNotifs, ...generalNotifs];
    }

    // ---------------- Admin ----------------
    else if (adminId) {
      const repairNotifs: NotificationItem[] = await handleFetch(`${BASE_URL}/notificationrepairs/user-or-admin?admin_id=${adminId}`, { cache: "no-store" });
      notifications = repairNotifs.map(n => ({
        ...n,
        read_status: n.read_status ?? false,
      }));
    }

    // ---------------- Map field ให้ตรงกัน ----------------
    const mapped = notifications.map(n => ({
      notification_id: n.notification_id,
      user_id: n.user_id,
      admin_id: n.admin_id,
      title: n.title,
      message: n.message,
      read_status: n.read_status ?? n.is_read ?? false, // map is_read
      created_at: n.created_at,
      admin_name: n.admin_name || n.admin?.admin_name || "",
      user_name: n.user_name || n.user?.user_name || "",
      room_num: n.room_num,
    }));

    // Sort ใหม่ล่าสุดก่อน
    return mapped.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (err: any) {
    console.error("Error fetching notifications:", err);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: string) {
  return handleFetch(`${NOTIF_BASE}/${notificationId}/read`, { method: "PATCH" });
}

export async function createNotification(payload: NotificationPayload) {
  return handleFetch(`${NOTIF_BASE}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}