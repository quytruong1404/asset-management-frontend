"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Monitor, ClipboardList, Layers } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Quản lý Thiết bị", icon: Monitor },
  { href: "/requests", label: "Quản lý Mượn / Trả", icon: ClipboardList },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar bên trái (Desktop) */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-slate-900 text-slate-100 shrink-0">
        {/* Logo */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-wide text-white">
              Quản lý Thiết bị
            </div>
            <div className="text-[11px] text-slate-400">Hệ thống nội bộ</div>
          </div>
        </div>

        {/* Menu điều hướng */}
        <nav className="flex-1 p-4 space-y-1.5">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Chức năng chính
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Thông tin nhóm ở cuối Sidebar */}
        <div className="p-4 border-t border-slate-800">
          <div className="rounded-lg bg-slate-800/70 p-3 text-xs">
            <div className="font-semibold text-slate-200 mb-1">
              Chuyên đề 2 • Nhóm 5
            </div>
            <div className="text-slate-400 leading-relaxed">
              Trương Đàm Công Quý
              <br />
              Tạ Thanh Tấn
            </div>
          </div>
        </div>
      </aside>

      {/* Vùng nội dung bên phải */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="md:hidden w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800 text-sm md:text-base">
                {pathname === "/requests"
                  ? "Quản lý Phiếu Mượn / Trả"
                  : "Quản lý Danh mục Thiết bị"}
              </h2>
              <p className="hidden sm:block text-xs text-slate-500">
                Theo dõi, cập nhật và quản lý tài sản thiết bị nội bộ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Hệ thống sẵn sàng</span>
          </div>
        </header>

        {/* Menu gọn trên Mobile */}
        <div className="md:hidden flex gap-2 px-4 py-2.5 bg-white border-b border-slate-200">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Nội dung chính của từng trang */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
