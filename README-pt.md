# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-hs-classify` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH), voltado a despachantes aduaneiros e especialistas em classificação fiscal. Ele lê planilhas de classificação em JSON ou YAML e aplica `rules/hs-classify.yaml` (`HC-001`–`HC-006`) para conferir formato HS de 10 dígitos, hierarquia de prefixos capítulo/posição/subposição, presença de base de classificação, versão tarifária no cabeçalho, unicidade de `itemNo` e placeholders residuais.

![Cartão de ferramenta dsh-hs-classify](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### Primeiro teste após instalar

> Execute esta verificação com a amostra incluída e informe quantos problemas foram encontrados e seus níveis.

*(Amostra incluída: `samples/quickstart/input/HC-001-unsafe.json`)*

2. Ative no seu profile patch (`rules/hs-classify.yaml` é carregado automaticamente):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Compile e execute a amostra (`pnpm run build` gera `lib/`):

```sh
node samples/quickstart/run.mjs
```

Saída esperada: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` e `skipped: 0` (conforme `samples/quickstart/expected/result.json`). Para remover, execute `dsh plugin --profile <name> remove dsh-hs-classify`.

## Recursos principais

- **Seis regras de código e hierarquia**: verifica código HS de 10 dígitos (`HC-001`), prefixos de 2/4/6 dígitos (`HC-002`), base de classificação (`HC-003`), versão tarifária no cabeçalho (`HC-004`), unicidade de `itemNo` (`HC-005`) e placeholders (`HC-006`).
- **Cabeçalhos tolerantes e exportações parciais**: ignora maiúsculas/minúsculas, espaços, sublinhados e hífens preservando os nomes originais e registrando colunas ausentes em `skipped`.
- **Sem omissões silenciosas e guarda de citações**: `HC-003` cita literalmente o Decreto n.º 392 do Conselho de Estado (`direct`); as demais 5 regras informam ausência do texto legal e limitam a severidade a `warn`.
- **Execução local somente leitura**: não altera arquivos nem acessa rede ou modelos, devolvendo `issues`, `skipped`, `clean`, `execution` e `warnings` estruturados.

## Como funciona

O plugin analisa o cabeçalho e cada linha do registro, valida a escada de prefixos 2 / 4 / 6 / 10 dígitos segundo `rules/hs-classify.yaml`, separa `issues[]` e `skipped[]` e renderiza Markdown ou JSON via `buildView()`.

![Fluxo de verificação dsh-hs-classify](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `hs_classify` (aceita caminho `file` ou texto JSON/YAML em `material`; detalhes em [docs/configuration.md](docs/configuration.md)).
- **Interface**: renderizada diretamente no cartão de ferramenta do host DSH, sem comandos ou slots extras.

## Configuração

As chaves do plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; por regra podem-se ajustar `pattern`, `components`, `fields` e `terms`. Consulte [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Revisar conforme procedimento aduaneiro local
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: plugin ESM local somente leitura (`network: false`, `writes: []`), sem rede, telemetria ou escrita em disco.
- **Escopo aduaneiro**: checa apenas estrutura e prefixos; não consulta tarifas oficiais, notas de capítulo nem decisões vinculantes.
- **Nível de evidência**: somente `HC-003` é `direct`; as outras 5 regras ficam limitadas a `warn`. Atualize `pattern` caso o formato tarifário anual mude.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (modo padrão PTC do `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: veja [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Tarifas anuais e cabeçalhos customizados**: copie `rules/hs-classify.yaml`, personalize `pattern`, `fields` ou `terms` e carregue via `rulesFile`.
- **Triagem em lote**: use `onlyRules` para checagens estruturais rápidas em planilhas extensas.

## Perguntas frequentes

**`issues` vazio significa que o registro está 100% correto?**
Não necessariamente. Confira sempre `skipped`: colunas faltantes, vazias ou regras desativadas aparecem lá.

**O que acontece se faltar a coluna `basis`?**
`HC-003` não passa silenciosamente; ele é listado em `skipped` indicando ausência de `basis`.

**Duas linhas com o mesmo `itemNo` disparam `HC-005`?**
Sim. `HC-005` exige `itemNo` único no registro (ignorando espaços); atribua um número distinto para cada linha.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink, integrando-se a `dsh-hs-candidate`, `dsh-customs-doc-check`, `dsh-export-ctl-check` e `dsh-lc-doc-check`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes unitários, guarda de citações (`check:citations`), sincronização de README, verificação autossuficiente e checagem de lockfile. Licença [Apache-2.0](LICENSE).
