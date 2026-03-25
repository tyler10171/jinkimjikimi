"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  GitCompareArrows,
} from "lucide-react";

const navItems = [
  { href: "/", label: "대시보드", icon: LayoutDashboard },
  { href: "/regulations", label: "구매 규정", icon: BookOpen },
  { href: "/analytics", label: "데이터 분석", icon: BarChart3 },
  { href: "/compare", label: "비교 견적", icon: GitCompareArrows },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-[#1e293b] text-[#cbd5e1] flex flex-col z-50">
      <div className="p-5 border-b border-slate-700">
        <h1 className="text-xl font-bold text-white">진킴지킴이</h1>
        <p className="text-xs mt-1 text-slate-400">구매 업무 어시스턴트</p>
      </div>

      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-3 text-sm transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "hover:bg-slate-700 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
        v1.0.0
      </div>
    </aside>
  );
}
