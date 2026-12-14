import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ categories: [] });
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({ category: body }, { status: 201 });
}
