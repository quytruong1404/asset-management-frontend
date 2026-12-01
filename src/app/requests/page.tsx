"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://asset-management-backend-l2ew.onrender.com";

interface Device {
  id: number;
  code: string;
  name: string;
  category: string;
  status: string;
}

interface BorrowRequest {
  id: number;
  borrowerName: string;
  device: Device;
  borrowDate: string;
  returnDate: string | null;
  status: string;
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Chờ duyệt", className: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Đã duyệt", className: "bg-blue-100 text-blue-700" },
  RETURNED: { label: "Đã trả", className: "bg-green-100 text-green-700" },
  REJECTED: { label: "Từ chối", className: "bg-red-100 text-red-700" },
};

export default function RequestsPage() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);

  const [borrowerName, setBorrowerName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [borrowDate, setBorrowDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [returnDate, setReturnDate] = useState("");
  const [status, setStatus] = useState("PENDING");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  const loadDevices = () => {
    fetch(`${API_URL}/api/devices`)
      .then((res) => res.json())
      .then((data) => {
        setDevices(data);
        if (data.length > 0 && !deviceId) {
          setDeviceId(String(data[0].id));
        }
      })
      .catch((err) => console.error("Lỗi tải thiết bị:", err));
  };

  const loadRequests = () => {
    const url = searchKeyword.trim()
      ? `${API_URL}/api/borrow-requests/search?borrowerName=${encodeURIComponent(searchKeyword.trim())}`
      : `${API_URL}/api/borrow-requests`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setRequests(data))
      .catch((err) => console.error("Lỗi gọi API phiếu mượn:", err));
  };

  useEffect(() => {
    loadDevices();
  }, []);

  useEffect(() => {
    loadRequests();
  }, [searchKeyword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!deviceId) {
      alert("Vui lòng chọn thiết bị!");
      return;
    }

    const url = editingId
      ? `${API_URL}/api/borrow-requests/${editingId}`
      : `${API_URL}/api/borrow-requests`;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        borrowerName,
        device: { id: Number(deviceId) },
        borrowDate,
        returnDate: returnDate || null,
        status,
      }),
    });

    if (res.ok) {
      handleCancelEdit();
      loadRequests();
    } else {
      alert(editingId ? "Cập nhật phiếu thất bại!" : "Tạo phiếu thất bại!");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa phiếu mượn này?")) return;

    const res = await fetch(`${API_URL}/api/borrow-requests/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadRequests();
    } else {
      alert("Xóa thất bại!");
    }
  };

  const handleEditClick = (item: BorrowRequest) => {
    setEditingId(item.id);
    setBorrowerName(item.borrowerName);
    setDeviceId(item.device ? String(item.device.id) : "");
    setBorrowDate(item.borrowDate || "");
    setReturnDate(item.returnDate || "");
    setStatus(item.status);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setBorrowerName("");
    if (devices.length > 0) setDeviceId(String(devices[0].id));
    setBorrowDate(new Date().toISOString().split("T")[0]);
    setReturnDate("");
    setStatus("PENDING");
  };

  return (
    <div className="space-y-6">
      {/* FORM TẠO / CẬP NHẬT PHIẾU MƯỢN */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold">
          {editingId ? "Cập nhật Phiếu mượn" : "Tạo Phiếu mượn mới"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Tên người mượn"
            value={borrowerName}
            onChange={(e) => setBorrowerName(e.target.value)}
            required
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            required
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} - {d.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={borrowDate}
            onChange={(e) => setBorrowDate(e.target.value)}
            required
            title="Ngày mượn"
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            title="Ngày trả"
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          >
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Đã duyệt</option>
            <option value="RETURNED">Đã trả</option>
            <option value="REJECTED">Từ chối</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700"
          >
            {editingId ? "Lưu cập nhật" : "+ Tạo phiếu mượn"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="bg-slate-400 text-white px-4 py-2 rounded text-sm font-medium hover:bg-slate-500"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      {/* BẢNG DANH SÁCH PHIẾU MƯỢN */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Danh sách Phiếu mượn / Trả</h1>

        {/* THANH TÌM KIẾM */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm theo tên người mượn..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="w-full md:w-1/3 border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <table className="w-full border-collapse border border-slate-200 text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 p-2 text-left">Người mượn</th>
              <th className="border border-slate-200 p-2 text-left">Thiết bị</th>
              <th className="border border-slate-200 p-2 text-left">Ngày mượn</th>
              <th className="border border-slate-200 p-2 text-left">Ngày trả</th>
              <th className="border border-slate-200 p-2 text-left">Trạng thái</th>
              <th className="border border-slate-200 p-2 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="border border-slate-200 p-2 font-medium">{item.borrowerName}</td>
                <td className="border border-slate-200 p-2">
                  {item.device ? `${item.device.code} - ${item.device.name}` : "—"}
                </td>
                <td className="border border-slate-200 p-2">{item.borrowDate}</td>
                <td className="border border-slate-200 p-2">{item.returnDate || "—"}</td>
                <td className="border border-slate-200 p-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      STATUS_LABELS[item.status]?.className || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {STATUS_LABELS[item.status]?.label || item.status}
                  </span>
                </td>
                <td className="border border-slate-200 p-2 text-center space-x-2">
                  <button
                    onClick={() => handleEditClick(item)}
                    className="bg-amber-500 text-white px-3 py-1 rounded text-xs hover:bg-amber-600"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
