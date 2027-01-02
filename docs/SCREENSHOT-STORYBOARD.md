# Screenshot Storyboard — dsh-hs-classify

## Shot 1: Tool Card Overview
- **Asset**: `docs/assets/dsh-hs-classify-tool-card-2026-12-13.png`
- **Focus**: DSH host tool card rendering `hs_classify` issue breakdown (`issues`, `skipped`, severity badges, and line/column locators).
- **Caption (ZH)**: 商品归类台账核查结果卡片：按行与栏定位前缀差异与归类依据缺项。
- **Caption (EN)**: HS classification register audit card highlighting row/column prefix mismatches and missing basis fields.

## Shot 2: Quickstart Sample Run
- **Asset**: `docs/assets/quickstart.png`
- **Focus**: Offline sample execution against `samples/quickstart/input/HC-001-unsafe.json` yielding `hs_classify: 2 issue(s) — error 0, warn 2, info 0` and `skipped: 0`.
- **Caption (ZH)**: 零配置自带样例一键首跑，快速验证 6 条规则输出。
- **Caption (EN)**: Zero-setup bundled sample run verifying rule output and explicit zero-skip reporting.

## Shot 3: Hierarchy & Verification Flow
- **Asset**: `docs/assets/dsh-hs-classify-flow-v5-light.svg`
- **Focus**: Visual flow from JSON/YAML register parsing through the 2/4/6/10-digit prefix ladder (`HC-001`–`HC-006`) to structured `issues[]` / `skipped[]` rendering.
- **Caption (ZH)**: 2/4/6/10 位商品编码层级阶梯与规则分流流程。
- **Caption (EN)**: 2/4/6/10-digit HS prefix ladder and `issues[]` / `skipped[]` verification flow.
