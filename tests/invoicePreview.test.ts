import { describe, expect, test } from "bun:test";
import {
  BillingInputError,
  BillingProviderError,
  StripeInvoicePreviewService,
} from "../src/billing/invoicePreview.ts";
import type { UpcomingInvoiceClient } from "../src/billing/types.ts";
import { createUpcomingInvoiceFake, normalizedInvoicePreview } from "./fixtures/invoice.ts";

describe("StripeInvoicePreviewService", () => {
  test("calls retrieveUpcoming with the exact customer and subscription", async () => {
    const fake = createUpcomingInvoiceFake();
    const service = new StripeInvoicePreviewService(fake.client);

    await service.previewUpcomingInvoice("cus_demo", "sub_demo");

    expect(fake.calls).toEqual([
      {
        customer: "cus_demo",
        subscription: "sub_demo",
      },
    ]);
  });

  test("converts the provider invoice into the domain DTO", async () => {
    const fake = createUpcomingInvoiceFake();
    const service = new StripeInvoicePreviewService(fake.client);

    const preview = await service.previewUpcomingInvoice("cus_demo", "sub_demo");

    expect(preview).toEqual(normalizedInvoicePreview);
  });

  test("redacts provider errors", async () => {
    const sensitiveDetail = "credential-value-that-must-not-leak";
    const client: UpcomingInvoiceClient = {
      invoices: {
        async retrieveUpcoming() {
          throw new Error(`provider rejected ${sensitiveDetail}`);
        },
      },
    };
    const service = new StripeInvoicePreviewService(client);

    try {
      await service.previewUpcomingInvoice("cus_demo", "sub_demo");
      throw new Error("Expected the provider request to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(BillingProviderError);
      expect(error).toHaveProperty(
        "message",
        "The invoice preview provider is temporarily unavailable.",
      );
      expect(String(error)).not.toContain(sensitiveDetail);
    }
  });

  test("validates identifiers before calling the provider", async () => {
    const fake = createUpcomingInvoiceFake();
    const service = new StripeInvoicePreviewService(fake.client);

    await expect(service.previewUpcomingInvoice("invalid", "sub_demo")).rejects.toBeInstanceOf(
      BillingInputError,
    );
    await expect(service.previewUpcomingInvoice("cus_demo", "invalid")).rejects.toBeInstanceOf(
      BillingInputError,
    );
    expect(fake.calls).toHaveLength(0);
  });
});
