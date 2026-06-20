import { create } from "zustand";
import type { InvoiceQuery } from "@/lib/schemas/invoice";

// UI-side list controls (search / sort / filter / pagination). React Query keys
// off this state, so any change triggers a refetch.
export type InvoiceFilters = InvoiceQuery;

const initialFilters: InvoiceFilters = {
  pageNum: 1,
  pageSize: 10,
  sortBy: "CREATED_DATE",
  ordering: "DESCENDING",
};

interface InvoiceFilterState {
  filters: InvoiceFilters;
  // Patch filters. Any change other than pagination resets back to page 1.
  setFilters: (patch: Partial<InvoiceFilters>) => void;
  setPage: (pageNum: number, pageSize?: number) => void;
  reset: () => void;
}

export const useInvoiceFilterStore = create<InvoiceFilterState>((set) => ({
  filters: initialFilters,
  setFilters: (patch) =>
    set((s) => ({ filters: { ...s.filters, ...patch, pageNum: 1 } })),
  setPage: (pageNum, pageSize) =>
    set((s) => ({
      filters: { ...s.filters, pageNum, pageSize: pageSize ?? s.filters.pageSize },
    })),
  reset: () => set({ filters: initialFilters }),
}));
