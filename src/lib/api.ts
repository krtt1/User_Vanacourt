// src/lib/api.ts
import { RepairItem, RepairFormData, RepairlistItem } from "@/types/repair";
import { Stay,  BillType, PaymentData, PaymentStatus } from "@/types/payment";
import { NotificationItem, NotificationPayload } from "@/types/notification";

const BASE_URL = "http://localhost:5000";
const NOTIF_REPAIR_BASE = `${BASE_URL}/notificationrepairs`;
const NOTIF_BASE = `${BASE_URL}/notifications`; // สำหรับ Notification จาก admin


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

// ==================== NotificationRepair ====================
export async function getNotificationRepairs(userId?: string, adminId?: string): Promise<NotificationItem[]> {
  if (!userId && !adminId) return [];
  const params = new URLSearchParams();
  if (userId) params.append("user_id", userId);
  if (adminId) params.append("admin_id", adminId);

  const data: any[] = await handleFetch(`${NOTIF_REPAIR_BASE}/user-or-admin?${params.toString()}`);

  // map ให้ uniform field notification_id
  return data.map(n => ({
    ...n,
    type: "repair",
    notification_id: n.notificationrepair_id, // backend ใช้ notificationrepair_id เป็น PK
  }));
}

// ==================== Admin Notification ====================
export async function getNotificationsFromAdmin(userId?: string): Promise<NotificationItem[]> {
  if (!userId) return [];
  const data: any[] = await handleFetch(`${NOTIF_BASE}/user/${userId}`);
  return data.map(n => ({
    ...n,
    type: "admin",
    notification_id: n.notification_id,
  }));
}


// ==================== ดึง notification ทั้งหมด ====================
export async function getNotifications(userId?: string, adminId?: string): Promise<NotificationItem[]> {
  const [repairs, admins] = await Promise.all([
    getNotificationRepairs(userId, adminId),
    getNotificationsFromAdmin(userId),
  ]);

  // map Admin notification ให้เหมือน NotificationRepair
  const adminMapped = admins.map(n => ({
    ...n,
    read_status: (n as any).is_read ?? false, // map is_read -> read_status
  }));

  const allNotifs = [...repairs, ...adminMapped];
  allNotifs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return allNotifs;
}

// ==================== Mark as Read ====================
export async function markNotificationAsRead(id: string, type: "repair" | "admin") {
  if (!id) throw new Error("Notification ID ไม่ถูกต้อง");

  const base = type === "repair" ? NOTIF_REPAIR_BASE : NOTIF_BASE;
  console.log("[API] PATCH mark as read:", `${base}/${id}/read`);

  const res = await fetch(`${base}/${id}/read`, { method: "PATCH" });
  const text = await res.text();

  if (!res.ok) {
    let data;
    try { data = JSON.parse(text); } catch {}
    throw new Error(data?.error || text || "ไม่สามารถ mark as read ได้");
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// ==================== Create Notification (admin) ====================
export async function createNotification(payload: NotificationPayload) {
  const res = await fetch(`${NOTIF_BASE}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("สร้าง Notification ไม่สำเร็จ");
  return res.json();
}

// ดึง user info ตาม ID
export async function getUserById(userId: string): Promise<User> {
  if (!userId) throw new Error("ไม่พบ userId");

  const data = await handleFetch<User>(`${BASE_URL}/users/${userId}`, { cache: "no-store" });
  return data;
}