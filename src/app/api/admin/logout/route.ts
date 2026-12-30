import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, endAdminSession } from "@/lib/server/admin-auth";

export async function POST() {
  await endAdminSession();
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { maxAge: 0, path: "/" });
  return response;
}
