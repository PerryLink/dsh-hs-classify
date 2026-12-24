# dsh-hs-classify

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,199** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hs-classify); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-hs-classify` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a despachantes aduaneiros e especialistas em classificação tarifária. Ele lê um registro de classificação HS em JSON ou YAML (versão tarifária no cabeçalho mais uma linha por item) e o verifica frente a `rules/hs-classify.yaml` (`HC-001`–`HC-006`) quanto ao formato de código HS de 10 dígitos, hierarquia de prefixos capítulo/posição/subposição, presença de base de classificação, versão tarifária do cabeçalho, unicidade de números de item e marcadores de posição de modelo.

![dsh-hs-classify tool card screenshot](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

2. Ative-o no patch do seu perfil (usa `rules/hs-classify.yaml` automaticamente):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hs-classify'
node samples/quickstart/run.mjs
```

Resumo de saída esperado: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` e `skipped: 0` (conforme `samples/quickstart/expected/result.json`). Desinstale com `dsh plugin --profile <name> remove dsh-hs-classify`.

## Principais recursos

- **Seis regras para consistência de códigos e hierarquia**: Verifica formato de código HS de 10 dígitos (`HC-001`), hierarquia de prefixos capítulo/posição/subposição (2/4/6 dígitos) (`HC-002`), presença de base de classificação (`HC-003`), versão tarifária no cabeçalho (`HC-004`), números de item únicos (`HC-005`) e termos de marcador de posição (`HC-006`).
- **Cabeçalhos flexíveis e exportações parciais**: Reconhece colunas sem diferenciar maiúsculas/minúsculas ignorando espaços, sublinhados e hífens, preservando os nomes originais sem falhar com colunas ausentes.
- **Omissões explícitas e guardas de citação**: `HC-003` cita literalmente o Decreto do Conselho de Estado n.º 392; as outras cinco regras indicam honestamente a ausência do texto legal empacotado e limitam a severidade a `warn`.
- **Execução local somente leitura**: Nunca modifica arquivos fonte, não faz chamadas de rede nem de modelo, e retorna `issues`, `skipped`, `clean`, `execution` e `warnings` estruturados.

## Como funciona

O plugin analisa metadados do cabeçalho e linhas de item, verifica a escada de prefixos de 2 / 4 / 6 / 10 dígitos frente a `rules/hs-classify.yaml`, separa resultados em `issues[]` e `skipped[]` e renderiza saída Markdown/JSON via `buildView()`.

![dsh-hs-classify hierarchy and flow](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `hs_classify` (aceita caminho `file` ou `material` JSON/YAML inline; referência completa de parâmetros e regras em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente pelo cartão de ferramenta do host DSH sem slots de cliente ou comandos slash extras.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções por regra personalizam `pattern` de `HC-001`, `components` de `HC-002`, `fields` de cabeçalho de `HC-004` e `terms` de `HC-006`. Consulte [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Review under local customs procedure
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`) sem tráfego de saída, telemetria ou gravação de arquivos.
- **Escopo de classificação**: Verifica apenas consistência estrutural de prefixos e formato — não consulta tabelas tarifárias, notas de capítulo, decisões antecipadas nem confirma se um produto pertence a um código HS.
- **Limites de evidência**: Apenas `HC-003` é marcada como `direct`; as outras cinco regras permanecem limitadas a `warn`. Atualize `pattern` de `HC-001` no YAML se o comprimento anual do código tarifário mudar.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Personalização anual de tarifa e cabeçalho**: Copie `rules/hs-classify.yaml` para atualizar `pattern` de `HC-001`, adicionar `declarant` a `fields` de `HC-004` ou adaptar `terms` de `HC-006`, e aponte `rulesFile` para seu YAML personalizado.
- **Pré-triagem focada**: Use `onlyRules` para rodar verificações estruturais rápidas em grandes rascunhos de livros de classificação.

## Perguntas frequentes

**Uma lista `issues` vazia significa que o registro não tem defeitos?**
Não necessariamente. Sempre verifique `skipped` primeiro — colunas ausentes, totalmente vazias ou regras desativadas aparecem em `skipped` para que checagens não executadas nunca sejam confundidas com aprovações.

**O que acontece se o registro não tiver a coluna `basis`?**
`HC-003` se registra em `skipped` informando que a coluna `basis` está ausente em vez de passar silenciosamente.

**Duas linhas com o mesmo `itemNo` para especificações diferentes acionam `HC-005`?**
Sim. `HC-005` exige valores `itemNo` únicos no registro (ignorando espaços); atribua um número de item distinto a cada linha.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), combinando com `dsh-customs-doc-check`, `dsh-export-ctl-check` e `dsh-lc-doc-check`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
