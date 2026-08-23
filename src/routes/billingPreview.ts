import type { Hono } from "hono";
import { BillingInputError, BillingProviderError } from "../billing/invoicePreview.ts";
import type { InvoicePreviewService } from "../billing/types.ts";

export function registerBillingPreviewRoute(
  app: Hono,
  invoicePreviewService: InvoicePreviewService,
): void {
  app.get("/api/billing/preview", async (context) => {
    try {
      const preview = await invoicePreviewService.previewUpcomingInvoice(
        context.req.query("customerId") ?? "",
        context.req.query("subscriptionId") ?? "",
      );

      return context.json(preview, 200);
    } catch (error) {
      if (error instanceof BillingInputError) {
        return context.json(
          {
            error: {
              code: "invalid_request",
              field: error.field,
              message: error.message,
            },
          },
          400,
        );
      }

      if (error instanceof BillingProviderError) {
        return context.json(
          {
            error: {
              code: error.code,
              message: error.message,
            },
          },
          502,
        );
      }

      return context.json(
        {
          error: {
            code: "internal_error",
            message: "Unable to complete the invoice preview request.",
          },
        },
        500,
      );
    }
  });
}
