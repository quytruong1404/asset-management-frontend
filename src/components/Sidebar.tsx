'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Laptop, ClipboardList, ShieldCheck, Users } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      label: '1. Quản Lý Thiết Bị',
      sublabel: 'Thành viên 1 phụ trách (CRUD)',
      href: '/',
      icon: Laptop,
    },
    {
      label: '2. Quản Lý Mượn Trả',
      sublabel: 'Thành viên 2 phụ trách (Duyệt/Trả)',
      href: '/requests',
      icon: ClipboardList,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800 shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base tracking-tight leading-tight">DeviceHub</h1>
          <p className="text-[11px] text-emerald-400 font-medium tracking-wide uppercase">Quản Lý Thiết Bị</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
          Chức năng nhóm (2 người)
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col space-y-0.5 px-3.5 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="font-semibold text-sm">{item.label}</span>
              </div>
              <span className={`text-[10px] pl-6.5 ${isActive ? 'text-emerald-100' : 'text-slate-500'}`}>
                {item.sublabel}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Group Info Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center space-x-2.5 text-xs text-slate-400 mb-1">
          <Users className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-slate-300">Nhóm thực hiện (2 SV):</span>
        </div>
        <p className="text-[11px] text-slate-300 pl-6">• Trương Đàm Công Quý (Thiết bị)</p>
        <p className="text-[11px] text-slate-400 pl-6">• Thành viên 2 (Mượn trả)</p>
      </div>
    </aside>
  );
}
