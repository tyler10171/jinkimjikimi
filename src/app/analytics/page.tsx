"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { AnalyticsSummary } from "@/lib/types";

const COLORS = ["#2563eb", "#16a34a", "#9333ea", "#f59e0b", "#ef4444"];

function formatKRW(value: number): string {
  if (value >= 10000) return `${Math.round(value / 10000)}만`;
  return value.toLocaleString();
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, []);

  if (!data) {
    return <div className="text-slate-500">데이터 로딩 중...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <BarChart3 size={24} className="text-green-600" />
        구매 데이터 분석
      </h2>

      {/* 월별 구매 추이 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 mb-6">
        <h3 className="font-semibold mb-4">월별 구매액 추이</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => formatKRW(v)}
            />
            <Tooltip
              formatter={(value) => [
                `${Number(value).toLocaleString()}원`,
                "구매액",
              ]}
            />
            <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* 카테고리별 비중 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold mb-4">카테고리별 구매 비중</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data.categoryBreakdown}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={(entry) => {
                  const e = entry as unknown as { category: string; percentage: number };
                  return `${e.category} ${e.percentage}%`;
                }}
              >
                {data.categoryBreakdown.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString()}원`,
                  "금액",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 공급업체 성과 */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold mb-4">공급업체 성과</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="text-left py-2">업체명</th>
                  <th className="text-center py-2">주문수</th>
                  <th className="text-center py-2">평균납기</th>
                  <th className="text-center py-2">정시율</th>
                </tr>
              </thead>
              <tbody>
                {data.topSuppliers.slice(0, 8).map((s, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="py-2 font-medium">{s.name}</td>
                    <td className="text-center">{s.totalOrders}건</td>
                    <td className="text-center">{s.avgDeliveryDays}일</td>
                    <td className="text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          s.onTimeRate >= 80
                            ? "bg-green-100 text-green-700"
                            : s.onTimeRate >= 60
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {s.onTimeRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* AI 개선 제안 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold mb-4">프로세스 개선 제안</h3>
        <div className="space-y-3">
          {data.suggestions.map((s, i) => (
            <p key={i} className="text-sm leading-relaxed bg-slate-50 rounded-lg p-3">
              {s}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
