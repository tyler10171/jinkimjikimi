// === 구매 규정 RAG ===
export interface Regulation {
  id: string;
  title: string;
  chapter: string;
  content: string;
  keywords: string[];
}

export interface RegulationResult {
  regulation: Regulation;
  score: number;
  excerpt: string;
}

// === 구매 데이터 분석 ===
export interface ProcurementRecord {
  id: string;
  date: string;
  productName: string;
  category: "사무용품" | "IT장비" | "시설유지" | "소모품" | "기타";
  amount: number;
  supplier: string;
  status: "완료" | "진행중" | "취소";
  deliveryDays: number;
}

export interface Supplier {
  name: string;
  category: string;
  avgDeliveryDays: number;
  onTimeRate: number;
  totalOrders: number;
  rating: number;
}

export interface AnalyticsSummary {
  totalSpend: number;
  totalOrders: number;
  avgOrderAmount: number;
  monthlyTrend: { month: string; amount: number; count: number }[];
  categoryBreakdown: { category: string; amount: number; percentage: number }[];
  topSuppliers: Supplier[];
  suggestions: string[];
}

// === 네이버 쇼핑 검색 ===
export interface NaverProduct {
  title: string;
  link: string;
  image: string;
  lprice: number;
  hprice: number;
  mallName: string;
  productId: string;
  brand: string;
  maker: string;
  category1: string;
  category2: string;
  category3: string;
}

export interface ComparisonReport {
  query: string;
  mainProduct: NaverProduct;
  alternatives: NaverProduct[];
  trend?: TrendData;
  generatedAt: string;
}

// === 네이버 데이터랩 ===
export interface TrendData {
  title: string;
  keywords: string[];
  data: { period: string; ratio: number }[];
}

export interface DatalabRequest {
  startDate: string;
  endDate: string;
  timeUnit: "date" | "week" | "month";
  keywordGroups: { groupName: string; keywords: string[] }[];
  category?: string;
}
