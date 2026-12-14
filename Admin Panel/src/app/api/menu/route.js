import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ items: [] });
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({ item: body }, { status: 201 });
}
