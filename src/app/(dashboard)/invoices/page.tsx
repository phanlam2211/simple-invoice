"use client";

import Link from "next/link";
import { Typography, Button, Space } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { InvoiceFilters } from "@/features/invoices/components/InvoiceFilters";
import { InvoiceTable } from "@/features/invoices/components/InvoiceTable";

const { Title } = Typography;

// Default landing screen after authentication: the invoice list with search,
// sort, filter and pagination.
export default function InvoicesPage() {
  return (
    <div>
      <Space
        style={{ width: "100%", justifyContent: "space-between", marginBottom: 16 }}
        wrap
      >
        <Title level={3} style={{ margin: 0 }}>
          Invoices
        </Title>
        <Link href="/invoices/new">
          <Button type="primary" icon={<PlusOutlined />}>
            New invoice
          </Button>
        </Link>
      </Space>

      <InvoiceFilters />
      <InvoiceTable />
    </div>
  );
}
