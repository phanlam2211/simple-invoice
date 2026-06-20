import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import { env } from "./env";

// Shape of the encrypted session stored in an httpOnly cookie. The access token
// and org token live ONLY here — never in localStorage and never sent to the
// browser. iron-session encrypts the payload with SESSION_PASSWORD.
export interface SessionData {
  accessToken?: string;
  refreshToken?: string;
  orgToken?: string;
  organisationId?: string;
  user?: {
    userId?: string;
    username?: string;
    firstName?: string;
    lastName?: string;
  };
}

export const sessionOptions: SessionOptions = {
  password: env.SESSION_PASSWORD,
  cookieName: "si_session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export function isAuthenticated(session: SessionData): boolean {
  return Boolean(session.accessToken && session.orgToken);
}
