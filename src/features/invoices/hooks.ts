"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { App } from "antd";
import {
  fetchInvoicesRequest,
  fetchInvoiceByIdRequest,
  createInvoiceRequest,
} from "./api";
import { toApiError } from "@/lib/client/axios";
import type { InvoiceFormInput, InvoiceQuery } from "@/lib/schemas/invoice";

const invoiceKeys = {
  all: ["invoices"] as const,
  list: (query: InvoiceQuery) => ["invoices", "list", query] as const,
  detail: (id: string) => ["invoices", "detail", id] as const,
};

export function useInvoices(query: InvoiceQuery) {
  return useQuery({
    queryKey: invoiceKeys.list(query),
    queryFn: () => fetchInvoicesRequest(query),
    placeholderData: keepPreviousData,
  });
}

export function useInvoice(id: string | null) {
  return useQuery({
    queryKey: invoiceKeys.detail(id ?? ""),
    queryFn: () => fetchInvoiceByIdRequest(id!),
    enabled: Boolean(id),
  });
}

export function useCreateInvoice() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (input: InvoiceFormInput) => createInvoiceRequest(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
      message.success("Invoice created successfully");
      router.push("/invoices");
    },
    onError: (err) => {
      message.error(toApiError(err).message);
    },
  });
}
