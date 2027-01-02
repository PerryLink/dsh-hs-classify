# dsh-hs-classify

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,199** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hs-classify); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-hs-classify` is an offline, read-only DeepSeek Harness (DSH) plugin for customs brokers and tariff classification specialists. It reads a JSON or YAML HS classification register (header tariff version plus one row per item) and checks it against `rules/hs-classify.yaml` (`HC-001`–`HC-006`) for 10-digit HS code format, chapter/heading/subheading prefix hierarchy, classification basis presence, header tariff version, unique item numbers, and template placeholders.

![dsh-hs-classify tool card screenshot](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/HC-001-unsafe.json`)*


2. Enable it in your profile patch (defaults use `rules/hs-classify.yaml` automatically):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hs-classify'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hs-classify'
node samples/quickstart/run.mjs
```

Expected output summary: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` and `skipped: 0` (matching `samples/quickstart/expected/result.json`). Uninstall via `dsh plugin --profile <name> remove dsh-hs-classify`.

**First-run chat prompt:** *"Check my HS classification ledger with `dsh-hs-classify` for 10-digit prefix hierarchy mismatches and missing classification basis."*

## Core Capabilities

- **Six rules for code and hierarchy consistency**: Checks 10-digit HS code format (`HC-001`), chapter/heading/subheading (2/4/6-digit) prefix hierarchy (`HC-002`), classification basis presence (`HC-003`), header tariff version (`HC-004`), unique item numbers (`HC-005`), and placeholder terms (`HC-006`).
- **Flexible headers and partial exports**: Matches columns case-insensitively while ignoring spaces, underscores, and hyphens, preserving original register column names without crashing on missing columns.
- **Explicit skips and citation guards**: `HC-003` cites State Council Decree No. 392 verbatim; the remaining five rules note unbundled statutory text honestly and cap severity at `warn`.
- **Read-only local execution**: Never modifies source files, makes zero network or model calls, and returns structured `issues`, `skipped`, `clean`, `execution`, and parse `warnings`.

## How It Works

The plugin parses header metadata and item rows, verifies the 2 / 4 / 6 / 10-digit prefix ladder against `rules/hs-classify.yaml`, splits results into `issues[]` and `skipped[]`, and renders Markdown/JSON output via `buildView()`.

![dsh-hs-classify hierarchy and flow](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `hs_classify` (accepts `file` path or inline `material` JSON/YAML; full parameter and rule reference in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly via the DSH host tool card with no extra client slots or slash commands.

## Configuration

Plugin-level keys include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options customize `HC-001` `pattern`, `HC-002` `components`, `HC-004` header `fields`, and `HC-006` `terms`. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Review under local customs procedure
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) with zero outbound traffic, telemetry, or file writes.
- **Classification Scope**: Checks structural prefix and format consistency only—does not consult tariff schedules, chapter notes, advance rulings, or verify whether a product belongs under a given HS code.
- **Evidence Caps**: Only `HC-003` is marked `direct`; the other five rules remain `warn`-capped leads. Update `HC-001` `pattern` in YAML if annual tariff digit lengths change.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode), Node.js `^24.22.3 || >=26.13.1`, and `pnpm@11.28.5`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Annual Tariff & Header Customization**: Copy `rules/hs-classify.yaml` to update `HC-001` `pattern`, add `declarant` to `HC-004` `fields`, or tailor `HC-006` `terms`, then point `rulesFile` to your custom YAML.
- **Focused Pre-Screening**: Use `onlyRules` to run rapid structural checks on large draft classification ledgers.

## FAQ

**Does an empty `issues` list mean the register has zero defects?**
Not necessarily. Always check `skipped` first—missing columns, all-blank columns, or disabled rules appear in `skipped` so unexecuted checks are never mistaken for passes.

**What happens if the register has no `basis` column?**
`HC-003` reports itself in `skipped` stating that the `basis` column is absent rather than passing silently.

**Will two rows with the same `itemNo` for different specs trigger `HC-005`?**
Yes. `HC-005` requires unique `itemNo` values within a register (ignoring whitespace); assign a distinct item number to each line item.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, pairing with `dsh-customs-doc-check`, `dsh-export-ctl-check`, and `dsh-lc-doc-check`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
