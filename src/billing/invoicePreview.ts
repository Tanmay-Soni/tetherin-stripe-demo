import type { InvoicePreview, InvoicePreviewService, UpcomingInvoiceClient } from "./types.ts";

const CUSTOMER_ID_PATTERN = /^cus_[A-Za-z0-9_]{3,64}$/;
const SUBSCRIPTION_ID_PATTERN = /^sub_[A-Za-z0-9_]{3,64}$/;

export type BillingInputField = "customerId" | "subscriptionId";

export class BillingInputError extends Error {
  override readonly name = "BillingInputError";

  constructor(
    readonly field: BillingInputField,
    message: string,
  ) {
    super(message);
  }
}

export class BillingProviderError extends Error {
  override readonly name = "BillingProviderError";
  readonly code = "invoice_preview_unavailable";

  constructor() {
    super("The invoice preview provider is temporarily unavailable.");
  }
}

function validateIdentifier(
  field: BillingInputField,
  value: string,
  pattern: RegExp,
  prefix: string,
): void {
  if (!value) {
    throw new BillingInputError(field, `${field} is required.`);
  }

  if (!pattern.test(value)) {
    throw new BillingInputError(field, `${field} must be a valid ${prefix} identifier.`);
  }
}

export class StripeInvoicePreviewService implements InvoicePreviewService {
  constructor(private readonly stripe: UpcomingInvoiceClient) {}

  async previewUpcomingInvoice(
    customerId: string,
    subscriptionId: string,
  ): Promise<InvoicePreview> {
    validateIdentifier("customerId", customerId, CUSTOMER_ID_PATTERN, "Stripe customer");
    validateIdentifier(
      "subscriptionId",
      subscriptionId,
      SUBSCRIPTION_ID_PATTERN,
      "Stripe subscription",
    );

    try {
      const invoice = await this.stripe.invoices.retrieveUpcoming({
        customer: customerId,
        subscription: subscriptionId,
      });

      return {
        amountDue: invoice.amount_due,
        currency: invoice.currency,
        customerId,
        lineItems: invoice.lines.data.map((line) => ({
          amount: line.amount,
          description: line.description,
        })),
        subscriptionId,
      };
    } catch {
      throw new BillingProviderError();
    }
  }
}
