# LedgerLoop

LedgerLoop is a synthetic but realistic Stripe consumer built for the TetherIn hackathon demo.
It exposes an internal invoice-preview endpoint and reuses the same billing service for renewal
notifications. The repository is deliberately pinned to a historical, working Stripe integration:
`stripe@17.7.0` and API version `2025-02-24.acacia`.

The `main` branch is a green pre-migration baseline, not a broken application. During the live demo,
TetherIn will replay Stripe's historical Acacia-to-Basil change, create a migration branch, run the
repository checks, and open a human-reviewable draft pull request. The Basil migration is
intentionally absent from this branch.

This project is not affiliated with or endorsed by Stripe. It contains no customer data,
credentials, or Stripe specifications.

## Requirements

- [Bun](https://bun.sh/) 1.2.23
- A Stripe secret in `STRIPE_SECRET_KEY` only when running the HTTP server

Tests are deterministic, offline, and do not require environment variables.

## Install and validate

```sh
bun install --frozen-lockfile
bun run check
```

The aggregate check runs formatting, linting, strict TypeScript validation, and all Bun tests. The
same checks can be run separately:

```sh
bun run format:check
bun run lint
bun run typecheck
bun test
```

## Run LedgerLoop

Copy `.env.example` to `.env`, provide a Stripe secret through your local environment, and start the
service:

```sh
bun run dev
```

The default port is `4000`. Preview an invoice with Stripe customer and subscription identifiers:

```text
GET /api/billing/preview?customerId=cus_demo&subscriptionId=sub_demo
```

Successful requests return a small domain DTO rather than the complete Stripe invoice:

```json
{
  "amountDue": 4200,
  "currency": "usd",
  "customerId": "cus_demo",
  "lineItems": [{ "amount": 4200, "description": "LedgerLoop Pro" }],
  "subscriptionId": "sub_demo"
}
```

`bun run start` launches the same service without watch mode. Startup fails with a clear,
credential-free configuration error when `STRIPE_SECRET_KEY` is missing.

## Architecture

The application has one direct provider boundary. `StripeInvoicePreviewService` calls
`stripe.invoices.retrieveUpcoming`, validates identifiers, and maps the provider response to the
LedgerLoop DTO. The HTTP route and renewal job depend on the shared `InvoicePreviewService`
interface, so they form the realistic indirect migration blast radius without duplicating provider
calls.

```text
HTTP route ─┐
            ├→ InvoicePreviewService → Stripe invoices.retrieveUpcoming
Renewal job ┘
```

The Hono app factory, billing client, and renewal notifier are dependency-injectable. Tests use
typed in-memory fakes and never construct a production Stripe client. See
[`docs/architecture.md`](docs/architecture.md) for the layer-by-layer impact map.

## Why `main` stays on Acacia

Stripe Node v17.7.0 pins API version `2025-02-24.acacia` and exposes
`invoices.retrieveUpcoming`. Stripe Node v18.0.0 pins Basil and removes that SDK method after the
underlying upcoming-invoice endpoints were replaced by the Create Preview Invoice API. This
repository preserves the valid old side of that historical boundary so TetherIn can perform the
migration during the demo rather than showing a precomputed patch.

Official Stripe sources:

- [Stripe Node v17.7.0 source](https://github.com/stripe/stripe-node/tree/v17.7.0)
- [v17.7.0 pinned API version](https://github.com/stripe/stripe-node/blob/v17.7.0/src/apiVersion.ts)
- [Stripe Node v18.0.0 release](https://github.com/stripe/stripe-node/releases/tag/v18.0.0)
- [Acacia-to-Basil invoice preview migration guidance](https://docs.stripe.com/changelog/basil/2025-03-31/invoice-preview-api-deprecations)
- [Stripe OpenAPI v1617](https://github.com/stripe/openapi/releases/tag/v1617)
- [Stripe OpenAPI v1618](https://github.com/stripe/openapi/releases/tag/v1618)

See [`docs/demo-scenario.md`](docs/demo-scenario.md) for the immutable revisions and historical
replay framing.

## License and trademarks

The demo code is available under the [MIT License](LICENSE). Stripe is a trademark of Stripe, Inc.;
use of the name here identifies the integration provider and does not imply sponsorship or
endorsement.
