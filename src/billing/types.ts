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

export interface UpcomingInvoiceClient {
  invoices: {
    retrieveUpcoming(params: Stripe.InvoiceRetrieveUpcomingParams): Promise<Stripe.UpcomingInvoice>;
  };
}
