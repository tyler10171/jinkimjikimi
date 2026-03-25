"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  BarChart3,
  TrendingUp,
  Download,
  ExternalLink,
} from "lucide-react";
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

export default function Home() {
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
      `  구매링크: ${mainProduct.link}`,
      "",
    ];

    alternatives.forEach((alt, i) => {
      lines.push(`■ 대안 ${i + 1}`);
      lines.push(`  상품명: ${alt.title}`);
      lines.push(`  가격: ${formatPrice(alt.lprice)}`);
      lines.push(`  판매처: ${alt.mallName}`);
      lines.push(`  브랜드: ${alt.brand || "-"}`);
      const diff = alt.lprice - mainProduct.lprice;
      lines.push(`  가격차: ${diff > 0 ? "+" : ""}${formatPrice(diff)}`);
      lines.push(`  구매링크: ${alt.link}`);
      lines.push("");
    });

    if (trend) {
      lines.push("■ 검색 트렌드 (최근 90일)");
      trend.data.slice(-4).forEach((d) => {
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
      {/* 메인 검색 영역 */}
      <div className={`transition-all ${mainProduct ? "mb-6" : "flex flex-col items-center justify-center min-h-[60vh]"}`}>
        {!mainProduct && !loading && (
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">구매할 품목을 검색하세요</h2>
            <p className="text-slate-500">품목명을 입력하면 가격 비교, 대안 추천, 트렌드 분석을 한번에 제공합니다</p>
          </div>
        )}

        <div className={`flex gap-2 ${mainProduct ? "" : "w-full max-w-2xl"}`}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="구매할 품목을 입력하세요 (예: A4 복사용지, 노트북, 토너)"
            className="flex-1 border border-slate-200 rounded-xl px-5 py-4 text-base focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm"
            autoFocus
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
          >
            <Search size={20} />
            {loading ? "검색 중..." : "검색"}
          </button>
        </div>

        {!mainProduct && !loading && (
          <div className="flex gap-4 mt-8">
            <Link
              href="/regulations"
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors"
            >
              <BookOpen size={16} />
              구매 규정 검색
            </Link>
            <Link
              href="/analytics"
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-green-600 transition-colors"
            >
              <BarChart3 size={16} />
              데이터 분석
            </Link>
          </div>
        )}
      </div>

      {/* 검색 결과 */}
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
                    <td className="py-3 px-2 font-medium">
                      <a href={mainProduct.link} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">
                        {mainProduct.title}
                        <ExternalLink size={12} className="inline ml-1 opacity-50" />
                      </a>
                    </td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">
                        <a href={alt.link} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">
                          {alt.title}
                          <ExternalLink size={12} className="inline ml-1 opacity-50" />
                        </a>
                      </td>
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
                  <tr className="border-b border-slate-50">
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
                  <tr>
                    <td className="py-3 px-2 text-slate-500">구매링크</td>
                    <td className="py-3 px-2">
                      <a href={mainProduct.link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
                        구매하기 <ExternalLink size={12} />
                      </a>
                    </td>
                    {alternatives.map((alt, i) => (
                      <td key={i} className="py-3 px-2">
                        <a href={alt.link} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-slate-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-slate-700 transition-colors">
                          구매하기 <ExternalLink size={12} />
                        </a>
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
                  className="flex gap-3 p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-colors"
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
                    <p className="text-sm font-bold text-blue-600 mt-1">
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
    </div>
  );
}
