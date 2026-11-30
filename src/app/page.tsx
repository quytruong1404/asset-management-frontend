"use client";

import { useEffect, useState  } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://asset-management-backend-l2ew.onrender.com";

interface Device{
  id: number;
  code: string;
  name: string;
  category: string;
  status: string;
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  AVAILABLE: { label: "Sẵn sàng", className: "bg-green-100 text-green-700" },
  IN_USE: { label: "Đang sử dụng", className: "bg-blue-100 text-blue-700" },
  MAINTENANCE: { label: "Đang bảo trì", className: "bg-amber-100 text-amber-700" },
};

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Laptop");
  const [status, setStatus] = useState("AVAILABLE");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  const loadDevices = () => {
    const url = searchKeyword
      ? `${API_URL}/api/devices?keyword=${encodeURIComponent(searchKeyword)}`
      : `${API_URL}/api/devices`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setDevices(data))
      .catch((err) => console.error("Lỗi gọi API:", err));
  };

  useEffect(() => {
    loadDevices();
  }, [searchKeyword]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = editingId
      ? `${API_URL}/api/devices/${editingId}`
      : `${API_URL}/api/devices`;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code, name, category, status }),
    });

    if (res.ok) {
      handleCancelEdit();
      loadDevices();
    } else {
      alert(editingId ? "Cập nhật thất bại!" : "Thêm thất bại!");
    }
  };

  const handleDelete = async (id: number) => {
    if(!confirm("Bạn có chắc chắn muốn xóa thiết bị này?")) return;
    const res = await fetch(`${API_URL}/api/devices/${id}`, {
      method: "DELETE",
    });

    if(res.ok){
      loadDevices();
    } else{
      alert("Xóa thất bại!");
    }
  }
    const handleEditClick = (item: Device) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setStatus(item.status);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setCategory("Laptop");
    setStatus("AVAILABLE");
  };

  return (
    <div className="space-y-6">
      {/* FORM THÊM MỚI */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold">
          {editingId ? "Cập nhật Thiết bị" : "Thêm Thiết bị mới"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Mã TB (vd: TB-007)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Tên thiết bị"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          >
            <option value="Laptop">Laptop</option>
            <option value="Man hinh">Man hinh</option>
            <option value="May in">May in</option>
            <option value="Phu kien">Phu kien</option>
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-slate-300 rounded px-3 py-2 text-sm"
          >
            <option value="AVAILABLE">Sẵn sàng</option>
            <option value="IN_USE">Đang sử dụng</option>
            <option value="MAINTENANCE">Đang bảo trì</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700"
          >
            {editingId ? "Lưu cập nhật" : "+ Thêm thiết bị"}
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

      {/* BẢNG DANH SÁCH */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Danh sách Thiết bị</h1>

        {/* THANH TÌM KIẾM */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm theo mã hoặc tên thiết bị..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="w-full md:w-1/3 border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <table className="w-full border-collapse border border-slate-200 text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 p-2 text-left">Mã thiết bị</th>
              <th className="border border-slate-200 p-2 text-left">Tên thiết bị</th>
              <th className="border border-slate-200 p-2 text-left">Danh mục</th>
              <th className="border border-slate-200 p-2 text-left">Trạng thái</th>
              <th className="border border-slate-200 p-2 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="border border-slate-200 p-2 font-medium">{item.code}</td>
                <td className="border border-slate-200 p-2">{item.name}</td>
                <td className="border border-slate-200 p-2">{item.category}</td>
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