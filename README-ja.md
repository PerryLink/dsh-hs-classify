# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-hs-classify` は通関士・関税分類担当者向けの DeepSeek Harness（DSH）完全ローカル・読み取り専用検査プラグインです。JSON または YAML 形式の商品分類台帳を読み込み、同梱ルール `rules/hs-classify.yaml`（`HC-001`–`HC-006`）に基づき 10 桁商品コード形式、類・項・号の階層プレフィックス整合性、分類根拠の記載、ヘッダー関税表バージョン、項番の一意性、およびテンプレート仮置き語句を行・列単位で点検します。

![dsh-hs-classify ツールカード](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### インストール後まず試すフレーズ

> 同梱サンプルでこのチェックを実行し、検出された件数と各重要度を教えてください。

*(同梱サンプル：`samples/quickstart/input/HC-001-unsafe.json`)*

2. プロファイルパッチで有効化します（既定で `rules/hs-classify.yaml` を自動読み込み）：

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. ビルド後にサンプルを実行します（先に `pnpm run build` で `lib/` を生成）：

```sh
node samples/quickstart/run.mjs
```

期待出力サマリーは `hs_classify: 2 issue(s) — error 0, warn 2, info 0` および `skipped: 0`（`samples/quickstart/expected/result.json` に一致）です。アンインストールは `dsh plugin --profile <name> remove dsh-hs-classify` を実行します。

## 主な機能

- **6 ルールによるコード・階層整合性検査**：10 桁 HS 形式（`HC-001`）、2/4/6 桁の類・項・号プレフィックス整合（`HC-002`）、分類根拠の有無（`HC-003`）、ヘッダー関税表バージョン（`HC-004`）、項番一意性（`HC-005`）、品名プレースホルダー検出（`HC-006`）。
- **柔軟な列名マッチングと部分エクスポート対応**：大文字小文字や空白・アンダースコア・ハイフンを無視しつつ元列名を保持し、列欠損時はクラッシュせず `skipped` へ明示記録します。
- **サイレントスキップ禁止と引用ガード**：`HC-003` は国務院令第 392 号を原文引用（`direct`）、残り 5 ルールは未収録条文であることを明記し重要度を `warn` 上限に制限します。
- **純ローカル読み取り専用**：元ファイルを変更せず外部通信も行わず、構造化された `issues`、`skipped`、`clean`、`execution`、`warnings` を返します。

## 仕組み

台帳のヘッダーと各明細行を解析し、2 / 4 / 6 / 10 桁のコード階層に沿って `rules/hs-classify.yaml` で検証した結果を `issues[]` と `skipped[]` に振り分け、`buildView()` で Markdown または JSON に整形します。

![dsh-hs-classify 検証フロー](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`hs_classify`（`file` パスまたは `material` インライン JSON/YAML を受付。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：追加のコマンドやスロットは登録せず、DSH ホストのツールカードで直接表示します。

## 設定

プラグイン設定では `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs` を指定でき、ルール単位で `pattern`、`components`、`fields`、`terms` を調整できます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: 自社通関細則に従い確認
```

## セキュリティ境界・権限・既知の制限

- **実行権限**：ローカル読み取り専用 ESM プラグイン（`network: false`、`writes: []`）。外部通信・テレメトリ・ファイル書き込みは一切行いません。
- **業務範囲**：コード形式と類・項・号プレフィックス構造のみを検証し、関税率表本文や事前教示の照会、および最終的な分類断定は行いません。
- **根拠レベル**：`direct` は `HC-003` のみで、他 5 ルールは `warn` 上限の参考指摘です。年度改正で桁数が変わる場合は `pattern` を更新してください。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：[CHANGELOG.md](CHANGELOG.md) を参照。

## 拡張と高度な使い方

- **年度関税表・独自ヘッダー対応**：`rules/hs-classify.yaml` を複製して `pattern`・`fields`・`terms` を調整し、`rulesFile` で読み込めます。
- **バッチ事前スクリーニング**：`onlyRules` で主要フォーマット規則に絞り、大量台帳を高速点検できます。

## よくある質問

**`issues` が 0 件なら台帳に問題がないと言えますか？**
必ずしもそうではありません。列欠損や無効化ルールは `skipped` に記録されるため、`skipped` も空であることを確認してください。

**`basis`（分類根拠）列がない台帳はどう扱われますか？**
`HC-003` は暗黙合格とせず、`basis` 列欠損として `skipped` に明記します。

**同一商品を仕様違いで 2 行に分け、同じ `itemNo` を付けると警告されますか？**
はい。`HC-005` は台帳内の `itemNo` 一意性（空白無視）を求めるため、各行に固有の項番を付与してください。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグイン群の一部であり、`dsh-hs-candidate`、`dsh-customs-doc-check`、`dsh-export-ctl-check`、`dsh-lc-doc-check` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型チェック、ユニットテスト、引用ガード（`check:citations`）、README 同期検証、自己完結検証、ロックファイル検証を実行します。ライセンスは [Apache-2.0](LICENSE) です。
