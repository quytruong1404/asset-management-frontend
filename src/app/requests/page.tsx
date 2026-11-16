'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { api } from '@/services/api';
import { BorrowRequest, Device } from '@/services/mockData';
import { Plus, Check, X, RotateCcw, Trash2, Calendar, ClipboardList, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function RequestsPage() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [availableDevices, setAvailableDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number>(0);
  const [userName, setUserName] = useState('Trương Đàm Công Quý');
  const [department, setDepartment] = useState('Phòng Phát Triển Phần Mềm');
  const [borrowDate, setBorrowDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [expectedReturnDate, setExpectedReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [reason, setReason] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [reqs, devs] = await Promise.all([api.getRequests(), api.getDevices()]);
    setRequests(reqs);
    setAvailableDevices(devs.filter(d => d.status === 'AVAILABLE'));
    if (devs.filter(d => d.status === 'AVAILABLE').length > 0) {
      setSelectedDeviceId(devs.filter(d => d.status === 'AVAILABLE')[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeviceId) {
      alert('Vui lòng chọn thiết bị để mượn!');
      return;
    }
    if (!reason.trim()) {
      alert('Vui lòng nhập lý do mượn thiết bị!');
      return;
    }

    await api.createBorrowRequest({
      userId: 2,
      userName,
      department,
      borrowDate,
      expectedReturnDate,
      reason,
      deviceIds: [Number(selectedDeviceId)],
    });

    setModalOpen(false);
    setReason('');
    await loadData();
  };

  const handleApprove = async (id: number) => {
    await api.approveRequest(id, true);
    await loadData();
  };

  const handleReject = async (id: number) => {
    if (confirm('Bạn có chắc muốn từ chối phiếu mượn này?')) {
      await api.approveRequest(id, false);
      await loadData();
    }
  };

  const handleReturn = async (id: number) => {
    if (confirm('Xác nhận nhân viên đã hoàn trả thiết bị đầy đủ vào kho?')) {
      await api.confirmReturn(id);
      await loadData();
    }
  };

  const handleDelete = async (id: number, code: string) => {
    if (confirm(`Bạn có chắc muốn xóa phiếu mượn "${code}"?`)) {
      await api.deleteRequest(id);
      await loadData();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <Header
        title="Module 2: Quản Lý Phiếu Mượn & Duyệt Trả (CRUD)"
        subtitle="Chức năng do Thành viên 2 phụ trách"
      />

      <main className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* KPI Counts Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Tổng Số Phiếu</p>
              <p className="text-xl font-bold text-slate-800">{requests.length}</p>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Chờ Phê Duyệt</p>
              <p className="text-xl font-bold text-purple-600">
                {requests.filter(r => r.status === 'PENDING').length}
              </p>
            </div>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Đang Cho Mượn</p>
              <p className="text-xl font-bold text-amber-600">
                {requests.filter(r => r.status === 'APPROVED').length}
              </p>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Đã Hoàn Trả Xong</p>
              <p className="text-xl font-bold text-emerald-600">
                {requests.filter(r => r.status === 'RETURNED').length}
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Action Header */}
        <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Danh Sách Phiếu Yêu Cầu Mượn Thiết Bị</h3>
            <p className="text-xs text-slate-500">Quản lý toàn bộ vòng đời: Tạo phiếu $\rightarrow$ Duyệt $\rightarrow$ Hoàn trả $\rightarrow$ Hủy</p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Phiếu Mượn Mới</span>
          </button>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Mã Phiếu</th>
                  <th className="px-5 py-3.5">Người Mượn</th>
                  <th className="px-5 py-3.5">Phòng Ban</th>
                  <th className="px-5 py-3.5">Thiết Bị Mượn</th>
                  <th className="px-5 py-3.5">Thời Gian Mượn</th>
                  <th className="px-5 py-3.5">Lý Do</th>
                  <th className="px-5 py-3.5">Trạng Thái</th>
                  <th className="px-5 py-3.5 text-center">Thao Tác Xử Lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3 font-mono font-bold text-slate-900">{req.code}</td>
                    <td className="px-5 py-3 font-semibold text-slate-800">{req.userName}</td>
                    <td className="px-5 py-3 text-slate-500">{req.department}</td>
                    <td className="px-5 py-3">
                      {req.items.map(it => (
                        <span key={it.id} className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded text-[11px] font-medium border border-emerald-200">
                          {it.deviceName}
                        </span>
                      ))}
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      <span className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {req.borrowDate} → {req.expectedReturnDate}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 max-w-xs truncate">{req.reason}</td>
                    <td className="px-5 py-3">
                      {req.status === 'PENDING' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[11px]">
                          Chờ Duyệt
                        </span>
                      )}
                      {req.status === 'APPROVED' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[11px]">
                          Đang Mượn
                        </span>
                      )}
                      {req.status === 'RETURNED' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                          Đã Hoàn Trả
                        </span>
                      )}
                      {req.status === 'REJECTED' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[11px]">
                          Bị Từ Chối
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {req.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleApprove(req.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center space-x-1 transition shadow-sm"
                              title="Duyệt phiếu mượn"
                            >
                              <Check className="w-3 h-3" />
                              <span>Duyệt</span>
                            </button>
                            <button
                              onClick={() => handleReject(req.id)}
                              className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded text-[11px] font-semibold flex items-center space-x-1 transition border border-rose-200"
                              title="Từ chối"
                            >
                              <X className="w-3 h-3" />
                              <span>Từ chối</span>
                            </button>
                          </>
                        )}

                        {req.status === 'APPROVED' && (
                          <button
                            onClick={() => handleReturn(req.id)}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[11px] font-semibold flex items-center space-x-1 transition shadow-sm"
                            title="Xác nhận nhân viên đã trả thiết bị vào kho"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Đã trả</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(req.id, req.code)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 transition"
                          title="Xóa phiếu mượn"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Create Request Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-800">Tạo Phiếu Yêu Cầu Mượn Thiết Bị</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chọn Thiết Bị Cần Mượn (*)</label>
                <select
                  required
                  value={selectedDeviceId}
                  onChange={(e) => setSelectedDeviceId(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {availableDevices.map((dev) => (
                    <option key={dev.id} value={dev.id}>
                      [{dev.code}] {dev.name} ({dev.brand})
                    </option>
                  ))}
                </select>
                {availableDevices.length === 0 && (
                  <p className="text-[11px] text-rose-500 mt-1">Hiện tại không còn thiết bị nào ở trạng thái Sẵn sàng!</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Họ và Tên Người Mượn</label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phòng Ban</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày Bắt Đầu Mượn (*)</label>
                  <input
                    type="date"
                    required
                    value={borrowDate}
                    onChange={(e) => setBorrowDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày Hẹn Trả (*)</label>
                  <input
                    type="date"
                    required
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mục Đích / Lý Do Mượn (*)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="VD: Cần mượn máy laptop để đi công tác onsite tại văn phòng đối tác..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={availableDevices.length === 0}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-md shadow-emerald-600/20 disabled:bg-slate-200"
                >
                  Tạo Phiếu Mượn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
