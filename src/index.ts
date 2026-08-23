import { createApp } from "./app.ts";
import { StripeInvoicePreviewService } from "./billing/invoicePreview.ts";
import { loadAppConfig } from "./config/env.ts";
import { getStripeClient } from "./stripe/client.ts";

const config = loadAppConfig();
const invoicePreviewService = new StripeInvoicePreviewService(
  getStripeClient(config.stripeSecretKey),
);
const app = createApp({ invoicePreviewService });

console.info(`LedgerLoop listening on http://localhost:${config.port}`);

export default {
  fetch: app.fetch,
  port: config.port,
};
