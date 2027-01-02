# HS Classification Check (dsh-hs-classify)

**Line-by-line structural audit for 10-digit HS classification registers: chapter/heading/subheading prefix hierarchy, classification basis, tariff version, and placeholders** — an offline, read-only DeepSeek Harness plugin for customs brokers and tariff specialists.

## Why dsh-hs-classify

- **Six targeted rules for register consistency**: Checks 10-digit HS code format (`HC-001`), 2/4/6/10-digit chapter/heading/subheading prefix alignment (`HC-002`), classification basis presence (`HC-003`), header tariff version (`HC-004`), unique item numbers (`HC-005`), and template placeholders (`HC-006`).
- **Tolerant headers with explicit skips**: Matches column headers case-insensitively across spaces, underscores, and hyphens while preserving original names. Missing or blank columns are reported in `skipped` rather than silently passing.
- **Transparent citation levels**: `HC-003` cites State Council Decree No. 392 verbatim (`direct`); the remaining five rules disclose unbundled statutory text honestly and cap severity at `warn`.
- **Zero network, zero file mutation**: Purely local read-only ESM plugin (`network: false`, `writes: []`) keeping commercial trade ledgers strictly on device.

## Ideal Use Cases

- Pre-submission screening of JSON/YAML HS classification registers before customs filing.
- Internal trade-compliance audits catching duplicate item numbers, missing tariff versions, or leftover template placeholders.

## Quick Try

```sh
dsh plugin --profile <name> add dsh-hs-classify
node samples/quickstart/run.mjs
```

Try this prompt right after install:

> Check the bundled sample register and tell me how many issues were found and at what severity levels.

## Security & Scope

- Audits structural code format and prefix hierarchy only; does not consult tariff schedules or issue binding customs rulings.
- Compatible with DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) and Node.js `^24.22.3 || >=26.13.1`. Licensed under `Apache-2.0`.
