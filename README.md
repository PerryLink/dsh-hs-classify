# dsh-hs-classify

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,199**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hs-classify)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-hs-classify` 是一款面向报关员与商品归类员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的商品归类台账（表头声明税则版本，每个商品项一行），依据随包规则库 `rules/hs-classify.yaml`（`HC-001`–`HC-006`）逐行核对 10 位商品编号形态、章/品目/子目逐级前缀关系、归类依据填写、表头税则版本声明、项号唯一性及品名占位符残留，输出精确到行与栏的复核差异清单。

![dsh-hs-classify 工具卡片截图](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/HC-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动加载随包 `rules/hs-classify.yaml`）：

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hs-classify'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hs-classify'
node samples/quickstart/run.mjs
```

样例输出摘要为 `hs_classify: 2 issue(s) — error 0, warn 2, info 0` 与 `skipped: 0`（对应 `samples/quickstart/expected/result.json`）。卸载请执行 `dsh plugin --profile <name> remove dsh-hs-classify`。

**首跑对话示例**：*「用 `dsh-hs-classify` 核验我的进出口商品归类台账，检查 10 位 HS 编码层级一致性与归类依据缺项。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **六条规则覆盖编号与层级自洽**：核对 10 位数字商品编号（`HC-001`）、章/品目/子目（2/4/6 位）逐级前缀一致性（`HC-002`）、归类依据填写（`HC-003`）、表头税则版本声明（`HC-004`）、项号唯一性（`HC-005`）与品名模板占位符排查（`HC-006`）。
- **宽容列名与部分导出兼容**：列名匹配不区分大小写并忽略空格、下划线与连字符，同时保留台账原始列名；缺列不会导致崩溃，而是转为差异或显式 `skipped`。
- **不静默跳过与引文守卫**：`HC-003` 逐字引用国务院令第 392 号；其余 5 条在 `excerpt` 中如实注明原文未取得，并由加载期守卫将严重级封顶在 `warn`。
- **纯本地只读输出**：不修改原件、不联网、不调用模型，返回结构化 `issues`、`skipped`、`clean`、`execution` 与非致命读取提示 `warnings`。

## 工作原理

插件将台账表头与逐行数据解析为结构化记录，沿 2 / 4 / 6 / 10 位编码阶梯核对前缀层级，并结合规则库 `rules/hs-classify.yaml` 分流输出 `issues[]` 与 `skipped[]`，由 `buildView()` 渲染为 Markdown 或 JSON 报告。

![dsh-hs-classify 核对层级与流程](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`hs_classify`（接受 `file` 文件路径或 `material` 内联 JSON/YAML 文本；完整参数与规则表见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，报告直接通过 DSH 宿主工具卡片渲染。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`；规则级参数支持调整编号正则 `pattern`、层级列 `components`、表头必填字段 `fields` 与占位符词表 `terms`。详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: 按本机构实施细则复核
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、无遥测、不修改用户原件。
- **归类业务边界**：仅核对编号形态与章/品目/子目前缀结构，不查询进出口税则、章注、归类决定或预裁定，也不判断某商品应当归入哪个税号或归类依据是否成立。
- **证据等级说明**：仅 `HC-003` 标为 `direct`，其余 5 条为未取得原文的线索提示（封顶 `warn`）；年度税则如调整编号位数，需更新规则库中的 `pattern`。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.28.5`。
- **变更记录**：版本演进与兼容调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **适配年度税则与自定义表头**：复制 `rules/hs-classify.yaml`，按需调整 `HC-001` 的 `pattern`、`HC-004` 的 `fields`（如追加 `declarant`）或 `HC-006` 的 `terms`，通过 `rulesFile` 加载即可生效。
- **批量校验**：配合 `onlyRules` 聚焦核心格式规则，可快速预筛大批量报关归类底稿。

## FAQ

**报告为空（`issues` 为 0）是否说明台账完全没问题？**
不一定。请先检查 `skipped` 列表：缺列、全列为空或被停用的规则会如实记入 `skipped`，仅当 `skipped` 也为空时才代表全部规则已执行且无差异。

**台账中缺少 `归类依据` 列会怎样？**
`HC-003` 不会静默通过，而会在 `skipped` 中注明缺少 `basis` 列导致本条不适用。

**同一商品分两行按不同规格申报，项号填一样会被报错吗？**
会。`HC-005` 要求台账内 `itemNo` 唯一（忽略空白字符），分多行申报时请为每行分配独立项号。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-customs-doc-check`、`dsh-export-ctl-check`、`dsh-lc-doc-check` 等关务单证核查插件协同使用。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
