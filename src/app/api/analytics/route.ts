import { NextResponse } from "next/server";
import { getAnalytics } from "@/lib/analytics-engine";

export async function GET() {
  const analytics = getAnalytics();
  return NextResponse.json(analytics);
}
