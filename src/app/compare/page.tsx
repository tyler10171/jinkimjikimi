"use client";

import { useState } from "react";
import { Search, GitCompareArrows, TrendingUp, Download } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { NaverProduct, TrendData } from "@/lib/types";

function formatPrice(price: number): string {
  return price.toLocaleString() + "원";
}

export default function ComparePage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainProduct, setMainProduct] = useState<NaverProduct | null>(null);
  const [alternatives, setAlternatives] = useState<NaverProduct[]>([]);
  const [allProducts, setAllProducts] = useState<NaverProduct[]>([]);
  const [trend, setTrend] = useState<TrendData | null>(null);

  async function handleSearch() {
    if (!query.trim() || loading) return;
    setLoading(true);
    setMainProduct(null);
    setAlternatives([]);
    setTrend(null);

    try {
      // 네이버 쇼핑 검색 + 데이터랩 동시 요청
      const [searchRes, trendRes] = await Promise.all([
        fetch(`/api/naver-search?q=${encodeURIComponent(query)}`),
        fetch(`/api/datalab?keyword=${encodeURIComponent(query)}`),
      ]);

      const searchData = await searchRes.json();
      const trendData = await trendRes.json();

      if (searchData.mainProduct) {
        setMainProduct(searchData.mainProduct);
        setAlternatives(searchData.alternatives || []);
        setAllProducts(searchData.products || []);
      }

      if (trendData.trend) {
        setTrend(trendData.trend);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadReport() {
    if (!mainProduct) return;
    // 간단한 텍스트 리포트 다운로드
    const lines = [
      "====================================",
      "  유사상품 비교 견적서",
      "====================================",
      `검색어: ${query}`,
      `생성일: ${new Date().toLocaleDateString("ko-KR")}`,
      "",
      "■ 추천 상품 (최저가 기준)",
      `  상품명: ${mainProduct.title}`,
      `  가격: ${formatPrice(mainProduct.lprice)}`,
      `  판매처: ${mainProduct.mallName}`,
      `  브랜드: ${mainProduct.brand || "-"}`,
      "",
    ];

    alternatives.forEach((alt, i) => {
      lines.push(`■ 대안 ${i + 1}`);
      lines.push(`  상품명: ${alt.title}`);
      lines.push(`  가격: ${formatPrice(alt.lprice)}`);
      lines.push(`  판매처: ${alt.mallName}`);
      lines.push(`  브랜드: ${alt.brand || "-"}`);
      const diff = alt.lprice - mainProduct.lprice;
      lines.push(
        `  가격차: ${diff > 0 ? "+" : ""}${formatPrice(diff)}`
      );
      lines.push("");
    });

    if (trend) {
      lines.push("■ 검색 트렌드 (최근 90일)");
      const recent = trend.data.slice(-4);
      recent.forEach((d) => {
        lines.push(`  ${d.period}: ${d.ratio}`);
      });
    }

    lines.push("");
    lines.push("====================================");
    lines.push("  진킴지킴이 자동 생성 보고서");
    lines.push("====================================");

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `비교견적_${query}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <GitCompareArrows size={24} className="text-purple-600" />
        유사상품 비교 견적
      </h2>

      {/* 검색 */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="구매할 품목을 입력하세요 (예: A4 복사용지, 노트북, 토너)"
          className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <Search size={18} />
          {loading ? "검색 중..." : "검색"}
        </button>
      </div>

      {/* 결과 */}
      {mainProduct && (
        <div>
          {/* 비교 테이블 */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">비교 결과</h3>
              <button
                onClick={handleDownloadReport}
                className="text-sm bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
              >
                <Download size={14} />
                보고서 다운로드
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="text-left py-3 px-2">구분</th>
                    <th className="text-left py-3 px-2">추천 상품</th>
                    {alternatives.map((_, i) => (
                      <th key={i} className="text-left py-3 px-2">
                        대안 {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-50">
                    <td className="py-3 px-2 text-slate-500">상품명</td>
                    <td className="py-3 px-2 font-medium">{mainProduct.title}</td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">{alt.title}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-50">
                    <td className="py-3 px-2 text-slate-500">가격</td>
                    <td className="py-3 px-2 font-bold text-blue-600">
                      {formatPrice(mainProduct.lprice)}
                    </td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">
                        {formatPrice(alt.lprice)}
                        <span
                          className={`ml-2 text-xs ${
                            alt.lprice > mainProduct.lprice
                              ? "text-red-500"
                              : "text-green-500"
                          }`}
                        >
                          ({alt.lprice > mainProduct.lprice ? "+" : ""}
                          {formatPrice(alt.lprice - mainProduct.lprice)})
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-50">
                    <td className="py-3 px-2 text-slate-500">판매처</td>
                    <td className="py-3 px-2">{mainProduct.mallName}</td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">{alt.mallName}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-50">
                    <td className="py-3 px-2 text-slate-500">브랜드</td>
                    <td className="py-3 px-2">{mainProduct.brand || "-"}</td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">{alt.brand || "-"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-2 text-slate-500">카테고리</td>
                    <td className="py-3 px-2 text-xs text-slate-400">
                      {[mainProduct.category1, mainProduct.category2, mainProduct.category3]
                        .filter(Boolean)
                        .join(" > ")}
                    </td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2 text-xs text-slate-400">
                        {[alt.category1, alt.category2, alt.category3]
                          .filter(Boolean)
                          .join(" > ")}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 트렌드 차트 */}
          {trend && trend.data.length > 0 && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 mb-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-green-600" />
                검색 트렌드 (최근 90일)
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trend.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="ratio"
                    stroke="#9333ea"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-400 mt-2">
                * 네이버 데이터랩 쇼핑인사이트 기준 (100 = 최고 검색량)
              </p>
            </div>
          )}

          {/* 전체 검색 결과 */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-semibold mb-4">
              전체 검색 결과 ({allProducts.length}건)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allProducts.slice(0, 10).map((p, i) => (
                <a
                  key={i}
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 p-3 rounded-lg border border-slate-100 hover:border-purple-200 hover:bg-purple-50 transition-colors"
                >
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.title}</p>
                    <p className="text-sm font-bold text-purple-600 mt-1">
                      {formatPrice(p.lprice)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {p.mallName} {p.brand ? `· ${p.brand}` : ""}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {!mainProduct && !loading && (
        <div className="text-center py-20 text-slate-400">
          <GitCompareArrows size={48} className="mx-auto mb-4 opacity-30" />
          <p>품목을 검색하면 가격 비교와 대안 추천 결과가 표시됩니다</p>
        </div>
      )}
    </div>
  );
}
