"use client";

import { Typography } from "antd";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";

const { Title } = Typography;

export default function NewInvoicePage() {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 16 }}>
        New invoice
      </Title>
      <InvoiceForm />
    </div>
  );
}
