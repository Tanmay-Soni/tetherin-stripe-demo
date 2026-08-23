import { Hono } from "hono";
import type { InvoicePreviewService } from "./billing/types.ts";
import { registerBillingPreviewRoute } from "./routes/billingPreview.ts";

export interface AppDependencies {
  invoicePreviewService: InvoicePreviewService;
}

export function createApp(dependencies: AppDependencies): Hono {
  const app = new Hono();

  app.get("/health", (context) => context.json({ status: "ok" }));
  registerBillingPreviewRoute(app, dependencies.invoicePreviewService);

  return app;
}
