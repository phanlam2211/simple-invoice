import { NextResponse } from "next/server";
import { getSession, isAuthenticated } from "@/lib/server/session";

// GET /api/auth/me — returns the current user (no tokens) or 401. Used by the
// client to bootstrap auth state without ever exposing the session tokens.
export async function GET() {
  const session = await getSession();
  if (!isAuthenticated(session)) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({ user: session.user });
}
