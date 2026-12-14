import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ orders: [] });
}

export async function PATCH(request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({ order: body });
}
