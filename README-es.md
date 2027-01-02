# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-hs-classify` es un complemento local de solo lectura y sin conexión para DeepSeek Harness (DSH), pensado para agentes de aduanas y especialistas en clasificación arancelaria. Lee registros de clasificación en JSON o YAML y verifica, mediante `rules/hs-classify.yaml` (`HC-001`–`HC-006`), el formato HS de 10 dígitos, la jerarquía de prefijos capítulo/partida/subpartida, la presencia de la base de clasificación, la versión arancelaria de cabecera, la unicidad del número de ítem y los marcadores de posición residuales.

![Tarjeta de herramienta dsh-hs-classify](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### Primera prueba recomendada

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas se detectaron y de qué nivel es cada uno.

*(Ejemplo incluido: `samples/quickstart/input/HC-001-unsafe.json`)*

2. Actívalo en tu profile patch (carga `rules/hs-classify.yaml` por defecto):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Compila y ejecuta el ejemplo integrado (`pnpm run build` genera `lib/`):

```sh
node samples/quickstart/run.mjs
```

Resumen esperado: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` y `skipped: 0` (coincide con `samples/quickstart/expected/result.json`). Para desinstalar usa `dsh plugin --profile <name> remove dsh-hs-classify`.

## Capacidades principales

- **Seis reglas de formato y jerarquía**: comprueba código HS de 10 dígitos (`HC-001`), prefijos de 2/4/6 dígitos (`HC-002`), base de clasificación (`HC-003`), versión arancelaria en cabecera (`HC-004`), unicidad de `itemNo` (`HC-005`) y marcadores de plantilla (`HC-006`).
- **Cabeceras flexibles y exportaciones parciales**: compara nombres de columna sin distinguir mayúsculas, espacios, guiones ni guiones bajos, conservando los nombres originales y registrando columnas ausentes en `skipped`.
- **Sin omisiones silenciosas y guardia de citas**: `HC-003` cita literalmente el Decreto n.º 392 del Consejo de Estado (`direct`); las otras 5 reglas indican que el texto legal no está incluido y limitan su severidad a `warn`.
- **Ejecución local de solo lectura**: no modifica archivos, no usa red ni modelos externos, y devuelve `issues`, `skipped`, `clean`, `execution` y `warnings` estructurados.

## Cómo funciona

El complemento analiza la cabecera y las filas del registro, valida la escalera de prefijos 2 / 4 / 6 / 10 dígitos contra `rules/hs-classify.yaml`, separa `issues[]` y `skipped[]` y renderiza Markdown o JSON mediante `buildView()`.

![Flujo de verificación dsh-hs-classify](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hs_classify` (acepta ruta `file` o texto JSON/YAML en `material`; referencia completa en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: se muestra directamente en la tarjeta de herramienta de DSH sin comandos ni slots adicionales.

## Configuración

Las claves de complemento incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; a nivel de regla pueden ajustarse `pattern`, `components`, `fields` y `terms`. Ver [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Revisar según normativa aduanera local
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: complemento ESM local de solo lectura (`network: false`, `writes: []`), sin tráfico saliente, telemetría ni escritura en disco.
- **Alcance arancelario**: verifica únicamente formato y prefijos estructurales; no consulta aranceles, notas de capítulo ni resoluciones anticipadas vinculantes.
- **Nivel de evidencia**: solo `HC-003` es `direct`; las otras 5 reglas están acotadas a `warn`. Actualiza `pattern` si cambia la longitud anual del código.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (modo PTC predeterminado de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Aranceles anuales y cabeceras personalizadas**: copia `rules/hs-classify.yaml`, ajusta `pattern`, `fields` o `terms`, y cárgalo mediante `rulesFile`.
- **Precribado por lotes**: combina `onlyRules` para revisar rápidamente borradores extensos.

## Preguntas frecuentes

**¿Un `issues` vacío garantiza que el registro no tiene errores?**
No necesariamente. Revisa primero `skipped`: las columnas faltantes, vacías o reglas desactivadas figuran allí para evitar falsos positivos de aprobación.

**¿Qué ocurre si falta la columna `basis`?**
`HC-003` no aprueba en silencio; se informa en `skipped` indicando la ausencia de `basis`.

**¿Dos filas con el mismo `itemNo` disparan `HC-005`?**
Sí. `HC-005` exige valores `itemNo` únicos en el registro (ignorando espacios); asigna un número distinto a cada fila.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de PerryLink y se integra con `dsh-hs-candidate`, `dsh-customs-doc-check`, `dsh-export-ctl-check` y `dsh-lc-doc-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta comprobación de tipos, pruebas unitarias, guardia de citas (`check:citations`), sincronización de README, verificación autocontenida y control de lockfile. Licencia [Apache-2.0](LICENSE).
