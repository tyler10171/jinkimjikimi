"use client";

import { useState } from "react";
import { Search, BookOpen } from "lucide-react";
import type { RegulationResult } from "@/lib/types";

interface Message {
  role: "user" | "system";
  content: string;
  results?: RegulationResult[];
}

export default function RegulationsPage() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content:
        "구매 규정에 대해 궁금한 점을 질문해주세요. 예: '수의계약 기준', '납품검수 절차', '비상구매 한도'",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function handleSearch() {
    if (!query.trim() || loading) return;
    const userMsg: Message = { role: "user", content: query };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch(
        `/api/regulations?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      const results: RegulationResult[] = data.results || [];

      const systemMsg: Message = {
        role: "system",
        content:
          results.length > 0
            ? `${results.length}건의 관련 규정을 찾았습니다.`
            : "관련 규정을 찾지 못했습니다. 다른 키워드로 검색해보세요.",
        results: results.slice(0, 5),
      };
      setMessages((prev) => [...prev, systemMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "system", content: "검색 중 오류가 발생했습니다." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <BookOpen size={24} className="text-blue-600" />
        구매 규정 검색
      </h2>

      {/* 채팅 영역 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-4 max-h-[60vh] overflow-y-auto">
        <div className="p-5 space-y-4">
          {messages.map((msg, i) => (
            <div key={i}>
              <div
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {msg.content}
                </div>
              </div>

              {/* 규정 결과 카드 */}
              {msg.results?.map((r, j) => (
                <div
                  key={j}
                  className="mt-2 ml-2 border border-slate-200 rounded-lg p-4 bg-slate-50"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                      {r.regulation.chapter}
                    </span>
                    <span className="text-xs text-slate-400">
                      관련도 {r.score}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm mb-1">
                    {r.regulation.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {r.excerpt}
                  </p>
                </div>
              ))}
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-xl px-4 py-3 text-sm text-slate-500">
                검색 중...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 입력창 */}
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="구매 규정에 대해 질문하세요..."
          className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Search size={18} />
        </button>
      </div>
    </div>
  );
}
