import {
  invoiceFormSchema,
  invoiceQuerySchema,
  toCreateInvoiceRequest,
  type InvoiceFormInput,
} from "../invoice";

const validForm: InvoiceFormInput = {
  invoiceNumber: "INV123",
  invoiceReference: "#123",
  currency: "GBP",
  invoiceDate: "2026-06-20",
  dueDate: "2026-06-27",
  description: "Test invoice",
  customerFirstName: "Nguyen",
  customerLastName: "Dung",
  customerEmail: "nguyen@example.com",
  customerMobile: "+6597594971",
  addressPremise: "CT11",
  addressCity: "hanoi",
  addressCounty: "hoangmai",
  addressPostcode: "1000",
  addressCountryCode: "VN",
  bankAccountName: "John Terry",
  bankAccountNumber: "12345678",
  bankSortCode: "09-01-01",
  itemName: "Honda Motor",
  itemDescription: "Honda RC150",
  itemUOM: "KG",
  quantity: 1,
  rate: 1000,
};

describe("invoiceFormSchema", () => {
  it("accepts a fully valid form", () => {
    expect(invoiceFormSchema.safeParse(validForm).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = invoiceFormSchema.safeParse({
      ...validForm,
      customerEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a due date earlier than the invoice date", () => {
    const result = invoiceFormSchema.safeParse({
      ...validForm,
      invoiceDate: "2026-06-20",
      dueDate: "2026-06-10",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-positive quantity", () => {
    const result = invoiceFormSchema.safeParse({ ...validForm, quantity: 0 });
    expect(result.success).toBe(false);
  });

  it("requires a two-letter country code", () => {
    const result = invoiceFormSchema.safeParse({
      ...validForm,
      addressCountryCode: "VNM",
    });
    expect(result.success).toBe(false);
  });
});

describe("toCreateInvoiceRequest", () => {
  it("maps the flat form to a single invoice with one line item", () => {
    const payload = toCreateInvoiceRequest(validForm);
    expect(payload.invoices).toHaveLength(1);
    const invoice = payload.invoices![0];
    expect(invoice.items).toHaveLength(1);
    expect(invoice.invoiceNumber).toBe("INV123");
    expect(invoice.customer?.contact?.email).toBe("nguyen@example.com");
    expect(invoice.customer?.addresses?.[0]?.addressType).toBe("BILLING");
    expect(invoice.items![0]?.quantity).toBe(1);
    expect(invoice.items![0]?.rate).toBe(1000);
    expect(invoice.bankAccount?.sortCode).toBe("09-01-01");
  });
});

describe("invoiceQuerySchema", () => {
  it("applies sensible defaults", () => {
    const result = invoiceQuerySchema.parse({});
    expect(result.pageNum).toBe(1);
    expect(result.pageSize).toBe(10);
    expect(result.ordering).toBe("DESCENDING");
    expect(result.sortBy).toBe("CREATED_DATE");
  });

  it("coerces numeric strings from query params", () => {
    const result = invoiceQuerySchema.parse({ pageNum: "3", pageSize: "25" });
    expect(result.pageNum).toBe(3);
    expect(result.pageSize).toBe(25);
  });
});
