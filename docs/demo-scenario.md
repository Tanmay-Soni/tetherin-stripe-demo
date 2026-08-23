# TetherIn historical Stripe migration scenario

## Replay status

This is a historical replay of a known Stripe breaking release. LedgerLoop's baseline is healthy on
the old contract. The demo must never describe the replay as a new Stripe outage, a surprise
breakage, or a currently unfolding provider event.

## Immutable boundary

| Side | Stripe Node | API version | Stripe OpenAPI |
| --- | --- | --- | --- |
| Old baseline | `17.7.0` | `2025-02-24.acacia` | tag `v1617`, commit `d53532098351a147bbe01f765f6e72497520e4d5` |
| Migration target | `18.0.0` | `2025-03-31.basil` | tag `v1618`, commit `9fa5188b0933d46d2ac3c601d2d9c50904fb54de` |

The historical contract change removes:

- `GET /v1/invoices/upcoming`
- `GET /v1/invoices/upcoming/lines`

Stripe's official guidance replaces the Upcoming Invoice API with the Create Preview Invoice API.
Stripe Node v18.0.0 consequently removes `Invoice.retrieveUpcoming` and
`Invoice.listUpcomingLines`.

Official sources:

- [Stripe Node v17.7.0](https://github.com/stripe/stripe-node/tree/v17.7.0)
- [v17.7.0 API version source](https://github.com/stripe/stripe-node/blob/v17.7.0/src/apiVersion.ts)
- [Stripe Node v18.0.0 release notes](https://github.com/stripe/stripe-node/releases/tag/v18.0.0)
- [Official invoice preview migration guidance](https://docs.stripe.com/changelog/basil/2025-03-31/invoice-preview-api-deprecations)
- [Stripe OpenAPI v1617](https://github.com/stripe/openapi/releases/tag/v1617)
- [Stripe OpenAPI v1618](https://github.com/stripe/openapi/releases/tag/v1618)

No Stripe specification is copied, edited, or manufactured in this repository.

## Business behavior to preserve

After migration, LedgerLoop must still:

1. Validate the customer and subscription identifiers before contacting Stripe.
2. Preview the specified subscription's invoice.
3. Return the same normalized amount, currency, customer, subscription, and line-item shape.
4. Keep provider errors and credentials out of HTTP responses.
5. Let the renewal job reuse the same billing interface and send the normalized preview to its
   notifier.
6. Keep all automated tests deterministic and offline.

## Live demo expectation

At a high level, TetherIn will ingest the official provider change, identify the direct Stripe usage
and indirect callers/tests, execute the migration with Codex, run repository validation, push a
migration branch, and open a draft pull request. Migration execution, tests, pull-request creation,
and Greptile review will happen live.

This baseline contains neither a pre-generated migration diff nor a completed Basil implementation.
Human review remains required, and the migration must not auto-merge.
