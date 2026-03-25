import { NaverProduct, TrendData, DatalabRequest } from "./types";

const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID || "";
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET || "";

function cleanHtml(text: string): string {
  return text.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
}

export async function searchNaverShopping(
  query: string,
  display: number = 20
): Promise<NaverProduct[]> {
  const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodeURIComponent(query)}&display=${display}&sort=sim`;

  const res = await fetch(url, {
    headers: {
      "X-Naver-Client-Id": NAVER_CLIENT_ID,
      "X-Naver-Client-Secret": NAVER_CLIENT_SECRET,
    },
  });

  if (!res.ok) {
    throw new Error(`Naver API error: ${res.status}`);
  }

  const data = await res.json();

  return (data.items || []).map((item: Record<string, string>) => ({
    title: cleanHtml(item.title || ""),
    link: item.link || "",
    image: item.image || "",
    lprice: parseInt(item.lprice || "0", 10),
    hprice: parseInt(item.hprice || "0", 10),
    mallName: item.mallName || "",
    productId: item.productId || "",
    brand: item.brand || "",
    maker: item.maker || "",
    category1: item.category1 || "",
    category2: item.category2 || "",
    category3: item.category3 || "",
  }));
}

export function pickAlternatives(
  products: NaverProduct[],
  mainProduct: NaverProduct
): NaverProduct[] {
  // 메인 상품과 다른 브랜드/판매처에서 가격 합리적인 대안 2개 선택
  const candidates = products.filter(
    (p) =>
      p.productId !== mainProduct.productId &&
      p.mallName !== mainProduct.mallName &&
      p.lprice > 0
  );

  // 가격 대비 가치 기준 정렬 (저렴하면서 다른 브랜드)
  const sorted = candidates.sort((a, b) => a.lprice - b.lprice);

  const alternatives: NaverProduct[] = [];
  const usedBrands = new Set([mainProduct.brand, mainProduct.mallName]);

  for (const p of sorted) {
    if (alternatives.length >= 2) break;
    const key = p.brand || p.mallName;
    if (!usedBrands.has(key) || alternatives.length === 0) {
      alternatives.push(p);
      usedBrands.add(key);
    }
  }

  return alternatives;
}

export async function fetchDatalabTrend(
  keyword: string
): Promise<TrendData | null> {
  const endDate = new Date().toISOString().split("T")[0];
  const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const body: DatalabRequest = {
    startDate,
    endDate,
    timeUnit: "week",
    keywordGroups: [{ groupName: keyword, keywords: [keyword] }],
  };

  const res = await fetch(
    "https://openapi.naver.com/v1/datalab/shopping/search",
    {
      method: "POST",
      headers: {
        "X-Naver-Client-Id": NAVER_CLIENT_ID,
        "X-Naver-Client-Secret": NAVER_CLIENT_SECRET,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) return null;

  const data = await res.json();
  const result = data.results?.[0];
  if (!result) return null;

  return {
    title: result.title,
    keywords: result.keywords,
    data: (result.data || []).map((d: { period: string; ratio: number }) => ({
      period: d.period,
      ratio: d.ratio,
    })),
  };
}
