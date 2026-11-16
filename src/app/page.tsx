'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { api } from '@/services/api';
import { Device, Category, DeviceStatus } from '@/services/mockData';
import { Search, Plus, Edit, Trash2, X, Laptop, CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<DeviceStatus | 'ALL'>('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    categoryId: 1,
    serialNumber: '',
    brand: '',
    specifications: '',
    status: 'AVAILABLE' as DeviceStatus,
    location: 'Kho thiết bị Tầng 2',
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
    purchaseDate: '2024-05-01',
  });

  const loadData = async () => {
    setLoading(true);
    const [devs, cats] = await Promise.all([api.getDevices(), api.getCategories()]);
    setDevices(devs);
    setCategories(cats);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingDevice(null);
    setFormData({
      code: `DEV-TB-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      categoryId: 1,
      serialNumber: `SN-${Math.floor(1000 + Math.random() * 9000)}`,
      brand: '',
      specifications: '',
      status: 'AVAILABLE',
      location: 'Kho thiết bị Tầng 2',
      imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
      purchaseDate: '2024-05-01',
    });
    setModalOpen(true);
  };

  const openEditModal = (dev: Device) => {
    setEditingDevice(dev);
    setFormData({
      code: dev.code,
      name: dev.name,
      categoryId: dev.categoryId,
      serialNumber: dev.serialNumber,
      brand: dev.brand,
      specifications: dev.specifications,
      status: dev.status,
      location: dev.location,
      imageUrl: dev.imageUrl,
      purchaseDate: dev.purchaseDate,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      alert('Vui lòng nhập mã và tên thiết bị!');
      return;
    }

    if (editingDevice) {
      await api.updateDevice(editingDevice.id, formData);
    } else {
      const cat = categories.find(c => c.id === Number(formData.categoryId));
      await api.addDevice({
        ...formData,
        categoryId: Number(formData.categoryId),
        categoryName: cat?.name || 'Khác',
      });
    }

    setModalOpen(false);
    await loadData();
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Bạn có chắc muốn xóa thiết bị: "${name}" không?`)) {
      await api.deleteDevice(id);
      await loadData();
    }
  };

  const filteredDevices = devices.filter(dev => {
    const matchSearch =
      dev.name.toLowerCase().includes(search.toLowerCase()) ||
      dev.code.toLowerCase().includes(search.toLowerCase()) ||
      dev.brand.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'ALL' || dev.categoryId === selectedCategory;
    const matchStatus = selectedStatus === 'ALL' || dev.status === selectedStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <Header
        title="Module 1: Quản Lý Danh Mục & Thiết Bị (CRUD)"
        subtitle="Chức năng do Thành viên 1 (Trương Đàm Công Quý) phụ trách"
      />

      <main className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* KPI Counts Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Tổng Thiết Bị</p>
              <p className="text-xl font-bold text-slate-800">{devices.length}</p>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <Laptop className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Sẵn Sàng Mượn</p>
              <p className="text-xl font-bold text-emerald-600">
                {devices.filter(d => d.status === 'AVAILABLE').length}
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Đang Cho Mượn</p>
              <p className="text-xl font-bold text-amber-600">
                {devices.filter(d => d.status === 'BORROWED').length}
              </p>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Bảo Trì / Hỏng</p>
              <p className="text-xl font-bold text-rose-600">
                {devices.filter(d => d.status === 'MAINTENANCE' || d.status === 'BROKEN').length}
              </p>
            </div>
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Filter and Add Button */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã máy, tên thiết bị, thương hiệu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
              className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as DeviceStatus | 'ALL')}
              className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="AVAILABLE">Sẵn sàng</option>
              <option value="BORROWED">Đang mượn</option>
              <option value="MAINTENANCE">Bảo trì</option>
              <option value="BROKEN">Hỏng hóc</option>
            </select>

            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Thiết Bị</span>
            </button>
          </div>
        </div>

        {/* Devices Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Mã Máy</th>
                  <th className="px-5 py-3.5">Tên Thiết Bị</th>
                  <th className="px-5 py-3.5">Danh Mục</th>
                  <th className="px-5 py-3.5">Thương Hiệu</th>
                  <th className="px-5 py-3.5">Vị Trí Lưu Kho</th>
                  <th className="px-5 py-3.5">Trạng Thái</th>
                  <th className="px-5 py-3.5 text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDevices.map((dev) => (
                  <tr key={dev.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3 font-mono font-bold text-slate-900">{dev.code}</td>
                    <td className="px-5 py-3">
                      <div>
                        <span className="font-bold text-slate-800">{dev.name}</span>
                        <p className="text-[11px] text-slate-400 truncate max-w-xs">{dev.specifications}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 font-medium">
                      {dev.categoryName || categories.find(c => c.id === dev.categoryId)?.name || 'Khác'}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{dev.brand}</td>
                    <td className="px-5 py-3 text-slate-500">{dev.location}</td>
                    <td className="px-5 py-3">
                      {dev.status === 'AVAILABLE' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                          Sẵn Sàng
                        </span>
                      )}
                      {dev.status === 'BORROWED' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-[11px]">
                          Đang Mượn
                        </span>
                      )}
                      {dev.status === 'MAINTENANCE' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-[11px]">
                          Bảo Trì
                        </span>
                      )}
                      {dev.status === 'BROKEN' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-[11px]">
                          Hỏng Hóc
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => openEditModal(dev)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Sửa thông tin"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(dev.id, dev.name)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Xóa thiết bị"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-800">
                {editingDevice ? 'Chỉnh Sửa Thông Tin Thiết Bị' : 'Thêm Mới Thiết Bị Vào Kho'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mã Thiết Bị (*)</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Danh Mục (*)</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên Thiết Bị (*)</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Laptop Dell XPS 15 9530"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Thương Hiệu</label>
                  <input
                    type="text"
                    placeholder="VD: Dell, Apple, Lenovo"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số Serial</label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Thông Số Kỹ Thuật</label>
                <textarea
                  rows={2}
                  placeholder="VD: Core i7, 32GB RAM, 1TB SSD..."
                  value={formData.specifications}
                  onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vị Trí Lưu Kho</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trạng Thái</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as DeviceStatus })}
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="AVAILABLE">Sẵn sàng (Available)</option>
                    <option value="BORROWED">Đang mượn (Borrowed)</option>
                    <option value="MAINTENANCE">Bảo trì (Maintenance)</option>
                    <option value="BROKEN">Hỏng hóc (Broken)</option>
                  </select>
                </div>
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-md shadow-emerald-600/20"
                >
                  {editingDevice ? 'Lưu Cập Nhật' : 'Thêm Thiết Bị'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
