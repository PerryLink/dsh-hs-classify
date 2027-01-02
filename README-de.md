# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Offline-Lokal-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-hs-classify` ist ein lokales, rein lesendes Offline-Plugin für DeepSeek Harness (DSH) für Zollabfertiger und Tarifierungsspezialisten. Es liest JSON- oder YAML-Tarifierungsregister und prüft sie anhand von `rules/hs-classify.yaml` (`HC-001`–`HC-006`) auf 10-stelliges HS-Format, Kapitel-/Positions-/Unterpositions-Präfixhierarchie, Klassifizierungsgrundlage, Tarifversion im Header, eindeutige Positionsnummern (`itemNo`) und verbliebene Vorlagen-Platzhalter.

![dsh-hs-classify Tool-Karte](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### Erster Test nach der Installation

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/HC-001-unsafe.json`)*

2. Im Profile-Patch aktivieren (`rules/hs-classify.yaml` wird standardmäßig geladen):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Nach `pnpm run build` das Beispiel ausführen:

```sh
node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` und `skipped: 0` (entspricht `samples/quickstart/expected/result.json`). Deinstallation über `dsh plugin --profile <name> remove dsh-hs-classify`.

## Kernfunktionen

- **Sechs Regeln für Format und Hierarchie**: prüft 10-stelligen HS-Code (`HC-001`), 2/4/6-stellige Präfixhierarchie (`HC-002`), Klassifizierungsgrundlage (`HC-003`), Header-Tarifversion (`HC-004`), eindeutige `itemNo` (`HC-005`) und Platzhalterbegriffe (`HC-006`).
- **Tolerante Spaltennamen und Teilexporte**: ignoriert Groß-/Kleinschreibung, Leerzeichen, Unterstriche und Bindestriche unter Erhalt der Originalnamen; fehlende Spalten werden sauber in `skipped` protokolliert.
- **Keine stillen Auslassungen und Zitatwächter**: `HC-003` zitiert Staatsratsverordnung Nr. 392 wörtlich (`direct`); die übrigen fünf Regeln kennzeichnen fehlenden Gesetzestext ehrlich und deckeln die Schwere auf `warn`.
- **Rein lokale Nur-Lese-Ausführung**: verändert keine Quelldateien, nutzt weder Netzwerk noch Modelle und liefert strukturierte `issues`, `skipped`, `clean`, `execution` und `warnings`.

## Funktionsweise

Das Plugin parst Header und Zeilen, prüft die 2 / 4 / 6 / 10-stellige Präfixleiter gegen `rules/hs-classify.yaml`, trennt `issues[]` und `skipped[]` und rendert Markdown oder JSON über `buildView()`.

![dsh-hs-classify Prüfablauf](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Befehle, Tools und Oberfläche

- **Tool**: `hs_classify` (akzeptiert Dateipfad `file` oder Inline-JSON/YAML `material`; Details in [docs/configuration.md](docs/configuration.md)).
- **Oberfläche**: direkte Darstellung über die DSH-Host-Tool-Karte ohne zusätzliche Befehle oder Slots.

## Konfiguration

Plugin-Konfigurationsschlüssel sind `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`; regelbezogen lassen sich `pattern`, `components`, `fields` und `terms` anpassen. Siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Nach lokalen Zollvorgaben prüfen
```

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Berechtigungen**: rein lokales Nur-Lese-ESM-Plugin (`network: false`, `writes: []`) ohne ausgehenden Datenverkehr, Telemetrie oder Dateischreibzugriffe.
- **Fachliche Grenze**: prüft ausschließlich Codeformat und Präfixstruktur; konsultiert keine Zolltarife, Kapitelanmerkungen oder verbindlichen Zolltarifauskünfte.
- **Evidenzniveau**: nur `HC-003` ist `direct`; die übrigen fünf Regeln sind auf `warn` begrenzt. Passen Sie `pattern` bei jährlichen Ziffernänderungen an.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC-Standardmodus), Node.js `^24.22.3 || >=26.13.1` und `pnpm@11.28.5`.
- **Verlauf**: siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen und fortgeschrittene Nutzung

- **Jahrestarif & eigene Header**: `rules/hs-classify.yaml` kopieren, `pattern`, `fields` oder `terms` anpassen und über `rulesFile` einbinden.
- **Batch-Vorprüfung**: mit `onlyRules` gezielt Kernregeln über umfangreiche Entwürfe laufen lassen.

## Häufige Fragen

**Bedeutet ein leeres `issues`-Array, dass das Register fehlerfrei ist?**
Nicht zwingend. Prüfen Sie zuerst `skipped` – fehlende oder leere Spalten sowie deaktivierte Regeln werden dort ausgewiesen.

**Was geschieht, wenn die Spalte `basis` fehlt?**
`HC-003` besteht nicht stillschweigend, sondern meldet sich in `skipped` wegen fehlender `basis`-Spalte.

**Lösen zwei Zeilen mit derselben `itemNo` die Regel `HC-005` aus?**
Ja. `HC-005` verlangt eindeutige `itemNo`-Werte (Leerzeichen ignoriert); vergeben Sie pro Zeile eine eigene Nummer.

## Ökosystem und Interoperabilität

Teil der PerryLink-DeepSeek-Harness-Pluginfamilie, kombinierbar mit `dsh-hs-candidate`, `dsh-customs-doc-check`, `dsh-export-ctl-check` und `dsh-lc-doc-check`. Vollständige Liste in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typprüfung, Unit-Tests, Zitatwächter (`check:citations`), README-Synchronisationsprüfung, Selbstständigkeitsprüfung und Lockfile-Check aus. Lizenz: [Apache-2.0](LICENSE).
