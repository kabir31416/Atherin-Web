export type Role = "admin" | "staff";
export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  active?: boolean;
  lastLoginAt?: number | null;
}

export interface Client {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
  documents?: number;
  invoiced?: number;
  paid?: number;
  balance?: number;
}

export type DocType = "quotation" | "invoice";

export interface DocSummary {
  id: number;
  type: DocType;
  number: string;
  status: string;
  displayStatus: string;
  subject: string;
  issueDate: string;
  dueDate: string | null;
  total: number;
  paid: number;
  balance: number;
  client: { id: number; name: string; company: string };
  updatedAt: number;
}

export interface LineItem {
  id?: number;
  title: string;
  description: string;
  qty: number;
  unitPrice: number;
  amount?: number;
}

export interface Payment {
  id: number;
  date: string;
  amount: number;
  method: string;
  reference: string;
  note: string;
  by: string | null;
  createdAt: number;
}

export interface DocFull extends Omit<DocSummary, "client"> {
  client: Client;
  discountType: "percent" | "fixed";
  discountValue: number;
  taxRate: number;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  notes: string;
  terms: string;
  items: LineItem[];
  payments: Payment[];
  source: { id: number; number: string; type: DocType } | null;
  derived: { id: number; number: string; type: DocType } | null;
  createdBy: string | null;
  createdAt: number;
  editable?: boolean;
}

export interface Settings {
  company: { name: string; tagline: string; address: string; email: string; phone: string; website: string };
  payment: { bank: string; mobile: string; other: string };
  numbering: { quotationPrefix: string; invoicePrefix: string };
  defaults: { quotationValidDays: number; invoiceDueDays: number; taxRate: number; quotationTerms: string; invoiceNotes: string };
}
