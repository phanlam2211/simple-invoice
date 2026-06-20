import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/schemas/auth";
import {
  fetchAccessToken,
  fetchUserProfile,
  UpstreamError,
} from "@/lib/server/client101";
import { getSession } from "@/lib/server/session";

// POST /api/auth/login
// Server-side token exchange. The browser sends username/password to OUR server;
// only here do client_id/client_secret get attached and sent to the identity
// server. The resulting tokens are stored in an encrypted httpOnly cookie and
// never returned to the browser.
export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const { username, password } = parsed.data;

    const token = await fetchAccessToken(username, password);
    if (!token.access_token) {
      return NextResponse.json(
        { message: "No access token returned" },
        { status: 502 }
      );
    }

    const profile = await fetchUserProfile(token.access_token);
    const membership = profile.memberships?.[0];
    if (!membership?.token) {
      return NextResponse.json(
        { message: "User has no organisation membership" },
        { status: 403 }
      );
    }

    const session = await getSession();
    session.accessToken = token.access_token;
    session.refreshToken = token.refresh_token;
    session.orgToken = membership.token;
    session.organisationId = membership.organisationId;
    session.user = {
      userId: profile.userId,
      username: profile.username ?? username,
      firstName: profile.firstName,
      lastName: profile.lastName,
    };
    await session.save();

    // Note: no tokens in the response body — only safe profile fields.
    return NextResponse.json({ user: session.user });
  } catch (err) {
    if (err instanceof UpstreamError) {
      const status = err.status === 400 || err.status === 401 ? 401 : err.status;
      const message =
        status === 401 ? "Invalid username or password" : err.message;
      return NextResponse.json({ message }, { status });
    }
    return NextResponse.json(
      { message: "Unexpected error during login" },
      { status: 500 }
    );
  }
}
