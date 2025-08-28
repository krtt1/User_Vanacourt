"use client";

import { useState, useEffect, FormEvent } from "react";
import { decodeJWT } from "@/lib/auth";
import { RepairItem, RepairFormData, RepairlistItem } from "@/types/repair";
import { getRepairsByUser, createRepairItem, updateRepairItem, deleteRepairItem, getAllRepairlists, getUserStay } from "@/lib/api";

const statusMap: { [key: string]: string } = {
  pending: "รอซ่อม",
  completed: "ซ่อมแล้ว"
};

const thaiToEngStatus: { [key: string]: string } = {
  "รอซ่อม": "pending",
  "ซ่อมแล้ว": "completed"
};

const DEFAULT_ADMIN_ID = "5779bb7e-5b77-4f0f-905b-4bde758059bf"; // admin default

const RepairsTableUser = () => {
  const [repairs, setRepairs] = useState<RepairItem[]>([]);
  const [repairlists, setRepairlists] = useState<RepairlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingRepair, setEditingRepair] = useState<RepairItem | null>(null);

  const [formData, setFormData] = useState<RepairFormData>({
    stay_id: "",
    admin_id: DEFAULT_ADMIN_ID,
    repairlist_id: 0,
    status: "pending",
    reported_date: new Date().toISOString().split("T")[0],
  });

  const [userId, setUserId] = useState<string | null>(null);
  const [roomNum, setRoomNum] = useState<string>("");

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

    const fetchData = async () => {
      try {
        const stay = await getUserStay(userId);
        setFormData(prev => ({
          ...prev,
          stay_id: stay.stay_id,
          admin_id: DEFAULT_ADMIN_ID, // ตั้ง admin default
        }));
        setRoomNum(stay.room_num ?? "");

        const dataRepairlists = await getAllRepairlists();
        setRepairlists(dataRepairlists);

        await fetchRepairs();
      } catch (err: any) {
        console.error(err);
        setError(err.message || "เกิดข้อผิดพลาด");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const fetchRepairs = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getRepairsByUser(userId);
      setRepairs(data.map(r => ({
        ...r,
        room_num: r.room_num ?? roomNum
      })));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(prev => ({
      ...prev,
      repairlist_id: 0,
      status: "pending",
      reported_date: new Date().toISOString().split("T")[0],
      admin_id: DEFAULT_ADMIN_ID,
    }));
    setEditingRepair(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.repairlist_id) {
      setError("กรุณาเลือกรายการซ่อมให้ถูกต้อง");
      setLoading(false);
      return;
    }

    const payload = {
      stay_id: formData.stay_id,
      admin_id: formData.admin_id, // ส่ง admin_id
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
    const statusValue = thaiToEngStatus[item.repair_status || ""] || "pending";

    setEditingRepair(item);
    setFormData({
      stay_id: item.stay_id || "",
      admin_id: item.admin_name ? DEFAULT_ADMIN_ID : DEFAULT_ADMIN_ID, // ยังคงใช้ default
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
      <p>ห้องของคุณ: {roomNum || "ไม่พบข้อมูลห้อง"}</p>

      <button
        onClick={() => { resetForm(); setShowForm(true); }}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
      >
        เพิ่มรายการซ่อมใหม่
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-lg bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  {r.repairlist_details}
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
              <option value="pending">รอซ่อม</option>
              <option value="completed">ซ่อมแล้ว</option>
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
                <th className="py-3 px-6 text-left">สถานะ</th>
                <th className="py-3 px-6 text-left">วันที่แจ้ง</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm">
              {repairs.map(item => (
                <tr key={item.repair_id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6">{item.room_num || roomNum}</td>
                  <td className="py-3 px-6">{item.repairlist?.repairlist_details}</td>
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
