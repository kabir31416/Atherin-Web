export declare const qtyToMilli: (qty: number) => number;
export declare const lineAmount: (item: { qty: number; unitPrice: number }) => number;
export declare const computeTotals: (doc: {
  items: { qty: number; unitPrice: number }[];
  discountType?: "percent" | "fixed";
  discountValue?: number;
  taxRate?: number;
}) => { lines: number[]; subtotal: number; discount: number; tax: number; total: number };
export declare const parseTaka: (v: string | number) => number | null;
export declare const formatTaka: (paisa: number, opts?: { symbol?: boolean }) => string;
export declare const takaInWords: (paisa: number) => string;
export declare const todayDhaka: (now?: Date) => string;
export declare const displayStatus: (
  doc: { type: "quotation" | "invoice"; status: string; dueDate?: string | null; total: number; paid?: number },
  today?: string,
) => string;
