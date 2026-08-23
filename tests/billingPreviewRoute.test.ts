import { describe, expect, test } from "bun:test";
import { createApp } from "../src/app.ts";
import {
  BillingProviderError,
  StripeInvoicePreviewService,
} from "../src/billing/invoicePreview.ts";
import type { InvoicePreviewService } from "../src/billing/types.ts";
import { createUpcomingInvoiceFake, normalizedInvoicePreview } from "./fixtures/invoice.ts";

describe("GET /api/billing/preview", () => {
  test("returns a normalized invoice preview", async () => {
    const requestedIdentifiers: string[][] = [];
    const invoicePreviewService: InvoicePreviewService = {
      async previewUpcomingInvoice(customerId, subscriptionId) {
        requestedIdentifiers.push([customerId, subscriptionId]);
        return normalizedInvoicePreview;
      },
    };
    const app = createApp({ invoicePreviewService });

    const response = await app.request(
      "/api/billing/preview?customerId=cus_demo&subscriptionId=sub_demo",
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(normalizedInvoicePreview);
    expect(requestedIdentifiers).toEqual([["cus_demo", "sub_demo"]]);
  });

  test.each([
    ["missing customerId", "/api/billing/preview?subscriptionId=sub_demo", "customerId"],
    ["missing subscriptionId", "/api/billing/preview?customerId=cus_demo", "subscriptionId"],
    [
      "malformed customerId",
      "/api/billing/preview?customerId=customer_demo&subscriptionId=sub_demo",
      "customerId",
    ],
    [
      "malformed subscriptionId",
      "/api/billing/preview?customerId=cus_demo&subscriptionId=subscription_demo",
      "subscriptionId",
    ],
  ])("rejects %s", async (_name, path, field) => {
    const fake = createUpcomingInvoiceFake();
    const app = createApp({
      invoicePreviewService: new StripeInvoicePreviewService(fake.client),
    });

    const response = await app.request(path);
    const body = (await response.json()) as { error: { field: string } };

    expect(response.status).toBe(400);
    expect(body.error.field).toBe(field);
    expect(fake.calls).toHaveLength(0);
  });

  test("returns a safe response when the provider is unavailable", async () => {
    const invoicePreviewService: InvoicePreviewService = {
      async previewUpcomingInvoice() {
        throw new BillingProviderError();
      },
    };
    const app = createApp({ invoicePreviewService });

    const response = await app.request(
      "/api/billing/preview?customerId=cus_demo&subscriptionId=sub_demo",
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: {
        code: "invoice_preview_unavailable",
        message: "The invoice preview provider is temporarily unavailable.",
      },
    });
  });
});
