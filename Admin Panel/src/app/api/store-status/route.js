import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ isOpen: true, storeName: "Qissa Restaurant" });
}

export async function PATCH(request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({ isOpen: Boolean(body.isOpen) });
}
