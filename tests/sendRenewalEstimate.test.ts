import { describe, expect, test } from "bun:test";
import type { InvoicePreview, InvoicePreviewService } from "../src/billing/types.ts";
import {
  type RenewalEstimateNotifier,
  sendRenewalEstimate,
} from "../src/jobs/sendRenewalEstimate.ts";
import { normalizedInvoicePreview } from "./fixtures/invoice.ts";

describe("sendRenewalEstimate", () => {
  test("calls the shared invoice preview service", async () => {
    const calls: string[][] = [];
    const invoicePreviewService: InvoicePreviewService = {
      async previewUpcomingInvoice(customerId, subscriptionId) {
        calls.push([customerId, subscriptionId]);
        return normalizedInvoicePreview;
      },
    };
    const notifier: RenewalEstimateNotifier = {
      async notify() {},
    };

    await sendRenewalEstimate(
      { customerId: "cus_demo", subscriptionId: "sub_demo" },
      { invoicePreviewService, notifier },
    );

    expect(calls).toEqual([["cus_demo", "sub_demo"]]);
  });

  test("passes the normalized preview to the notifier", async () => {
    const notifications: InvoicePreview[] = [];
    const invoicePreviewService: InvoicePreviewService = {
      async previewUpcomingInvoice() {
        return normalizedInvoicePreview;
      },
    };
    const notifier: RenewalEstimateNotifier = {
      async notify(preview) {
        notifications.push(preview);
      },
    };

    await sendRenewalEstimate(
      { customerId: "cus_demo", subscriptionId: "sub_demo" },
      { invoicePreviewService, notifier },
    );

    expect(notifications).toEqual([normalizedInvoicePreview]);
  });
});
