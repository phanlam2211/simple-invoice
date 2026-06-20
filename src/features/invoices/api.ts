import { http } from "@/lib/client/axios";
import type { InvoiceFormInput, InvoiceQuery } from "@/lib/schemas/invoice";
import type {
  InvoiceListResponse,
  InvoiceSummary,
  InvoiceDetail,
} from "@/lib/api/generated/simpleInvoiceApi";

export interface InvoiceListResult {
  invoices: InvoiceSummary[];
  total: number;
}

// Strip undefined params so we don't send empty query keys to the BFF.
function cleanParams(query: InvoiceQuery): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== "") out[k] = v as string | number;
  }
  return out;
}

export async function fetchInvoicesRequest(
  query: InvoiceQuery
): Promise<InvoiceListResult> {
  const { data } = await http.get<InvoiceListResponse>("/invoices", {
    params: cleanParams(query),
  });
  return {
    invoices: data.data ?? [],
    total: data.paging?.totalRecords ?? 0,
  };
}

export async function fetchInvoiceByIdRequest(
  id: string
): Promise<InvoiceDetail> {
  const { data } = await http.get<InvoiceDetail>(`/invoices/${id}`);
  return data;
}

export async function createInvoiceRequest(
  input: InvoiceFormInput
): Promise<void> {
  await http.post("/invoices", input);
}
