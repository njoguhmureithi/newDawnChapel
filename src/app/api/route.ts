import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "new-dawn-chapel",
    time: new Date().toISOString(),
  });
}
