import { z } from "zod";
import type { CreateInvoiceRequest } from "@/lib/api/generated/simpleInvoiceApi";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---- Create-invoice form contract -------------------------------------------
// One invoice, exactly one line item (per requirement 2c). Validated on the
// client and re-validated on the server before proxying upstream.
export const invoiceFormSchema = z
  .object({
    // Invoice header
    invoiceNumber: z.string().trim().min(1, "Invoice number is required"),
    invoiceReference: z.string().trim().min(1, "Reference is required"),
    currency: z.string().trim().min(1, "Currency is required"),
    invoiceDate: z.string().regex(DATE_RE, "Use YYYY-MM-DD"),
    dueDate: z.string().regex(DATE_RE, "Use YYYY-MM-DD"),
    description: z.string().trim().optional().default(""),

    // Customer
    customerFirstName: z.string().trim().min(1, "First name is required"),
    customerLastName: z.string().trim().min(1, "Last name is required"),
    customerEmail: z.email("Invalid email"),
    customerMobile: z.string().trim().min(1, "Mobile number is required"),

    // Billing address
    addressPremise: z.string().trim().min(1, "Premise is required"),
    addressCity: z.string().trim().min(1, "City is required"),
    addressCounty: z.string().trim().optional().default(""),
    addressPostcode: z.string().trim().min(1, "Postcode is required"),
    addressCountryCode: z
      .string()
      .trim()
      .length(2, "Use a 2-letter country code"),

    // Bank account
    bankAccountName: z.string().trim().min(1, "Account name is required"),
    bankAccountNumber: z.string().trim().min(1, "Account number is required"),
    bankSortCode: z.string().trim().min(1, "Sort code is required"),

    // Single line item
    itemName: z.string().trim().min(1, "Item name is required"),
    itemDescription: z.string().trim().min(1, "Item description is required"),
    itemUOM: z.string().trim().min(1, "Unit of measure is required"),
    quantity: z.coerce.number().positive("Quantity must be greater than 0"),
    rate: z.coerce.number().nonnegative("Rate cannot be negative"),
  })
  .refine((v) => v.dueDate >= v.invoiceDate, {
    message: "Due date cannot be before invoice date",
    path: ["dueDate"],
  });

export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;

// Maps the flat form model to the nested API payload (single invoice / item).
export function toCreateInvoiceRequest(
  input: InvoiceFormInput
): CreateInvoiceRequest {
  return {
    invoices: [
      {
        bankAccount: {
          bankId: "",
          sortCode: input.bankSortCode,
          accountNumber: input.bankAccountNumber,
          accountName: input.bankAccountName,
        },
        customer: {
          firstName: input.customerFirstName,
          lastName: input.customerLastName,
          contact: {
            email: input.customerEmail,
            mobileNumber: input.customerMobile,
          },
          addresses: [
            {
              premise: input.addressPremise,
              countryCode: input.addressCountryCode,
              postcode: input.addressPostcode,
              county: input.addressCounty,
              city: input.addressCity,
              addressType: "BILLING",
            },
          ],
        },
        invoiceReference: input.invoiceReference,
        invoiceNumber: input.invoiceNumber,
        currency: input.currency,
        invoiceDate: input.invoiceDate,
        dueDate: input.dueDate,
        description: input.description,
        items: [
          {
            itemReference: input.invoiceReference,
            description: input.itemDescription,
            quantity: input.quantity,
            rate: input.rate,
            itemName: input.itemName,
            itemUOM: input.itemUOM,
          },
        ],
      },
    ],
  };
}

// ---- Invoice list query contract --------------------------------------------
export const invoiceQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.string().default("CREATED_DATE"),
  ordering: z.enum(["ASCENDING", "DESCENDING"]).default("DESCENDING"),
  keyword: z.string().trim().optional(),
  status: z.string().trim().optional(),
  fromDate: z.string().regex(DATE_RE).optional(),
  toDate: z.string().regex(DATE_RE).optional(),
});

export type InvoiceQuery = z.infer<typeof invoiceQuerySchema>;
