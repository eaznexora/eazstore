import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ banners: [] });
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({ banner: body }, { status: 201 });
}
