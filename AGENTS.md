# Migration agent instructions

These instructions apply to the entire repository.

1. Before changing code, read `README.md`, `docs/architecture.md`,
   `docs/demo-scenario.md`, and `tetherin.yaml` completely.
2. Preserve the domain behavior of invoice previews and renewal notifications. The HTTP DTO and
   notifier payload must remain stable unless an official migration manifest requires otherwise.
3. Run `bun run check` after changes.
4. Never weaken, skip, or delete tests to make a migration pass. Add or update tests when the
   provider contract changes.
5. Never expose, log, or commit environment variables, credentials, or Stripe keys.
6. Do not make unrelated refactors.
7. Do not edit `bun.lock` by hand. Update it only through Bun.
8. Do not modify generated, vendor, dependency, build-output, or coverage directories, including
   `generated/`, `vendor/`, `node_modules/`, `dist/`, and `coverage/`.
9. A provider migration may update the Stripe SDK and pinned API version only when an official
   migration manifest supports that change. Do not invent provider behavior or edit provider
   specifications.
10. Never auto-merge. Leave a human-reviewable draft pull request.
