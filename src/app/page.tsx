"use client";

import { useEffect, useState } from "react";
import {
  Package,
  CheckCircle2,
  Clock,
  Wrench,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://asset-management-backend-l2ew.onrender.com";

interface Device {
  id: number;
  code: string;
  name: string;
  category: string;
  status: string;
}

const STATUS_META: Record<
  string,
  { label: string; badge: string; dot: string }
> = {
  AVAILABLE: {
    label: "Sẵn sàng",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  IN_USE: {
    label: "Đang sử dụng",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  MAINTENANCE: {
    label: "Đang bảo trì",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
};

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal Thêm / Sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Laptop");
  const [status, setStatus] = useState("AVAILABLE");

  // Toast thông báo
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadDevices = () => {
    const url = searchKeyword.trim()
      ? `${API_URL}/api/devices?keyword=${encodeURIComponent(searchKeyword.trim())}`
      : `${API_URL}/api/devices`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setDevices(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Lỗi gọi API:", err));
  };

  useEffect(() => {
    loadDevices();
  }, [searchKeyword]);

  const openAddModal = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setCategory("Laptop");
    setStatus("AVAILABLE");
    setIsModalOpen(true);
  };

  const openEditModal = (item: Device) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = editingId
      ? `${API_URL}/api/devices/${editingId}`
      : `${API_URL}/api/devices`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, name, category, status }),
      });

      if (res.ok) {
        closeModal();
        loadDevices();
        showToast(
          editingId
            ? "Cập nhật thiết bị thành công!"
            : "Thêm thiết bị mới thành công!"
        );
      } else {
        showToast(
          editingId
            ? "Cập nhật thất bại! Kiểm tra lại dữ liệu."
            : "Thêm thất bại! Mã thiết bị có thể đã tồn tại.",
          "error"
        );
      }
    } catch {
      showToast("Không thể kết nối tới máy chủ!", "error");
    }
  };

  const handleDelete = async (item: Device) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa thiết bị "${item.name}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/devices/${item.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        loadDevices();
        showToast("Đã xóa thiết bị!");
      } else {
        showToast("Xóa thiết bị thất bại!", "error");
      }
    } catch {
      showToast("Không thể kết nối tới máy chủ!", "error");
    }
  };

  // Thống kê nhanh
  const totalCount = devices.length;
  const availableCount = devices.filter((d) => d.status === "AVAILABLE").length;
  const inUseCount = devices.filter((d) => d.status === "IN_USE").length;
  const maintCount = devices.filter((d) => d.status === "MAINTENANCE").length;

  const displayedDevices =
    statusFilter === "ALL"
      ? devices
      : devices.filter((d) => d.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* 4 THẺ THỐNG KÊ (KPI CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Tổng thiết bị</div>
            <div className="text-2xl font-bold text-slate-800">{totalCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Sẵn sàng</div>
            <div className="text-2xl font-bold text-emerald-600">
              {availableCount}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Đang sử dụng</div>
            <div className="text-2xl font-bold text-blue-600">{inUseCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Đang bảo trì</div>
            <div className="text-2xl font-bold text-amber-600">{maintCount}</div>
          </div>
        </div>
      </div>

      {/* BẢNG DANH SÁCH CHÍNH */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Thanh công cụ: Tìm kiếm + Nút Thêm */}
        <div className="p-4 md:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã hoặc tên thiết bị..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm thiết bị</span>
          </button>
        </div>

        {/* Tabs lọc nhanh trạng thái */}
        <div className="px-4 md:px-5 py-2.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap gap-2">
          {[
            { key: "ALL", label: `Tất cả (${totalCount})` },
            { key: "AVAILABLE", label: `Sẵn sàng (${availableCount})` },
            { key: "IN_USE", label: `Đang sử dụng (${inUseCount})` },
            { key: "MAINTENANCE", label: `Đang bảo trì (${maintCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                statusFilter === tab.key
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bảng dữ liệu */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-5 font-semibold">Mã thiết bị</th>
                <th className="py-3.5 px-5 font-semibold">Tên thiết bị</th>
                <th className="py-3.5 px-5 font-semibold">Danh mục</th>
                <th className="py-3.5 px-5 font-semibold">Trạng thái</th>
                <th className="py-3.5 px-5 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedDevices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Không tìm thấy thiết bị nào phù hợp.
                  </td>
                </tr>
              ) : (
                displayedDevices.map((item) => {
                  const meta = STATUS_META[item.status] || {
                    label: item.status,
                    badge: "bg-slate-100 text-slate-700 border-slate-200",
                    dot: "bg-slate-400",
                  };
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <span className="font-mono text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                          {item.code}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-800">
                        {item.name}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${meta.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(item)}
                            title="Chỉnh sửa"
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            title="Xóa"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL POPUP THÊM / SỬA THIẾT BỊ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-base">
                {editingId ? "Cập nhật thông tin thiết bị" : "Thêm thiết bị mới"}
              </h3>
              <button
                onClick={closeModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Mã thiết bị *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: TB-006"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Tên thiết bị *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Laptop Dell XPS 13"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Danh mục
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Man hinh">Màn hình</option>
                    <option value="May in">Máy in</option>
                    <option value="Phu kien">Phụ kiện</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Trạng thái
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="AVAILABLE">Sẵn sàng</option>
                    <option value="IN_USE">Đang sử dụng</option>
                    <option value="MAINTENANCE">Đang bảo trì</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
                >
                  {editingId ? "Lưu cập nhật" : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST THÔNG BÁO */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-rose-600 text-white border-rose-500"
          }`}
        >
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
