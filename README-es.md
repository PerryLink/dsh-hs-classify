# dsh-hs-classify

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,199** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hs-classify); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-hs-classify` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a agentes de aduanas y especialistas en clasificación arancelaria. Lee un registro de clasificación HS en JSON o YAML (versión arancelaria en el encabezado más una fila por artículo) y lo verifica con `rules/hs-classify.yaml` (`HC-001`–`HC-006`) para comprobar el formato de código HS de 10 dígitos, la jerarquía de prefijos capítulo/partida/subpartida, la presencia de base de clasificación, la versión arancelaria del encabezado, la unicidad de números de artículo y marcadores de posición residuales.

![dsh-hs-classify tool card screenshot](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

2. Habilítalo en tu parche de perfil (usa `rules/hs-classify.yaml` automáticamente):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hs-classify'
node samples/quickstart/run.mjs
```

Resumen de salida esperado: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` y `skipped: 0` (según `samples/quickstart/expected/result.json`). Para desinstalar, usa `dsh plugin --profile <name> remove dsh-hs-classify`.

## Capacidades principales

- **Seis reglas de coherencia de códigos y jerarquía**: Comprueba formato de código HS de 10 dígitos (`HC-001`), jerarquía de prefijos capítulo/partida/subpartida (2/4/6 dígitos) (`HC-002`), presencia de base de clasificación (`HC-003`), versión arancelaria en el encabezado (`HC-004`), unicidad de números de artículo (`HC-005`) y términos de marcador de posición (`HC-006`).
- **Encabezados flexibles y exportaciones parciales**: Reconoce columnas sin distinguir mayúsculas/minúsculas e ignorando espacios, guiones bajos y guiones, conservando los nombres originales del registro sin fallar ante columnas ausentes.
- **Omisiones explícitas y controles de citas**: `HC-003` cita literalmente el Decreto del Consejo de Estado n.º 392; las cinco reglas restantes indican honestamente que el texto legal no está incluido y limitan la severidad a `warn`.
- **Ejecución local de solo lectura**: Nunca modifica archivos fuente, no realiza llamadas a red ni a modelos, y devuelve resultados estructurados `issues`, `skipped`, `clean`, `execution` y `warnings` de análisis.

## Cómo funciona

El complemento analiza metadatos del encabezado y filas de artículos, verifica la escalera de prefijos de 2 / 4 / 6 / 10 dígitos frente a `rules/hs-classify.yaml`, separa los resultados en `issues[]` y `skipped[]`, y genera salida Markdown/JSON mediante `buildView()`.

![dsh-hs-classify hierarchy and flow](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hs_classify` (acepta ruta `file` o `material` JSON/YAML en línea; referencia completa de parámetros y reglas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de herramienta del host DSH sin ranuras de cliente ni comandos de barra adicionales.

## Configuración

Las claves a nivel de complemento incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla personalizan `pattern` de `HC-001`, `components` de `HC-002`, `fields` de encabezado de `HC-004` y `terms` de `HC-006`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Review under local customs procedure
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) sin tráfico saliente, telemetría ni escritura de archivos.
- **Alcance de clasificación**: Verifica solo la coherencia estructural de prefijos y formato; no consulta aranceles, notas de capítulo, resoluciones anticipadas ni confirma si un producto corresponde a un código HS determinado.
- **Límites de evidencia**: Solo `HC-003` está marcada como `direct`; las otras cinco reglas permanecen limitadas a `warn`. Actualiza `pattern` de `HC-001` en YAML si cambia la longitud anual del código arancelario.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Personalización anual de arancel y encabezado**: Copia `rules/hs-classify.yaml` para actualizar `pattern` de `HC-001`, añadir `declarant` a `fields` de `HC-004` o adaptar `terms` de `HC-006`, y apunta `rulesFile` a tu archivo YAML personalizado.
- **Precribado enfocado**: Usa `onlyRules` para ejecutar comprobaciones estructurales rápidas en borradores extensos de libros de clasificación.

## Preguntas frecuentes

**¿Una lista `issues` vacía significa que el registro no tiene defectos?**
No necesariamente. Revisa siempre `skipped` primero: las columnas ausentes, vacías o reglas desactivadas aparecen en `skipped` para que las comprobaciones no ejecutadas nunca se confundan con aprobaciones.

**¿Qué ocurre si el registro no tiene columna `basis`?**
`HC-003` se registra en `skipped` indicando que falta la columna `basis` en lugar de aprobarse en silencio.

**¿Dos filas con el mismo `itemNo` para distintas especificaciones activan `HC-005`?**
Sí. `HC-005` exige valores `itemNo` únicos dentro de un registro (ignorando espacios); asigna un número de artículo distinto a cada línea.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y se combina con `dsh-customs-doc-check`, `dsh-export-ctl-check` y `dsh-lc-doc-check`. Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
