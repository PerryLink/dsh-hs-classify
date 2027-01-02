# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-hs-classify` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour les déclarants en douane et spécialistes du classement tarifaire. Il lit un registre de classement au format JSON ou YAML et contrôle via `rules/hs-classify.yaml` (`HC-001`–`HC-006`) le format HS à 10 chiffres, la hiérarchie des préfixes chapitre/position/sous-position, la présence du motif de classement, la version tarifaire d'en-tête, l'unicité des numéros d'article et les marqueurs de modèle restants.

![Carte outil dsh-hs-classify](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### Premier essai recommandé

> Exécute ce contrôle sur l'exemple intégré et indique-moi combien d'anomalies ont été détectées ainsi que leur niveau.

*(Exemple intégré : `samples/quickstart/input/HC-001-unsafe.json`)*

2. Activez-le dans votre profile patch (`rules/hs-classify.yaml` est chargé par défaut) :

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. Compilez puis exécutez l'exemple (`pnpm run build` génère `lib/`) :

```sh
node samples/quickstart/run.mjs
```

Résumé attendu : `hs_classify: 2 issue(s) — error 0, warn 2, info 0` et `skipped: 0` (conforme à `samples/quickstart/expected/result.json`). Désinstallation via `dsh plugin --profile <name> remove dsh-hs-classify`.

## Capacités clés

- **Six règles de format et de hiérarchie** : contrôle le code HS à 10 chiffres (`HC-001`), l'alignement des préfixes 2/4/6 chiffres (`HC-002`), la base de classement (`HC-003`), la version tarifaire d'en-tête (`HC-004`), l'unicité de `itemNo` (`HC-005`) et les termes génériques de modèle (`HC-006`).
- **En-têtes souples et exports partiels** : correspondance insensible à la casse, aux espaces, tirets et underscores tout en conservant les noms d'origine ; les colonnes manquantes sont consignées dans `skipped`.
- **Aucune omission silencieuse et garde de citations** : `HC-003` cite textuellement le décret n° 392 du Conseil des affaires d'État (`direct`) ; les 5 autres règles signalent l'absence de texte statutaire intégré et plafonnent la gravité à `warn`.
- **Exécution locale en lecture seule** : aucune écriture de fichier, aucun appel réseau ni modèle, sortie structurée (`issues`, `skipped`, `clean`, `execution`, `warnings`).

## Fonctionnement

Le plugin analyse l'en-tête et chaque ligne du registre, contrôle l'échelle de préfixes 2 / 4 / 6 / 10 chiffres avec `rules/hs-classify.yaml`, sépare `issues[]` et `skipped[]`, puis génère le rapport Markdown ou JSON via `buildView()`.

![Flux de contrôle dsh-hs-classify](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `hs_classify` (accepte un chemin `file` ou un contenu JSON/YAML dans `material` ; référence complète dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : rendu direct dans la carte outil de l'hôte DSH sans commande ni slot supplémentaire.

## Configuration

Les clés de configuration du plugin comprennent `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` ; au niveau des règles, `pattern`, `components`, `fields` et `terms` sont personnalisables. Voir [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Revoir selon la procédure douanière locale
```

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : plugin ESM local en lecture seule (`network: false`, `writes: []`), zéro réseau, zéro télémétrie, zéro modification de fichier.
- **Périmètre douanier** : contrôle uniquement la structure et les préfixes ; ne consulte pas le tarif douanier, les notes de chapitre ni les renseignements tarifaires contraignants.
- **Niveau de preuve** : seul `HC-003` est `direct` ; les 5 autres règles restent plafonnées à `warn`. Mettez à jour `pattern` en cas d'évolution annuelle du format.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` et `pnpm@11.28.5`.
- **Historique** : voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et usage avancé

- **Tarif annuel et en-têtes personnalisés** : copiez `rules/hs-classify.yaml`, adaptez `pattern`, `fields` ou `terms`, puis chargez-le via `rulesFile`.
- **Pré-contrôle par lot** : utilisez `onlyRules` pour cibler rapidement les règles structurelles sur de grands registres.

## Questions fréquentes

**Une liste `issues` vide garantit-elle un registre sans défaut ?**
Pas nécessairement. Vérifiez toujours `skipped` : les colonnes absentes, vides ou les règles désactivées y sont reportées.

**Que se passe-t-il si la colonne `basis` manque ?**
`HC-003` ne passe pas silencieusement ; il apparaît dans `skipped` en indiquant l'absence de `basis`.

**Deux lignes avec le même `itemNo` déclenchent-elles `HC-005` ?**
Oui. `HC-005` impose l'unicité de `itemNo` (espaces ignorés) ; attribuez un numéro distinct à chaque ligne.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness PerryLink, complémentaire de `dsh-hs-candidate`, `dsh-customs-doc-check`, `dsh-export-ctl-check` et `dsh-lc-doc-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute la vérification des types, les tests unitaires, le contrôle des citations (`check:citations`), la synchronisation des README, la vérification autonome et le contrôle du lockfile. Sous licence [Apache-2.0](LICENSE).
