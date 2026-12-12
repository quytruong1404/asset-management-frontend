"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  PackageCheck,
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

interface BorrowRequest {
  id: number;
  borrowerName: string;
  device: Device;
  borrowDate: string;
  returnDate: string | null;
  status: string;
}

const STATUS_META: Record<
  string,
  { label: string; badge: string; dot: string }
> = {
  PENDING: {
    label: "Chờ duyệt",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  APPROVED: {
    label: "Đã duyệt",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  RETURNED: {
    label: "Đã trả",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  REJECTED: {
    label: "Từ chối",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
};

export default function RequestsPage() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal Tạo / Sửa phiếu mượn
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [borrowDate, setBorrowDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [returnDate, setReturnDate] = useState("");
  const [status, setStatus] = useState("PENDING");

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
    fetch(`${API_URL}/api/devices`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setDevices(list);
        if (list.length > 0 && !deviceId) {
          setDeviceId(String(list[0].id));
        }
      })
      .catch((err) => console.error("Lỗi tải thiết bị:", err));
  };

  const loadRequests = () => {
    const url = searchKeyword.trim()
      ? `${API_URL}/api/borrow-requests/search?borrowerName=${encodeURIComponent(
          searchKeyword.trim()
        )}`
      : `${API_URL}/api/borrow-requests`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setRequests(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Lỗi gọi API phiếu mượn:", err));
  };

  useEffect(() => {
    loadDevices();
  }, []);

  useEffect(() => {
    loadRequests();
  }, [searchKeyword]);

  const openAddModal = () => {
    setEditingId(null);
    setBorrowerName("");
    if (devices.length > 0) setDeviceId(String(devices[0].id));
    setBorrowDate(new Date().toISOString().split("T")[0]);
    setReturnDate("");
    setStatus("PENDING");
    setIsModalOpen(true);
  };

  const openEditModal = (item: BorrowRequest) => {
    setEditingId(item.id);
    setBorrowerName(item.borrowerName);
    setDeviceId(item.device ? String(item.device.id) : "");
    setBorrowDate(item.borrowDate || "");
    setReturnDate(item.returnDate || "");
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceId) {
      showToast("Vui lòng chọn thiết bị!", "error");
      return;
    }

    const url = editingId
      ? `${API_URL}/api/borrow-requests/${editingId}`
      : `${API_URL}/api/borrow-requests`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          borrowerName,
          device: { id: Number(deviceId) },
          borrowDate,
          returnDate: returnDate || null,
          status,
        }),
      });

      if (res.ok) {
        closeModal();
        loadRequests();
        showToast(
          editingId
            ? "Cập nhật phiếu mượn thành công!"
            : "Tạo phiếu mượn mới thành công!"
        );
      } else {
        showToast(
          editingId ? "Cập nhật phiếu thất bại!" : "Tạo phiếu thất bại!",
          "error"
        );
      }
    } catch {
      showToast("Không thể kết nối tới máy chủ!", "error");
    }
  };

  const handleDelete = async (item: BorrowRequest) => {
    if (
      !confirm(
        `Bạn có chắc chắn muốn xóa phiếu mượn của "${item.borrowerName}"?`
      )
    )
      return;

    try {
      const res = await fetch(`${API_URL}/api/borrow-requests/${item.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        loadRequests();
        showToast("Đã xóa phiếu mượn!");
      } else {
        showToast("Xóa phiếu thất bại!", "error");
      }
    } catch {
      showToast("Không thể kết nối tới máy chủ!", "error");
    }
  };

  // Thống kê nhanh
  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === "PENDING").length;
  const approvedCount = requests.filter((r) => r.status === "APPROVED").length;
  const returnedCount = requests.filter((r) => r.status === "RETURNED").length;

  const displayedRequests =
    statusFilter === "ALL"
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* 4 THẺ THỐNG KÊ (KPI CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Tổng phiếu</div>
            <div className="text-2xl font-bold text-slate-800">{totalCount}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Chờ duyệt</div>
            <div className="text-2xl font-bold text-amber-600">
              {pendingCount}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Đã duyệt</div>
            <div className="text-2xl font-bold text-blue-600">
              {approvedCount}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Đã trả</div>
            <div className="text-2xl font-bold text-emerald-600">
              {returnedCount}
            </div>
          </div>
        </div>
      </div>

      {/* BẢNG DANH SÁCH CHÍNH */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Thanh công cụ */}
        <div className="p-4 md:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên người mượn..."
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
            <span>Tạo phiếu mượn</span>
          </button>
        </div>

        {/* Tabs lọc nhanh trạng thái */}
        <div className="px-4 md:px-5 py-2.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap gap-2">
          {[
            { key: "ALL", label: `Tất cả (${totalCount})` },
            { key: "PENDING", label: `Chờ duyệt (${pendingCount})` },
            { key: "APPROVED", label: `Đã duyệt (${approvedCount})` },
            { key: "RETURNED", label: `Đã trả (${returnedCount})` },
            {
              key: "REJECTED",
              label: `Từ chối (${
                requests.filter((r) => r.status === "REJECTED").length
              })`,
            },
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
                <th className="py-3.5 px-5 font-semibold">Người mượn</th>
                <th className="py-3.5 px-5 font-semibold">Thiết bị</th>
                <th className="py-3.5 px-5 font-semibold">Ngày mượn</th>
                <th className="py-3.5 px-5 font-semibold">Ngày trả</th>
                <th className="py-3.5 px-5 font-semibold">Trạng thái</th>
                <th className="py-3.5 px-5 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Không có phiếu mượn nào phù hợp.
                  </td>
                </tr>
              ) : (
                displayedRequests.map((item) => {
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
                      <td className="py-3.5 px-5 font-medium text-slate-800">
                        {item.borrowerName}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        {item.device ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                              {item.device.code}
                            </span>
                            <span>{item.device.name}</span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {item.borrowDate}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {item.returnDate || "—"}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${meta.badge}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${meta.dot}`}
                          />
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

      {/* MODAL POPUP TẠO / SỬA PHIẾU MƯỢN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-base">
                {editingId ? "Cập nhật phiếu mượn" : "Tạo phiếu mượn mới"}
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
                  Tên người mượn *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Thiết bị mượn *
                </label>
                <select
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Ngày mượn *
                  </label>
                  <input
                    type="date"
                    value={borrowDate}
                    onChange={(e) => setBorrowDate(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Ngày trả
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Trạng thái phiếu
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PENDING">Chờ duyệt</option>
                  <option value="APPROVED">Đã duyệt</option>
                  <option value="RETURNED">Đã trả</option>
                  <option value="REJECTED">Từ chối</option>
                </select>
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
                  {editingId ? "Lưu cập nhật" : "Tạo phiếu"}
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
