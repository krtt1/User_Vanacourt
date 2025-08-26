"use client";

import { useState, useEffect, FormEvent } from "react";
import { decodeJWT } from "@/lib/auth";
import { RepairItem, RepairFormData, RepairlistItem } from "@/types/repair";
import { getRepairsByUser, createRepairItem, updateRepairItem, deleteRepairItem, getAllRepairlists, getAllStays } from "@/lib/api";

interface StayWithRoom {
  stay_id: string;
  room_num: string;
}

const statusMap: { [key: string]: string } = {
  pending: "รอดำเนินการ",
  in_progress: "กำลังดำเนินการ",
  completed: "ซ่อมแล้ว",
  cancelled: "ยกเลิกแล้ว"
};

const thaiToEngStatus: { [key: string]: string } = {
  "รอดำเนินการ": "pending",
  "กำลังดำเนินการ": "in_progress",
  "ซ่อมแล้ว": "completed",
  "ยกเลิกแล้ว": "cancelled"
};

const RepairsTableUser = () => {
  const [repairs, setRepairs] = useState<RepairItem[]>([]);
  const [repairlists, setRepairlists] = useState<RepairlistItem[]>([]);
  const [stays, setStays] = useState<StayWithRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingRepair, setEditingRepair] = useState<RepairItem | null>(null);
  const [formData, setFormData] = useState<RepairFormData>({
    stay_id: "",
    admin_id: "",  // จะส่ง null หรือ "" ไป backend ได้
    repairlist_id: 0,
    status: "pending",
    reported_date: new Date().toISOString().split("T")[0],
  });

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/sign-in";
      return;
    }
    const decoded = decodeJWT(token);
    if (!decoded?.user_id) {
      localStorage.removeItem("token");
      window.location.href = "/sign-in";
      return;
    }
    setUserId(decoded.user_id);
  }, []);

  useEffect(() => {
    if (!userId) return;
    fetchStays();
    fetchRepairlists();
    fetchRepairs();
  }, [userId]);

  const fetchRepairs = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getRepairsByUser(userId);
      setRepairs(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStays = async () => {
    try {
      const data = await getAllStays();
      const filtered = data.filter(s => s.user_id === userId)
        .map(s => ({ stay_id: s.stay_id, room_num: s.room_num || "" }));
      setStays(filtered);

      if (filtered.length === 1) {
        setFormData(prev => ({ ...prev, stay_id: filtered[0].stay_id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRepairlists = async () => {
    try {
      const data = await getAllRepairlists();
      setRepairlists(data);
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData(prev => ({
      ...prev,
      repairlist_id: 0,
      status: "pending",
      reported_date: new Date().toISOString().split("T")[0],
    }));
    setEditingRepair(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.repairlist_id || !formData.stay_id) {
      setError("กรุณาเลือกห้องและรายการซ่อมให้ถูกต้อง");
      setLoading(false);
      return;
    }

    const payload = {
      stay_id: formData.stay_id,
      admin_id: formData.admin_id || null, // ส่ง null ถ้าไม่มี
      repairlist_id: String(formData.repairlist_id),
      repair_status: formData.status,
      repair_date: new Date(formData.reported_date).toISOString(),
    };

    try {
      if (editingRepair) {
        await updateRepairItem(editingRepair.repair_id, payload);
      } else {
        await createRepairItem(payload);
      }
      resetForm();
      setShowForm(false);
      fetchRepairs();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: RepairItem) => {
    const stay = stays.find(s => s.room_num === item.room_num);
    const statusValue = thaiToEngStatus[item.repair_status || ""] || "pending";

    setEditingRepair(item);
    setFormData({
      stay_id: stay?.stay_id || "",
      admin_id: item.admin_id || "",
      repairlist_id: item.repairlist?.repairlist_id || 0,
      status: statusValue,
      reported_date: item.repair_date?.split("T")[0] || new Date().toISOString().split("T")[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("คุณแน่ใจหรือไม่ที่จะลบรายการซ่อมนี้?")) return;
    setLoading(true);
    setError(null);
    try {
      await deleteRepairItem(id);
      fetchRepairs();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!userId) return <p>กรุณาเข้าสู่ระบบ...</p>;
  if (loading) return <p>กำลังโหลด...</p>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-8">
      <button
        onClick={() => { resetForm(); setShowForm(true); }}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
      >
        เพิ่มรายการซ่อมใหม่
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            {stays.length > 1 ? (
              <>
                <label>ห้อง:</label>
                <select
                  value={formData.stay_id}
                  onChange={e => setFormData(prev => ({ ...prev, stay_id: e.target.value }))}
                  required
                  className="shadow border rounded w-full py-2 px-3"
                >
                  <option value="">-- เลือกห้อง --</option>
                  {stays.map(s => <option key={s.stay_id} value={s.stay_id}>{s.room_num}</option>)}
                </select>
              </>
            ) : (
              <p>ห้อง: {stays[0]?.room_num || "ไม่พบข้อมูลห้อง"}</p>
            )}
          </div>

          <div>
            <label>รายการซ่อม:</label>
            <select
              value={formData.repairlist_id ? String(formData.repairlist_id) : ""}
              onChange={e => setFormData(prev => ({ ...prev, repairlist_id: Number(e.target.value) }))}
              required
              className="shadow border rounded w-full py-2 px-3"
            >
              <option value="">-- เลือกรายการซ่อม --</option>
              {repairlists.map(r => (
                <option key={r.repairlist_id} value={r.repairlist_id}>
                  {r.repairlist_details} ({r.repairlist_price})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>สถานะ:</label>
            <select
              value={formData.status}
              onChange={e => setFormData(prev => ({ ...prev, status: e.target.value }))}
              className="shadow border rounded w-full py-2 px-3"
            >
              <option value="pending">รอดำเนินการ</option>
              <option value="in_progress">กำลังดำเนินการ</option>
              <option value="completed">ซ่อมแล้ว</option>
              <option value="cancelled">ยกเลิกแล้ว</option>
            </select>
          </div>

          <div>
            <label>วันที่แจ้งซ่อม:</label>
            <input
              type="date"
              value={formData.reported_date}
              onChange={e => setFormData(prev => ({ ...prev, reported_date: e.target.value }))}
              className="shadow border rounded w-full py-2 px-3"
              required
            />
          </div>

          <div className="md:col-span-2 flex justify-end gap-2 mt-4">
            <button type="submit" disabled={loading} className="bg-green-500 hover:bg-green-700 text-white py-2 px-4 rounded">
              {editingRepair ? "บันทึกการแก้ไข" : "เพิ่มรายการซ่อม"}
            </button>
            <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="bg-gray-400 hover:bg-gray-600 text-white py-2 px-4 rounded">
              ยกเลิก
            </button>
          </div>
          {error && <p className="text-red-500 mt-2">{error}</p>}
        </form>
      )}

      {repairs.length === 0 && !loading ? (
        <p className="text-gray-600">ไม่พบรายการซ่อมของคุณ</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                <th className="py-3 px-6 text-left">ห้อง</th>
                <th className="py-3 px-6 text-left">รายละเอียด</th>
                <th className="py-3 px-6 text-left">ราคา</th>
                <th className="py-3 px-6 text-left">สถานะ</th>
                <th className="py-3 px-6 text-left">วันที่แจ้ง</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm">
              {repairs.map(item => (
                <tr key={item.repair_id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6">{item.room_num || "ไม่พบข้อมูลห้อง"}</td>
                  <td className="py-3 px-6">{item.repairlist?.repairlist_details}</td>
                  <td className="py-3 px-6">{item.repairlist?.repairlist_price}</td>
                  <td className="py-3 px-6">{statusMap[item.repair_status] || item.repair_status}</td>
                  <td className="py-3 px-6">{item.repair_date?.split("T")[0]}</td>
                  <td className="py-3 px-6 text-center flex justify-center gap-2">
                    <button onClick={() => handleEdit(item)} className="bg-yellow-500 hover:bg-yellow-700 text-white py-1 px-3 rounded text-xs">แก้ไข</button>
                    <button onClick={() => handleDelete(item.repair_id)} className="bg-red-500 hover:bg-red-700 text-white py-1 px-3 rounded text-xs">ลบ</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RepairsTableUser;
