import type Stripe from "stripe";
import type { InvoicePreview, UpcomingInvoiceClient } from "../../src/billing/types.ts";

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

export function createUpcomingInvoiceFixture(): Stripe.UpcomingInvoice {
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
  } as unknown as Stripe.UpcomingInvoice;
}

export interface UpcomingInvoiceFake {
  calls: Stripe.InvoiceRetrieveUpcomingParams[];
  client: UpcomingInvoiceClient;
}

export function createUpcomingInvoiceFake(
  invoice: Stripe.UpcomingInvoice = createUpcomingInvoiceFixture(),
): UpcomingInvoiceFake {
  const calls: Stripe.InvoiceRetrieveUpcomingParams[] = [];

  return {
    calls,
    client: {
      invoices: {
        async retrieveUpcoming(params) {
          calls.push(params);
          return invoice;
        },
      },
    },
  };
}
