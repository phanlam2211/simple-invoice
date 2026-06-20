import { NextResponse } from "next/server";
import {
  invoiceFormSchema,
  invoiceQuerySchema,
  toCreateInvoiceRequest,
} from "@/lib/schemas/invoice";
import {
  fetchInvoices,
  createInvoice,
  callWithRefresh,
  UpstreamError,
} from "@/lib/server/client101";
import { getSession, isAuthenticated } from "@/lib/server/session";

function handleUpstream(err: unknown) {
  if (err instanceof UpstreamError) {
    return NextResponse.json({ message: err.message }, { status: err.status });
  }
  return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
}

// GET /api/invoices — proxy the list call. Tokens come from the session cookie
// and are attached server-side; the browser only sends query params.
export async function GET(request: Request) {
  const session = await getSession();
  if (!isAuthenticated(session)) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);
  const parsed = invoiceQuerySchema.safeParse(
    Object.fromEntries(url.searchParams)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid query", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const data = await callWithRefresh(session, (accessToken, orgToken) =>
      fetchInvoices(accessToken, orgToken, parsed.data)
    );
    return NextResponse.json(data);
  } catch (err) {
    return handleUpstream(err);
  }
}

// POST /api/invoices — validate the form payload server-side, map it to the
// upstream shape, and proxy the create call.
export async function POST(request: Request) {
  const session = await getSession();
  if (!isAuthenticated(session)) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = invoiceFormSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  try {
    const payload = toCreateInvoiceRequest(parsed.data);
    const data = await callWithRefresh(session, (accessToken, orgToken) =>
      createInvoice(accessToken, orgToken, payload)
    );
    return NextResponse.json({ ok: true, data }, { status: 201 });
  } catch (err) {
    return handleUpstream(err);
  }
}
