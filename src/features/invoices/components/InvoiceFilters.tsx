"use client";

import { Card, Input, Select, DatePicker, Segmented, Button, Space, Grid } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import { useInvoiceFilterStore } from "../store";

const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Paid", value: "Paid" },
  { label: "Unpaid", value: "Unpaid" },
  { label: "Overdue", value: "Overdue" },
  { label: "Draft", value: "Draft" },
];

export function InvoiceFilters() {
  const filters = useInvoiceFilterStore((s) => s.filters);
  const setFilters = useInvoiceFilterStore((s) => s.setFilters);
  const reset = useInvoiceFilterStore((s) => s.reset);
  const screens = useBreakpoint();

  const onDateChange = (range: [Dayjs | null, Dayjs | null] | null) => {
    setFilters({
      fromDate: range?.[0]?.format("YYYY-MM-DD"),
      toDate: range?.[1]?.format("YYYY-MM-DD"),
    });
  };

  return (
    <Card size="small" style={{ marginBottom: 16 }}>
      <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
        <Input.Search
          allowClear
          placeholder="Search by invoice number"
          defaultValue={filters.keyword}
          onSearch={(value) => setFilters({ keyword: value || undefined })}
          style={{ maxWidth: 360 }}
        />

        <Space wrap size="middle">
          <Select
            value={filters.status ?? ""}
            options={STATUS_OPTIONS}
            onChange={(value) => setFilters({ status: value || undefined })}
            style={{ width: 160 }}
          />

          <RangePicker
            onChange={onDateChange}
            style={{ width: screens.sm ? 280 : "100%" }}
          />

          <Segmented
            value={filters.ordering}
            onChange={(value) =>
              setFilters({ ordering: value as "ASCENDING" | "DESCENDING" })
            }
            options={[
              { label: "Newest", value: "DESCENDING" },
              { label: "Oldest", value: "ASCENDING" },
            ]}
          />

          <Button icon={<ReloadOutlined />} onClick={reset}>
            Reset
          </Button>
        </Space>
      </Space>
    </Card>
  );
}
