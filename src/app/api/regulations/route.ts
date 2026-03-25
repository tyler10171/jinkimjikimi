import { NextRequest, NextResponse } from "next/server";
import { searchRegulations } from "@/lib/rag";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") || "";
  if (!query.trim()) {
    return NextResponse.json({ results: [] });
  }
  const results = searchRegulations(query);
  return NextResponse.json({ results });
}
