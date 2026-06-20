import "server-only";
import axios, { AxiosError, type AxiosInstance } from "axios";
import { env } from "./env";
import type {
  TokenResponse,
  UserProfile,
  UserProfileResponse,
  InvoiceListResponse,
  InvoiceDetail,
  InvoiceDetailResponse,
  CreateInvoiceRequest,
} from "@/lib/api/generated/simpleInvoiceApi";
import type { InvoiceQuery } from "@/lib/schemas/invoice";
import type { SessionData } from "./session";

// Two upstream clients: one for the identity server, one for the API gateway.
// These are used ONLY on the server (route handlers). The browser never imports
// this module and never sees these base URLs with real credentials attached.
const authClient: AxiosInstance = axios.create({
  baseURL: env.AUTH_BASE_URL,
  timeout: 15_000,
});

const apiClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15_000,
});

export class UpstreamError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = "UpstreamError";
  }
}

function toUpstreamError(err: unknown, fallback: string): UpstreamError {
  if (err instanceof AxiosError) {
    const status = err.response?.status ?? 502;
    const data = err.response?.data as
      | { message?: string; error_description?: string }
      | undefined;
    const message =
      data?.message || data?.error_description || err.message || fallback;
    return new UpstreamError(message, status, err.response?.data);
  }
  return new UpstreamError(fallback, 502);
}

// 1. OAuth2 password grant — exchange username/password for an access token.
export async function fetchAccessToken(
  username: string,
  password: string
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: env.CLIENT_ID,
    client_secret: env.CLIENT_SECRET,
    grant_type: "password",
    scope: "openid",
    username,
    password,
  });

  try {
    const res = await authClient.post<TokenResponse>(
      `/t/${env.OAUTH_TENANT}/oauth2/token`,
      body,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return res.data;
  } catch (err) {
    throw toUpstreamError(err, "Failed to obtain access token");
  }
}

// 1b. Refresh grant — exchange a refresh token for a fresh access token. The
// refresh token never leaves the server. WSO2 rotates it, so callers must
// persist the returned refresh_token.
export async function refreshAccessToken(
  refreshToken: string
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: env.CLIENT_ID,
    client_secret: env.CLIENT_SECRET,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  try {
    const res = await authClient.post<TokenResponse>(
      `/t/${env.OAUTH_TENANT}/oauth2/token`,
      body,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return res.data;
  } catch (err) {
    throw toUpstreamError(err, "Failed to refresh access token");
  }
}

// Runs an upstream call and, if it fails with 401 (expired access token),
// transparently refreshes the token, persists the rotated tokens, and retries
// once. Keeps the user signed in without a round-trip to the login screen.
type SavableSession = SessionData & { save: () => Promise<void> };

export async function callWithRefresh<T>(
  session: SavableSession,
  fn: (accessToken: string, orgToken: string) => Promise<T>
): Promise<T> {
  try {
    return await fn(session.accessToken!, session.orgToken!);
  } catch (err) {
    const expired = err instanceof UpstreamError && err.status === 401;
    if (!expired || !session.refreshToken) throw err;

    const token = await refreshAccessToken(session.refreshToken);
    session.accessToken = token.access_token;
    if (token.refresh_token) session.refreshToken = token.refresh_token;
    await session.save();

    return fn(session.accessToken!, session.orgToken!);
  }
}

// 2. Logged-in user profile — org-token is read from memberships[0].token.
export async function fetchUserProfile(
  accessToken: string
): Promise<UserProfile> {
  try {
    const res = await apiClient.get<UserProfileResponse | UserProfile>(
      "/membership-service/1.0.0/users/me",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    // The API may wrap the profile in { data } or return it directly.
    const body = res.data as UserProfileResponse & UserProfile;
    return body.data ?? body;
  } catch (err) {
    throw toUpstreamError(err, "Failed to load user profile");
  }
}

// 3. List / search / sort / filter / paginate invoices.
export async function fetchInvoices(
  accessToken: string,
  orgToken: string,
  query: InvoiceQuery
): Promise<InvoiceListResponse> {
  try {
    const res = await apiClient.get<InvoiceListResponse>(
      "/invoice-service/1.0.0/invoices",
      {
        headers: { Authorization: `Bearer ${accessToken}`, "org-token": orgToken },
        params: query,
      }
    );
    return res.data;
  } catch (err) {
    throw toUpstreamError(err, "Failed to fetch invoices");
  }
}

// 3b. Single invoice detail (items, totals, bank account).
export async function fetchInvoiceById(
  accessToken: string,
  orgToken: string,
  invoiceId: string
): Promise<InvoiceDetail> {
  try {
    const res = await apiClient.get<InvoiceDetailResponse | InvoiceDetail>(
      `/invoice-service/1.0.0/invoices/${encodeURIComponent(invoiceId)}`,
      {
        headers: { Authorization: `Bearer ${accessToken}`, "org-token": orgToken },
      }
    );
    const body = res.data as InvoiceDetailResponse & InvoiceDetail;
    return body.data ?? body;
  } catch (err) {
    throw toUpstreamError(err, "Failed to load invoice");
  }
}

// 4. Create a single invoice (SYNC).
export async function createInvoice(
  accessToken: string,
  orgToken: string,
  payload: CreateInvoiceRequest
): Promise<unknown> {
  try {
    const res = await apiClient.post(
      "/invoice-service/1.0.0/invoices",
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "org-token": orgToken,
          "Operation-Mode": "SYNC",
          "Content-Type": "application/json",
        },
      }
    );
    return res.data;
  } catch (err) {
    throw toUpstreamError(err, "Failed to create invoice");
  }
}
