import { ProcurementRecord, AnalyticsSummary, Supplier } from "./types";
import history from "../data/procurement-history.json";

const records = history as ProcurementRecord[];

export function getAnalytics(): AnalyticsSummary {
  const completed = records.filter((r) => r.status === "완료");

  const totalSpend = completed.reduce((sum, r) => sum + r.amount, 0);
  const totalOrders = completed.length;
  const avgOrderAmount = totalOrders > 0 ? Math.round(totalSpend / totalOrders) : 0;

  // 월별 트렌드
  const monthMap = new Map<string, { amount: number; count: number }>();
  for (const r of completed) {
    const month = r.date.substring(0, 7); // YYYY-MM
    const existing = monthMap.get(month) || { amount: 0, count: 0 };
    existing.amount += r.amount;
    existing.count += 1;
    monthMap.set(month, existing);
  }
  const monthlyTrend = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({ month, ...data }));

  // 카테고리별 분석
  const catMap = new Map<string, number>();
  for (const r of completed) {
    catMap.set(r.category, (catMap.get(r.category) || 0) + r.amount);
  }
  const categoryBreakdown = Array.from(catMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / totalSpend) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);

  // 공급업체 분석
  const supplierMap = new Map<string, ProcurementRecord[]>();
  for (const r of completed) {
    const list = supplierMap.get(r.supplier) || [];
    list.push(r);
    supplierMap.set(r.supplier, list);
  }
  const topSuppliers: Supplier[] = Array.from(supplierMap.entries())
    .map(([name, orders]) => {
      const avgDeliveryDays =
        Math.round(orders.reduce((s, o) => s + o.deliveryDays, 0) / orders.length);
      const onTimeRate =
        Math.round(
          (orders.filter((o) => o.deliveryDays <= 7).length / orders.length) * 100
        );
      return {
        name,
        category: orders[0].category,
        avgDeliveryDays,
        onTimeRate,
        totalOrders: orders.length,
        rating: onTimeRate >= 80 ? 5 : onTimeRate >= 60 ? 4 : 3,
      };
    })
    .sort((a, b) => b.totalOrders - a.totalOrders);

  // AI 개선 제안 (규칙 기반)
  const suggestions: string[] = [];

  // 납기 지연 업체
  const lateSuppliers = topSuppliers.filter((s) => s.avgDeliveryDays > 10);
  if (lateSuppliers.length > 0) {
    suggestions.push(
      `📌 ${lateSuppliers.map((s) => s.name).join(", ")}의 평균 납기가 10일 이상입니다. 대체 업체 검토를 권장합니다.`
    );
  }

  // 카테고리 집중도
  const topCat = categoryBreakdown[0];
  if (topCat && topCat.percentage > 40) {
    suggestions.push(
      `📊 ${topCat.category} 카테고리가 전체 구매액의 ${topCat.percentage}%를 차지합니다. 연간 단가계약을 통한 비용 절감을 검토하세요.`
    );
  }

  // 반복 구매 품목
  const productCount = new Map<string, number>();
  for (const r of completed) {
    const key = r.productName.split("(")[0].trim();
    productCount.set(key, (productCount.get(key) || 0) + 1);
  }
  const repeats = Array.from(productCount.entries()).filter(([, c]) => c >= 2);
  if (repeats.length > 0) {
    suggestions.push(
      `🔄 ${repeats.map(([n]) => n).join(", ")} 등 반복 구매 품목이 있습니다. 대량구매 또는 정기계약으로 전환을 고려하세요.`
    );
  }

  // 월간 지출 증가 추세
  if (monthlyTrend.length >= 3) {
    const recent = monthlyTrend.slice(-3);
    if (recent[2].amount > recent[0].amount * 1.3) {
      suggestions.push(
        `📈 최근 3개월간 구매액이 30% 이상 증가하고 있습니다. 예산 집행 현황을 점검하세요.`
      );
    }
  }

  if (suggestions.length === 0) {
    suggestions.push("✅ 현재 구매 프로세스가 안정적으로 운영되고 있습니다.");
  }

  return {
    totalSpend,
    totalOrders,
    avgOrderAmount,
    monthlyTrend,
    categoryBreakdown,
    topSuppliers,
    suggestions,
  };
}
