import { Category, Device, BorrowRequest, INITIAL_CATEGORIES, INITIAL_DEVICES, INITIAL_REQUESTS } from './mockData';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

let isBackendLive = false;

class StorageManager {
  private static isClient = typeof window !== 'undefined';

  static getDevices(): Device[] {
    if (!this.isClient) return INITIAL_DEVICES;
    const stored = localStorage.getItem('thietbi_devices');
    if (!stored) {
      localStorage.setItem('thietbi_devices', JSON.stringify(INITIAL_DEVICES));
      return INITIAL_DEVICES;
    }
    return JSON.parse(stored);
  }

  static saveDevices(devices: Device[]) {
    if (this.isClient) {
      localStorage.setItem('thietbi_devices', JSON.stringify(devices));
    }
  }

  static getRequests(): BorrowRequest[] {
    if (!this.isClient) return INITIAL_REQUESTS;
    const stored = localStorage.getItem('thietbi_requests');
    if (!stored) {
      localStorage.setItem('thietbi_requests', JSON.stringify(INITIAL_REQUESTS));
      return INITIAL_REQUESTS;
    }
    return JSON.parse(stored);
  }

  static saveRequests(requests: BorrowRequest[]) {
    if (this.isClient) {
      localStorage.setItem('thietbi_requests', JSON.stringify(requests));
    }
  }
}

export const api = {
  // Check health
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${BASE_URL}/categories`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      isBackendLive = res.ok;
      return res.ok;
    } catch {
      isBackendLive = false;
      return false;
    }
  },

  isLive(): boolean {
    return isBackendLive;
  },

  getBaseUrl(): string {
    return BASE_URL;
  },

  // ==========================================
  // MODULE 1: QUẢN LÝ THIẾT BỊ (CRUD)
  // Phụ trách: Trương Đàm Công Quý
  // ==========================================
  async getDevices(): Promise<Device[]> {
    try {
      const res = await fetch(`${BASE_URL}/devices`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          isBackendLive = true;
          return data;
        }
      }
    } catch {
      isBackendLive = false;
    }
    return StorageManager.getDevices();
  },

  async addDevice(device: Omit<Device, 'id'>): Promise<Device> {
    try {
      const res = await fetch(`${BASE_URL}/devices?categoryId=${device.categoryId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(device),
      });
      if (res.ok) {
        isBackendLive = true;
        return await res.json();
      }
    } catch {
      isBackendLive = false;
    }

    const devices = StorageManager.getDevices();
    const newDevice: Device = {
      ...device,
      id: Date.now(),
    };
    devices.unshift(newDevice);
    StorageManager.saveDevices(devices);
    return newDevice;
  },

  async updateDevice(id: number, device: Partial<Device>): Promise<void> {
    try {
      await fetch(`${BASE_URL}/devices/${id}?categoryId=${device.categoryId || 1}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(device),
      });
      isBackendLive = true;
    } catch {
      isBackendLive = false;
    }

    const devices = StorageManager.getDevices();
    const index = devices.findIndex(d => d.id === id);
    if (index !== -1) {
      devices[index] = { ...devices[index], ...device };
      StorageManager.saveDevices(devices);
    }
  },

  async deleteDevice(id: number): Promise<void> {
    try {
      await fetch(`${BASE_URL}/devices/${id}`, { method: 'DELETE' });
      isBackendLive = true;
    } catch {
      isBackendLive = false;
    }

    const devices = StorageManager.getDevices().filter(d => d.id !== id);
    StorageManager.saveDevices(devices);
  },

  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${BASE_URL}/categories`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        isBackendLive = true;
        return await res.json();
      }
    } catch {
      isBackendLive = false;
    }
    return INITIAL_CATEGORIES;
  },

  // ==========================================
  // MODULE 2: QUẢN LÝ MƯỢN TRẢ (CRUD & STATUS)
  // Phụ trách: Thành viên 2
  // ==========================================
  async getRequests(): Promise<BorrowRequest[]> {
    try {
      const res = await fetch(`${BASE_URL}/borrow-requests`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          isBackendLive = true;
          return data;
        }
      }
    } catch {
      isBackendLive = false;
    }
    return StorageManager.getRequests();
  },

  async createBorrowRequest(dto: {
    userId: number;
    userName: string;
    department: string;
    borrowDate: string;
    expectedReturnDate: string;
    reason: string;
    deviceIds: number[];
  }): Promise<BorrowRequest> {
    try {
      const res = await fetch(`${BASE_URL}/borrow-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });
      if (res.ok) {
        isBackendLive = true;
        return await res.json();
      }
    } catch {
      isBackendLive = false;
    }

    const devices = StorageManager.getDevices();
    const requests = StorageManager.getRequests();
    const selectedDevices = devices.filter(d => dto.deviceIds.includes(d.id));

    const newRequest: BorrowRequest = {
      id: Date.now(),
      code: `REQ-2024-${Math.floor(100 + Math.random() * 900)}`,
      userId: dto.userId,
      userName: dto.userName,
      department: dto.department,
      borrowDate: dto.borrowDate,
      expectedReturnDate: dto.expectedReturnDate,
      reason: dto.reason,
      status: 'PENDING',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      items: selectedDevices.map((d, index) => ({
        id: Date.now() + index,
        deviceId: d.id,
        deviceName: d.name,
        deviceCode: d.code,
        conditionBefore: 'Hoạt động tốt khi bàn giao',
      })),
    };

    requests.unshift(newRequest);
    StorageManager.saveRequests(requests);
    return newRequest;
  },

  async approveRequest(requestId: number, approved: boolean): Promise<void> {
    try {
      await fetch(`${BASE_URL}/borrow-requests/${requestId}/approval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminId: 1,
          approved,
          adminNote: approved ? 'Đã duyệt cấp thiết bị' : 'Từ chối cấp thiết bị',
        }),
      });
      isBackendLive = true;
    } catch {
      isBackendLive = false;
    }

    const requests = StorageManager.getRequests();
    const req = requests.find(r => r.id === requestId);
    if (req) {
      req.status = approved ? 'APPROVED' : 'REJECTED';
      req.adminNote = approved ? 'Đã duyệt' : 'Từ chối';
      StorageManager.saveRequests(requests);

      if (approved) {
        const devices = StorageManager.getDevices();
        req.items.forEach(item => {
          const dev = devices.find(d => d.id === item.deviceId);
          if (dev) dev.status = 'BORROWED';
        });
        StorageManager.saveDevices(devices);
      }
    }
  },

  async confirmReturn(requestId: number): Promise<void> {
    try {
      await fetch(`${BASE_URL}/borrow-requests/${requestId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminId: 1,
          actualReturnDate: new Date().toISOString().split('T')[0],
          adminNote: 'Đã nhận lại đủ thiết bị, tình trạng bình thường',
        }),
      });
      isBackendLive = true;
    } catch {
      isBackendLive = false;
    }

    const requests = StorageManager.getRequests();
    const req = requests.find(r => r.id === requestId);
    if (req) {
      req.status = 'RETURNED';
      req.actualReturnDate = new Date().toISOString().split('T')[0];
      req.adminNote = 'Đã hoàn trả vào kho';
      StorageManager.saveRequests(requests);

      const devices = StorageManager.getDevices();
      req.items.forEach(item => {
        const dev = devices.find(d => d.id === item.deviceId);
        if (dev) dev.status = 'AVAILABLE';
      });
      StorageManager.saveDevices(devices);
    }
  },

  async deleteRequest(requestId: number): Promise<void> {
    try {
      await fetch(`${BASE_URL}/borrow-requests/${requestId}`, { method: 'DELETE' });
      isBackendLive = true;
    } catch {
      isBackendLive = false;
    }

    const requests = StorageManager.getRequests().filter(r => r.id !== requestId);
    StorageManager.saveRequests(requests);
  },
};
