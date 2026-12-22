# dsh-hs-classify 配置与规则参考

本文档列出 `dsh-hs-classify` 的全部插件配置键、规则表（`HC-001`–`HC-006`）、规则级参数、材料格式与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/hs-classify.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/hs-classify.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `HC-001` | 商品编号符合十位数字形式（默认 `^[0-9]{10}$`） | `warn` | `derived-from-principle` |
| `HC-002` | 章、品目、子目（2/4/6 位）是商品编号的逐级前缀且由粗到细 | `warn` | `derived-from-principle` |
| `HC-003` | 每行填写归类依据（`basis`）；整列缺失时进 `skipped` | `warn` | `direct` |
| `HC-004` | 表头声明税则版本（默认 `[tariffVersion]`） | `warn` | `derived-from-principle` |
| `HC-005` | 项号（`itemNo`）在台账内唯一（忽略空白字符） | `warn` | `derived-from-principle` |
| `HC-006` | 品名栏不含未替换的模板占位符 | `warn` | `derived-from-principle` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `HC-001` `pattern` | `^[0-9]{10}$` | 商品编号正则；年度税则调整位数时直接改此项 |
| `HC-002` `field` / `components` / `digits` | `hsCode` / `[chapter, heading, subheading]` / `10` | 编号栏、由粗到细层级栏及期望总位数 |
| `HC-004` `fields` | `[tariffVersion]` | 表头必填字段，可追加 `declarant` 等 |
| `HC-006` `terms` | `【`, `】`, `{{`, `}}`, `XXX`, `xxx`, `待填`, `待补充`, `TBD`, `todo`, `示例` | 模板占位符词表 |

## 材料格式与依据标准

- **工具名**：`hs_classify`；支持 JSON 与 YAML（`file` 或 `material`），列名匹配忽略大小写、空格、下划线与连字符；至少需含 `hsCode` / `description` / `chapter` / `heading` 之一。
- **依据标准**：`HC-003` 逐字引用《中华人民共和国进出口关税条例》（国务院令第 392 号，见 `rules/evidence/clause-verification-tariff-regulation.md`）；其余 5 条（关联《进出口税则》与《协调制度》）如实标注原文本次未取得，严重级封顶 `warn`。
