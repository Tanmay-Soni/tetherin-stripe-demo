import type Stripe from "stripe";

export interface InvoicePreviewLineItem {
  amount: number;
  description: string | null;
}

export interface InvoicePreview {
  amountDue: number;
  currency: string;
  customerId: string;
  lineItems: InvoicePreviewLineItem[];
  subscriptionId: string;
}

export interface InvoicePreviewService {
  previewUpcomingInvoice(customerId: string, subscriptionId: string): Promise<InvoicePreview>;
}

export interface InvoicePreviewClient {
  invoices: {
    createPreview(params: Stripe.InvoiceCreatePreviewParams): Promise<Stripe.Invoice>;
  };
}
