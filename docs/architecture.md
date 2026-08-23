# LedgerLoop architecture

LedgerLoop keeps the external provider boundary small while retaining believable downstream
consumers.

```text
HTTP route ─┐
            ├→ InvoicePreviewService → Stripe invoices.retrieveUpcoming
Renewal job ┘
```

## Layers

1. `src/stripe/client.ts` lazily constructs the production Stripe client with API version
   `2025-02-24.acacia`.
2. `src/billing/invoicePreview.ts` is the only direct provider usage. It validates input, calls
   `stripe.invoices.retrieveUpcoming`, and normalizes the result.
3. `src/routes/billingPreview.ts` exposes the Hono endpoint through the domain-facing service and
   translates domain errors into redacted HTTP responses.
4. `src/jobs/sendRenewalEstimate.ts` asks the same service for a preview and passes that DTO to an
   injected notifier.
5. `src/app.ts` composes routes around injected dependencies; `src/index.ts` is the production
   composition root.

## Provider impact surface

The direct migration surface is the Stripe version and lockfile, the pinned API version in the
client, the old SDK method in the billing implementation, and the narrow typed fake that exposes
that same method.

The indirect blast radius is the domain type and service contract, HTTP serialization and error
handling, the renewal job and notifier contract, fixtures, and expectations in route/job tests.
Those consumers should retain their business behavior even when the provider call changes.

Tests cover every layer without a network boundary:

- `tests/invoicePreview.test.ts` verifies the exact provider parameters, normalization, validation,
  and redaction.
- `tests/billingPreviewRoute.test.ts` verifies success, invalid input, and safe provider failure
  responses through Hono's in-process request helper.
- `tests/sendRenewalEstimate.test.ts` verifies the shared service call and normalized notifier
  payload.
- `tests/fixtures/invoice.ts` contains the isolated Stripe fixture cast and a typed fake with the
  historical `retrieveUpcoming` method.
