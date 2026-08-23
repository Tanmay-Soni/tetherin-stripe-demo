import Stripe from "stripe";

export const STRIPE_API_VERSION = "2025-02-24.acacia" as const;

let client: Stripe | undefined;

export function getStripeClient(secretKey: string): Stripe {
  if (!client) {
    client = new Stripe(secretKey, {
      apiVersion: STRIPE_API_VERSION,
      appInfo: {
        name: "LedgerLoop",
        version: "1.0.0",
      },
    });
  }

  return client;
}
