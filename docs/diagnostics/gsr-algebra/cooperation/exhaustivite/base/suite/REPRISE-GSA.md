# Reprendre GSA après B265

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](bornes-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/cbe350a242625548f7b43c5cb5a3cecd76fe376f/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
| --- | --- |
| [B263 · Comparaison](B263.md) | `488327cac916abfadc58d5639022054ec51dbc71` |
| [B264 · Preuves](B264.md) | `1b16bc30aa3f3925748b792b669c65e8d3127b87` |
| [B265 · Minimum relatif](B265.md) | `6d2d60ebfe235d9768e6e2fd6d445e72d1ac0ca3` |

Le bilan documentaire suit ces SHA. Aucun changement du joueur, aucune intégration à main ni publication.

## Bilan strict

La suffisance conservée par B262 et les trois retraits de B264 donnent un minimum de trois parmi les huit sous-ensembles de 𝓖. [Le certificat](bornes-resultats.json) exclut sept parties propres par les témoins de quatre fiches. Les arguments ne portent pas sur des primitives concurrentes. Le suivi maintient **smallerAlternativesExcluded** ouvert.

Les bancs de transport, conversions, règles, chemins, limites, clauses et retraits GT01 ont été rejoués avec les registres. Le nouveau contrôle des [bornes](controle-bornes.mjs) passe sous Node 20.15.0 et 24.22.3. Le contrôle chemins avec `--sic` a fait 1 318 comparaisons natives sous Node 24. Aucun essai de jeu.

## Notation fondamentale officielle

La nomenclature adoptée le 19 décembre 2026 est **𝓖 = {D̥, G̥, N̥}** (alias respectifs de `E07`, `S`, `C`). Voir [NOTATION-GSA.md](NOTATION-GSA.md). L'adoption des symboles ne clôt aucune obligation de preuve ; les identifiants historiques restent inchangés dans les contrôles et les données.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie GitHub et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan 6d2d60ebfe235d9768e6e2fd6d445e72d1ac0ca3.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, NOTATION-GSA.md, B103.md et B260.md à B265.md.
𝓖 = {D̥, G̥, N̥}, alias E07, S, C à conserver dans le code et les données.
443 contrats dans leurs domaines, 396 B104 + 47 GT01. Minimum par retrait 3.
Lance B266 à B268 si libres sur smallerAlternativesExcluded.
B266 — Définis avant comparaison la classe des bases concurrentes et leur coût.
Garde les signatures, apports, ordres, lectures et arrêts de B260. Explique
le cas d’une instruction qui regroupe plusieurs opérations et le coût du contrôle.
B267 — Recherche de vraies alternatives à un ou deux schémas. Compare leurs
invariants aux témoins R02, E07, E7-10, G03. Passer ces témoins ne suffit pas.
Pour une base suffisante, traduire uniformément les schémas ou les contrats,
y compris les cas ouverts. Pour une exclusion, prouver un échec général.
B268 — Rends un verdict limité à la classe étudiée et révise l’ETA en prompts.
Ne ferme pas une obligation par définition, test borné ou budget interrompu.
Ne touche pas aux débits historiques. Si une source contrôlée change, revois
les preuves avant de renouveler les empreintes. Exécute node registre-commun.mjs,
node controle-representation.mjs, node controle-conversions.mjs,
node controle-bornes.mjs, node eta.mjs, node eta-gt01.mjs, node consolidation.mjs
et les bancs touchés. Aucun changement du joueur, campagne de jeux, fusion
sur main ni publication. Commits ciblés, poussée et vérification des SHA distants.
Si bloqué prépare un patch. Bilan et prompt autonome. Économise les tokens.
```
