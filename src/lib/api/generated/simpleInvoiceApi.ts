/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface TokenRequest {
  client_id: string;
  client_secret: string;
  /** @default "password" */
  grant_type: string;
  /** @default "openid" */
  scope?: string;
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
  expires_in?: number;
}

export interface Membership {
  membershipId?: string;
  organisationId?: string;
  organisationName?: string;
  /** The org-token for this membership */
  token?: string;
  role?: string;
}

export interface UserProfile {
  userId?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  memberships?: Membership[];
}

export interface UserProfileResponse {
  data?: UserProfile;
}

export interface Contact {
  email?: string;
  mobileNumber?: string;
}

export interface Address {
  premise?: string;
  countryCode?: string;
  postcode?: string;
  county?: string;
  city?: string;
  /** @example "BILLING" */
  addressType?: string;
}

export interface Customer {
  firstName?: string;
  lastName?: string;
  contact?: Contact;
  addresses?: Address[];
}

export interface BankAccount {
  bankId?: string;
  sortCode?: string;
  accountNumber?: string;
  accountName?: string;
}

export interface InvoiceDocument {
  documentId?: string;
  documentName?: string;
  documentUrl?: string;
}

export interface CustomField {
  key?: string;
  value?: string;
}

export interface Extension {
  addDeduct?: "ADD" | "DEDUCT";
  type?: "PERCENTAGE" | "FIXED_VALUE";
  value?: number;
  name?: string;
}

export interface InvoiceItem {
  itemReference?: string;
  description?: string;
  quantity?: number;
  rate?: number;
  itemName?: string;
  itemUOM?: string;
  customFields?: CustomField[];
  extensions?: Extension[];
}

export interface Invoice {
  bankAccount?: BankAccount;
  customer?: Customer;
  documents?: InvoiceDocument[];
  invoiceReference?: string;
  invoiceNumber: string;
  /** @example "GBP" */
  currency: string;
  /** @format date */
  invoiceDate?: string;
  /** @format date */
  dueDate?: string;
  description?: string;
  customFields?: CustomField[];
  extensions?: Extension[];
  items: InvoiceItem[];
}

export interface CreateInvoiceRequest {
  invoices: Invoice[];
}

/** One status flag; the active status is the entry whose value is true. */
export interface InvoiceStatus {
  /** @example "Due" */
  key?: string;
  value?: boolean;
}

export interface InvoiceCustomerRef {
  id?: string;
  name?: string;
}

/** A row in the invoice list, as returned by the live invoice-service. */
export interface InvoiceSummary {
  invoiceId?: string;
  invoiceNumber?: string;
  createdAt?: string;
  currency?: string;
  currencySymbol?: string;
  invoiceDate?: string;
  dueDate?: string;
  description?: string;
  totalAmount?: number;
  balanceAmount?: number;
  type?: string;
  version?: string;
  customer?: InvoiceCustomerRef;
  status?: InvoiceStatus[];
}

export interface Paging {
  pageNumber?: number;
  pageSize?: number;
  totalRecords?: number;
}

export interface InvoiceListResponse {
  data?: InvoiceSummary[];
  paging?: Paging;
}

export interface InvoiceItemDetail {
  orderIndex?: number;
  itemName?: string;
  itemReference?: string;
  description?: string;
  quantity?: number;
  rate?: number;
  amount?: number;
  netAmount?: number;
  itemUOM?: string;
  extensions?: Extension[];
}

export interface InvoiceDetail {
  invoiceId?: string;
  invoiceNumber?: string;
  invoiceReference?: string;
  currency?: string;
  currencySymbol?: string;
  invoiceDate?: string;
  dueDate?: string;
  description?: string;
  invoiceSubTotal?: number;
  totalTax?: number;
  totalDiscount?: number;
  totalAmount?: number;
  totalPaid?: number;
  balanceAmount?: number;
  invoiceGrossTotal?: number;
  status?: InvoiceStatus[];
  customer?: InvoiceCustomerRef;
  bankAccount?: BankAccount;
  items?: InvoiceItemDetail[];
  extensions?: Extension[];
}

export interface InvoiceDetailResponse {
  data?: InvoiceDetail;
}
