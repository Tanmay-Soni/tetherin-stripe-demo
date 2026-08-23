import type Stripe from "stripe";
import type { InvoicePreview, InvoicePreviewClient } from "../../src/billing/types.ts";

export const normalizedInvoicePreview: InvoicePreview = {
  amountDue: 4_200,
  currency: "usd",
  customerId: "cus_demo",
  lineItems: [
    {
      amount: 4_200,
      description: "LedgerLoop Pro",
    },
  ],
  subscriptionId: "sub_demo",
};

export function createInvoicePreviewFixture(): Stripe.Invoice {
  // Stripe's generated invoice type contains many fields that this boundary does not read. This
  // single fixture helper isolates the structural cast so production code and test fakes stay typed.
  return {
    amount_due: 4_200,
    currency: "usd",
    lines: {
      data: [
        {
          amount: 4_200,
          description: "LedgerLoop Pro",
        },
      ],
    },
  } as unknown as Stripe.Invoice;
}

export interface InvoicePreviewFake {
  calls: Stripe.InvoiceCreatePreviewParams[];
  client: InvoicePreviewClient;
}

export function createInvoicePreviewFake(
  invoice: Stripe.Invoice = createInvoicePreviewFixture(),
): InvoicePreviewFake {
  const calls: Stripe.InvoiceCreatePreviewParams[] = [];

  return {
    calls,
    client: {
      invoices: {
        async createPreview(params) {
          calls.push(params);
          return invoice;
        },
      },
    },
  };
}
