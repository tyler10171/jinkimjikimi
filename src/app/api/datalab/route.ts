import { NextRequest, NextResponse } from "next/server";
import { fetchDatalabTrend } from "@/lib/naver";

export async function GET(request: NextRequest) {
  const keyword = request.nextUrl.searchParams.get("keyword") || "";
  if (!keyword.trim()) {
    return NextResponse.json({ error: "키워드를 입력하세요" }, { status: 400 });
  }

  try {
    const trend = await fetchDatalabTrend(keyword);
    return NextResponse.json({ trend });
  } catch (error) {
    console.error("Datalab error:", error);
    return NextResponse.json({ trend: null });
  }
}
