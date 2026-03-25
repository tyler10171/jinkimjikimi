import { Regulation, RegulationResult } from "./types";
import regulations from "../data/regulations.json";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^가-힣a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

export function searchRegulations(query: string): RegulationResult[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const results: RegulationResult[] = (regulations as Regulation[]).map((reg) => {
    let score = 0;
    const lowerContent = reg.content.toLowerCase();
    const lowerTitle = reg.title.toLowerCase();

    for (const token of queryTokens) {
      // 키워드 배열 매칭 (가중치 3)
      if (reg.keywords.some((k) => k.includes(token) || token.includes(k))) {
        score += 3;
      }
      // 제목 매칭 (가중치 2)
      if (lowerTitle.includes(token)) {
        score += 2;
      }
      // 본문 매칭 (가중치 1)
      if (lowerContent.includes(token)) {
        score += 1;
      }
    }

    // 전체 쿼리 구문 매칭 보너스
    if (lowerContent.includes(query.toLowerCase())) {
      score += 5;
    }

    // 발췌문 생성
    let excerpt = reg.content;
    if (excerpt.length > 150) {
      const idx = lowerContent.indexOf(queryTokens[0] || "");
      if (idx > 20) {
        excerpt = "..." + reg.content.substring(idx - 20, idx + 130) + "...";
      } else {
        excerpt = reg.content.substring(0, 150) + "...";
      }
    }

    return { regulation: reg, score, excerpt };
  });

  return results.filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
}
