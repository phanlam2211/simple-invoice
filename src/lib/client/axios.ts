import axios, { AxiosError } from "axios";

// The ONLY HTTP client the browser uses. It talks exclusively to our own BFF
// under /api — never to the 101 Digital gateway directly. The session cookie is
// httpOnly and sent automatically on same-origin requests.
export const http = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Session-expiry handling: when the upstream access token has expired, the BFF
// proxies back a 401. The session cookie is still present, so the server guard
// can't catch this — instead we bounce the user to login on any 401 from a
// non-auth endpoint. (Auth endpoints handle their own 401, e.g. bad password.)
http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";
    if (status === 401 && !url.includes("/auth/") && typeof window !== "undefined") {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;
    return {
      message: data?.message ?? err.message ?? "Request failed",
      status: err.response?.status,
      errors: data?.errors,
    };
  }
  return { message: "Unexpected error" };
}
