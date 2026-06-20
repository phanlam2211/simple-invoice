"use client";

import { Modal, Descriptions, Table, Tag, Spin, Alert, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useInvoice } from "../hooks";
import { toApiError } from "@/lib/client/axios";
import type {
  InvoiceItemDetail,
  InvoiceStatus,
} from "@/lib/api/generated/simpleInvoiceApi";

const { Text } = Typography;

function activeStatus(status?: InvoiceStatus[]): string | undefined {
  return status?.find((s) => s.value)?.key;
}

export function InvoiceDetailModal({
  invoiceId,
  onClose,
}: {
  invoiceId: string | null;
  onClose: () => void;
}) {
  const { data, isLoading, isError, error } = useInvoice(invoiceId);

  const money = (value?: number) => {
    if (value === undefined || value === null) return "—";
    const amount = value.toLocaleString(undefined, { minimumFractionDigits: 2 });
    return data?.currency ? `${data.currency} ${amount}` : amount;
  };

  const itemColumns: ColumnsType<InvoiceItemDetail> = [
    { title: "Item", dataIndex: "itemName", key: "itemName" },
    { title: "Description", dataIndex: "description", key: "description" },
    { title: "Qty", dataIndex: "quantity", key: "quantity", align: "right" },
    { title: "Rate", key: "rate", align: "right", render: (_, r) => money(r.rate) },
    { title: "Amount", key: "amount", align: "right", render: (_, r) => money(r.amount ?? r.netAmount) },
  ];

  const status = activeStatus(data?.status);

  return (
    <Modal
      open={Boolean(invoiceId)}
      onCancel={onClose}
      footer={null}
      width={760}
      title={data ? `Invoice ${data.invoiceNumber ?? ""}` : "Invoice"}
      destroyOnHidden
    >
      {isLoading && (
        <div style={{ textAlign: "center", padding: 40 }}>
          <Spin />
        </div>
      )}

      {isError && (
        <Alert
          type="error"
          showIcon
          title="Could not load invoice"
          description={toApiError(error).message}
        />
      )}

      {data && (
        <>
          <Descriptions
            bordered
            size="small"
            column={1}
            style={{ marginBottom: 16 }}
          >
            <Descriptions.Item label="Reference">
              {data.invoiceReference || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {status ? <Tag color="blue">{status}</Tag> : "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Customer">
              {data.customer?.name || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Currency">
              {data.currency || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Invoice date">
              {data.invoiceDate || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Due date">
              {data.dueDate || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {data.description || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Bank account">
              {data.bankAccount?.accountName
                ? `${data.bankAccount.accountName} · ${data.bankAccount.accountNumber ?? ""} · ${data.bankAccount.sortCode ?? ""}`
                : "—"}
            </Descriptions.Item>
          </Descriptions>

          <Table<InvoiceItemDetail>
            rowKey={(r) => r.itemReference || r.itemName || String(r.orderIndex)}
            columns={itemColumns}
            dataSource={data.items ?? []}
            pagination={false}
            size="small"
            scroll={{ x: "max-content" }}
          />

          <div style={{ marginTop: 16, textAlign: "right", lineHeight: 1.9 }}>
            <div>
              <Text type="secondary">Subtotal: </Text>
              {money(data.invoiceSubTotal)}
            </div>
            <div>
              <Text type="secondary">Tax: </Text>
              {money(data.totalTax)}
            </div>
            <div>
              <Text type="secondary">Discount: </Text>
              {money(data.totalDiscount)}
            </div>
            <div style={{ fontSize: 16 }}>
              <Text strong>Total: {money(data.totalAmount)}</Text>
            </div>
            <div>
              <Text type="secondary">Balance due: </Text>
              {money(data.balanceAmount)}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
