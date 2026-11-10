# 💻 ASSET MANAGEMENT SYSTEM - FRONTEND

> **Hệ Thống Quản Lý Thiết Bị Nội Bộ (Giao Diện Web)**  
> **Sinh viên:** Trương Đàm Công Quý  
> **Công nghệ:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React  
> **Repository Backend liên kết:** [asset-management-backend](https://github.com/quytruong1404/asset-management-backend)

---

## 🌟 TÍNH NĂNG CHÍNH

1. **Bảng điều khiển (Dashboard):**
   - 5 thẻ chỉ số tài sản: Tổng thiết bị, Sẵn sàng, Đang mượn, Bảo trì/Hỏng, Chờ duyệt.
   - Biểu đồ xu hướng mượn thiết bị theo tháng.
   - Thanh phân bổ cơ cấu trạng thái tài sản theo thời gian thực.
2. **Quản lý danh mục & Thiết bị (/devices):**
   - Danh sách trang thiết bị với hình ảnh, thông số kỹ thuật, vị trí kho.
   - Bộ lọc đa năng theo trạng thái (*Available, Borrowed, Maintenance, Broken*) và loại danh mục.
   - Tìm kiếm nhanh theo tên, mã máy (*DEV-LP-001*), thương hiệu (*Apple, Dell, Sony*).
   - Form thêm thiết bị mới vào kho lưu trữ.
3. **Phân hệ Nhân viên mượn thiết bị (/borrow):**
   - Xem kho thiết bị khả dụng.
   - Đăng ký ngày bắt đầu mượn, ngày hẹn hoàn trả và lý do công tác.
   - Theo dõi trạng thái duyệt phiếu của cá nhân (*PENDING, APPROVED, RETURNED, REJECTED*).
4. **Phân hệ Quản trị viên (/admin/requests):**
   - Xét duyệt hoặc từ chối phiếu mượn kèm ghi chú của Admin.
   - Tiếp nhận hoàn trả, kiểm tra hiện trạng thiết bị và phân loại đưa lại vào kho.
5. **Báo cáo & Thống kê (/admin/statistics):**
   - Tỷ lệ sẵn sàng kho, hiệu suất sử dụng thiết bị, tỷ lệ hoàn trả đúng hẹn (96.8%).
   - Top thiết bị có tần suất mượn nhiều nhất.
6. **Smart Offline Fallback:**
   - Tự động chuyển sang Mock Data thông minh khi chưa bật Backend, giúp demo không bao giờ bị lỗi kết nối!

---

## 🚀 HƯỚNG DẪN CÀI ĐẶT & CHẠY TẠI LOCAL

\\\ash
# 1. Cài đặt các thư viện phụ thuộc
npm install

# 2. Khởi động môi trường phát triển (Development)
npm run dev
\\\
Mở trình duyệt truy cập: \http://localhost:3000\

---

## 🌐 BIẾN MÔI TRƯỜNG (.env.local)

\\\env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
\\\
Khi deploy lên Vercel, cấu hình biến \NEXT_PUBLIC_API_URL\ trỏ về link backend trên Render.
