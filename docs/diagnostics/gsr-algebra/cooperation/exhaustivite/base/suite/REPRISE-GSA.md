# Reprendre GSA après B259

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](gt01-certificats-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/27e666796ff3c52e4503c9acf5a7a4dc377ace81/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
|---|---|
| [B257 · Obligations](B257.md) | `d5b15b15e7bd79054d03080a5763d5bd049e05cc` |
| [B258 · Règles et juges](certificats-gt01.mjs) | `605202d3ae79133ef66602be9744a4cc1bf910d7` |
| [B259 · Preuves et registre](B259.md) | `020d669cf6fce3e86fbab35952fb1a5407dfd090` |

Le commit documentaire suit ces trois SHA. Le reçu sépare les 160 régressions sur B257 des dix contrôles finaux sur B259, dont les cinq bancs GT01 et les 30 témoins de retrait. Aucun changement du joueur, aucune publication du site ou intégration à main.

## Bilan strict

Le [registre GT01](suivi-gt01.json) contient 47 validations sur 47, sans réouverture. Le fichier B244 est un instantané antérieur. Les 396 décisions de B104 restent distinctes. La seule obligation globale soldée dans [le suivi](suivi-prompts.json) est la relecture des traductions historiques.

[B259](B259.md) établit les capacités de E07 seul pour les 47 requêtes selon le codage. On passe de 17 avec les lignes positives à 23 avec les polarités explicites, puis 47 avec en plus une chaîne complète. Les garanties, régimes d’arrêt et opérations admises doivent encore être comparés sur tout le catalogue.

## Notation fondamentale officielle

La nomenclature adoptée le 19 décembre 2026 est **𝓖 = {D̥, G̥, N̥}** (alias respectifs de `E07`, `S`, `C`). Voir [NOTATION-GSA.md](NOTATION-GSA.md). L'adoption des symboles ne clôt aucune obligation de preuve ; les identifiants historiques restent inchangés dans les contrôles et les données.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan 020d669cf6fce3e86fbab35952fb1a5407dfd090.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md, B244.md, B259.md et NOTATION-GSA.md.
Dans les nouveaux documents, emploie 𝓖 = {D̥, G̥, N̥}, sans renommer E07, S, C dans les données ou le code.
443 = 396 clôtures B104 + 47 relectures GT01. historicalScopeRechecked est acquis.
Les trois autres obligations globales restent ouvertes. Vérifie les compteurs
avec node eta.mjs, node eta-gt01.mjs, node consolidation.mjs et node retraits-gt01.mjs.
Lance B260 à B262 si libres. Priorité à commonRepresentation sur les 443.
B260 — Fixe les régimes d’entrée, d’arrêt et de lecture admissibles. Précise les
apports du monde, les ordres et polarités fournis, la construction S, la clôture C
et l’unité de coût. N’autorise aucun verdict calculé dans l’adaptateur.
B261 — Réutilise les 31 groupes, 69 profils, preuves B104 et cinq bilans GT01
pour contrôler l’affectation exacte de chaque contrat aux régimes. Sépare
les variantes et détecte les conversions qui ajoutent de l’information.
B262 — Prouve la couverture commune ou liste les écarts avec contre-exemples.
Aucune déclaration globale fondée sur un simple comptage. Ne modifie pas
les débits historiques. Réévalue le calendrier des deux autres obligations.
Aucune modification du joueur, campagne de jeux, fusion sur main ou publication.
Commits ciblés, poussée et vérification des SHA distants. Si bloqué prépare un patch.
Bilan et prompt autonome. Économise les tokens.
```
