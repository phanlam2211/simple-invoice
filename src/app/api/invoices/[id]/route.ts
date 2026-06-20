import { NextResponse } from "next/server";
import {
  fetchInvoiceById,
  callWithRefresh,
  UpstreamError,
} from "@/lib/server/client101";
import { getSession, isAuthenticated } from "@/lib/server/session";

// GET /api/invoices/:id — proxy a single invoice's full details. Tokens are
// attached server-side from the session; auto-refreshes on expiry.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!isAuthenticated(session)) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const data = await callWithRefresh(session, (accessToken, orgToken) =>
      fetchInvoiceById(accessToken, orgToken, id)
    );
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof UpstreamError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
  }
}
