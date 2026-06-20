"use client";

import { useState } from "react";
import { Table, Tag, Alert, Button, Typography } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { useInvoiceFilterStore } from "../store";
import { useInvoices } from "../hooks";
import { InvoiceDetailModal } from "./InvoiceDetailModal";
import { toApiError } from "@/lib/client/axios";
import type {
  InvoiceSummary,
  InvoiceStatus,
} from "@/lib/api/generated/simpleInvoiceApi";

// The active status is the flag whose value is true (e.g. "Due", "Paid").
function activeStatus(status?: InvoiceStatus[]): string | undefined {
  return status?.find((s) => s.value)?.key;
}

const { Text } = Typography;

const STATUS_COLORS: Record<string, string> = {
  paid: "green",
  due: "orange",
  unpaid: "orange",
  overdue: "red",
  draft: "default",
};

function formatAmount(value?: number, currency?: string) {
  if (value === undefined || value === null) return "—";
  const amount = value.toLocaleString(undefined, { minimumFractionDigits: 2 });
  return currency ? `${currency} ${amount}` : amount;
}

const baseColumns: ColumnsType<InvoiceSummary> = [
  {
    title: "Invoice #",
    dataIndex: "invoiceNumber",
    key: "invoiceNumber",
    render: (v: string) => <Text strong>{v || "—"}</Text>,
  },
  {
    title: "Customer",
    key: "customer",
    render: (_, r) => r.customer?.name || "—",
  },
  {
    title: "Status",
    key: "status",
    render: (_, r) => {
      const status = activeStatus(r.status);
      return status ? (
        <Tag color={STATUS_COLORS[status.toLowerCase()] ?? "blue"}>{status}</Tag>
      ) : (
        "—"
      );
    },
  },
  {
    title: "Amount",
    key: "amount",
    align: "right",
    render: (_, r) => formatAmount(r.totalAmount, r.currency),
  },
  {
    title: "Invoice date",
    dataIndex: "invoiceDate",
    key: "invoiceDate",
    responsive: ["md"],
    render: (v: string) => v || "—",
  },
  {
    title: "Due date",
    dataIndex: "dueDate",
    key: "dueDate",
    responsive: ["md"],
    render: (v: string) => v || "—",
  },
];

export function InvoiceTable() {
  const filters = useInvoiceFilterStore((s) => s.filters);
  const setPage = useInvoiceFilterStore((s) => s.setPage);
  const { data, isLoading, isError, error, refetch, isFetching } =
    useInvoices(filters);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const columns: ColumnsType<InvoiceSummary> = [
    ...baseColumns,
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, r) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => setSelectedId(r.invoiceId || null)}
          disabled={!r.invoiceId}
        >
          View
        </Button>
      ),
    },
  ];

  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Could not load invoices"
        description={toApiError(error).message}
        action={
          <Button size="small" onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <>
      <Table<InvoiceSummary>
        rowKey={(r) => r.invoiceId || r.invoiceNumber || ""}
        columns={columns}
        dataSource={data?.invoices ?? []}
        loading={isLoading || isFetching}
        scroll={{ x: "max-content" }}
        pagination={{
          current: filters.pageNum,
          pageSize: filters.pageSize,
          total: data?.total ?? 0,
          showSizeChanger: true,
          showTotal: (total) => `${total} invoices`,
          onChange: (page, pageSize) => setPage(page, pageSize),
        }}
      />
      <InvoiceDetailModal
        invoiceId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </>
  );
}
