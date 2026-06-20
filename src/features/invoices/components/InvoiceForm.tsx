"use client";

import { useEffect } from "react";
import {
  Form,
  Input,
  InputNumber,
  DatePicker,
  Button,
  Card,
  Row,
  Col,
  Typography,
  Space,
} from "antd";
import { useRouter } from "next/navigation";
import dayjs, { type Dayjs } from "dayjs";
import { useCreateInvoice } from "../hooks";
import { invoiceFormSchema } from "@/lib/schemas/invoice";
import { validateWithZod } from "@/lib/client/zodForm";

const { Title } = Typography;

// Antd form values keep dates as Dayjs; everything else matches the schema.
interface FormValues {
  invoiceNumber: string;
  invoiceReference: string;
  currency: string;
  invoiceDate: Dayjs;
  dueDate: Dayjs;
  description?: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerMobile: string;
  addressPremise: string;
  addressCity: string;
  addressCounty?: string;
  addressPostcode: string;
  addressCountryCode: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankSortCode: string;
  itemName: string;
  itemDescription: string;
  itemUOM: string;
  quantity: number;
  rate: number;
}

export function InvoiceForm() {
  const [form] = Form.useForm<FormValues>();
  const router = useRouter();
  const createInvoice = useCreateInvoice();

  // Static defaults are safe to compute during render.
  const initialValues = {
    currency: "GBP",
    addressCountryCode: "VN",
    itemUOM: "KG",
    quantity: 1,
    rate: 0,
  };

  // Time-based defaults are impure, so set them once on the client after mount:
  // a unique invoice number/reference and today's date for the invoice period.
  useEffect(() => {
    const ts = Date.now();
    form.setFieldsValue({
      invoiceNumber: `INV${ts}`,
      invoiceReference: `#${ts}`,
      invoiceDate: dayjs(),
      dueDate: dayjs().add(7, "day"),
    });
  }, [form]);

  const onFinish = (values: FormValues) => {
    // Convert Dayjs → string before schema validation.
    const candidate = {
      ...values,
      invoiceDate: values.invoiceDate?.format("YYYY-MM-DD"),
      dueDate: values.dueDate?.format("YYYY-MM-DD"),
    };
    const parsed = validateWithZod(invoiceFormSchema, candidate, form);
    if (parsed) createInvoice.mutate(parsed);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={onFinish}
      disabled={createInvoice.isPending}
      scrollToFirstError
    >
      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5}>Invoice details</Title>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="invoiceNumber" label="Invoice number" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="invoiceReference" label="Reference" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="currency" label="Currency" rules={[{ required: true }]}>
              <Input placeholder="GBP" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="invoiceDate" label="Invoice date" rules={[{ required: true }]}>
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="dueDate" label="Due date" rules={[{ required: true }]}>
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="description" label="Description">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5}>Customer</Title>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="customerFirstName" label="First name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="customerLastName" label="Last name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="customerEmail" label="Email" rules={[{ required: true }]}>
              <Input type="email" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="customerMobile" label="Mobile number" rules={[{ required: true }]}>
              <Input placeholder="+6597594971" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5}>Billing address</Title>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="addressPremise" label="Premise" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="addressCity" label="City" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="addressCounty" label="County">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="addressPostcode" label="Postcode" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              name="addressCountryCode"
              label="Country code"
              rules={[{ required: true }]}
            >
              <Input maxLength={2} placeholder="VN" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5}>Bank account</Title>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item name="bankAccountName" label="Account name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="bankAccountNumber" label="Account number" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="bankSortCode" label="Sort code" rules={[{ required: true }]}>
              <Input placeholder="09-01-01" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5}>Line item</Title>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="itemName" label="Item name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="itemDescription" label="Item description" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
              <InputNumber min={0.01} step={1} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="rate" label="Rate" rules={[{ required: true }]}>
              <InputNumber min={0} step={1} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="itemUOM" label="Unit of measure" rules={[{ required: true }]}>
              <Input placeholder="KG" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Space>
        <Button type="primary" htmlType="submit" loading={createInvoice.isPending}>
          Create invoice
        </Button>
        <Button onClick={() => router.push("/invoices")} disabled={createInvoice.isPending}>
          Cancel
        </Button>
      </Space>
    </Form>
  );
}
