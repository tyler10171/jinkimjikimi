import { NextRequest, NextResponse } from "next/server";
import { searchNaverShopping, pickAlternatives } from "@/lib/naver";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") || "";
  if (!query.trim()) {
    return NextResponse.json({ error: "검색어를 입력하세요" }, { status: 400 });
  }

  try {
    const products = await searchNaverShopping(query);
    if (products.length === 0) {
      return NextResponse.json({ products: [], mainProduct: null, alternatives: [] });
    }

    const mainProduct = products[0];
    const alternatives = pickAlternatives(products, mainProduct);

    return NextResponse.json({ products, mainProduct, alternatives });
  } catch (error) {
    console.error("Naver search error:", error);
    return NextResponse.json({ error: "검색 실패" }, { status: 500 });
  }
}
