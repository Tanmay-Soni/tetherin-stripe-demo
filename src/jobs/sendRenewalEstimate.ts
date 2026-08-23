import type { InvoicePreview, InvoicePreviewService } from "../billing/types.ts";

export interface RenewalEstimateNotifier {
  notify(preview: InvoicePreview): Promise<void>;
}

export interface RenewalEstimateInput {
  customerId: string;
  subscriptionId: string;
}

export interface RenewalEstimateDependencies {
  invoicePreviewService: InvoicePreviewService;
  notifier: RenewalEstimateNotifier;
}

export async function sendRenewalEstimate(
  input: RenewalEstimateInput,
  dependencies: RenewalEstimateDependencies,
): Promise<void> {
  const preview = await dependencies.invoicePreviewService.previewUpcomingInvoice(
    input.customerId,
    input.subscriptionId,
  );

  await dependencies.notifier.notify(preview);
}
