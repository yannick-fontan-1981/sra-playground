# Reprendre GSA après B268

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](alternatives-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/4695ace6f17fa00e8d3fb0d1c4a9b679a61b7765/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
| --- | --- |
| [B266 · Classe de comparaison](B266.md) | `f5cd5bc6ebbf658e12856d1fa448ee47d17766ed` |
| [B267 · Traduction](B267.md) | `2e84216a4983657515ba31db0ffedfef49fbd3c8` |
| [B268 · Verdict](B268.md) | `9cbba5feb133c6ba9fd5b131854ced1fa5a3a627` |

Le bilan documentaire suit ces SHA. Aucun changement du joueur, aucune intégration à main ni publication.

## Bilan strict

Les 443 contrats de B262 conservent leurs apports et leurs régimes d’arrêt. Parmi les huit parties de 𝓖, le minimum reste trois. Dans la classe élargie de B266, le minimum vaut deux. H(A) est le plus petit naturel strictement supérieur à tous les éléments de A. L’ensemble vide donne zéro, le singleton {t} donne t+1. L’égalité à zéro de la hauteur d’une fibre close remplace le test d’absence. Le verdict réfute smallerAlternativesExcluded. Il ne mesure pas une accélération et ne renomme aucun générateur.

Le [contrôle](controle-alternatives.mjs) passe sous Node 20.15.0 et 24.22.3 avec les mêmes six bancs et 6 000 comparaisons directes de tables. Le [reçu](alternatives-resultats.json) est sans option native. Séparément, `node banc-hauteur.mjs controle-chemins-gi02 --sic` sous Node 24 a donné 1 318 comparaisons natives. Les contrôles B261, B265, GT01, consolidation et ETA ont été rejoués. Aucune campagne de jeux.

## Notation fondamentale officielle

La nomenclature adoptée le 19 décembre 2026 est **𝓖 = {D̥, G̥, N̥}** (alias respectifs de `E07`, `S`, `C`). Voir [NOTATION-GSA.md](NOTATION-GSA.md). L'adoption des symboles ne clôt aucune obligation de preuve ; les identifiants historiques restent inchangés dans les contrôles et les données.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie GitHub, les AGENTS.md et la disponibilité des lots. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan 9cbba5feb133c6ba9fd5b131854ced1fa5a3a627.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, NOTATION-GSA.md, B260.md, B262.md et B264.md à B268.md.
Conserve 𝓖 = {D̥, G̥, N̥}, alias E07, S, C dans les données.
443 contrats, 396 B104 + 47 GT01. Minimum 3 par retrait et 2 dans B266.
La paire {D̥,H} réfute le minimum de trois dans cette seconde classe.
Proposition B269 à B271 sur les coûts internes, à représentation constante.
B269 — Fixe avant comparaison les unités de travail et le contrôle autorisé.
B270 — Compare les traductions de B267 aux opérations directes. Distingue
les coûts de copie, de liaison, de clôture, de succession et de consultation
de fibres closes. Compare sur les mêmes données et préfixes, sans oracle.
B271 — Dis ce qui est réellement mutualisé ou déplacé. Ne confonds pas
nombre de noms, taille des programmes, temps, mémoire et preuve de minimum.
Maintiens les deux verdicts antérieurs dans leurs classes. Révise l’ETA.
Exécute node controle-bornes.mjs, node controle-alternatives.mjs, node eta.mjs,
node registre-commun.mjs et les bancs touchés. Vérifie les preuves avant
tout renouvellement d’empreinte. Ne modifie pas les débits historiques.
Aucun changement du joueur, aucune campagne, fusion sur main ou publication.
Commits ciblés, poussée et vérification des SHA distants. Si bloqué prépare un patch.
Bilan et prompt autonome. Économise les tokens.
```
