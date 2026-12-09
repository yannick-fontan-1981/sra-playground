# Candidate C — source figée et point de reprise

Source : `71ad8b32e1f0f18529e4221438ab02c45392f625`.
Run : [48314867800](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48314867800), tentative 1.
Branche : `codex/sic-choice-rationale-109`.
Périmètre inchangé : 109 jeux / 708 niveaux ; SS10 L1–L5 reste un témoin distinct.

## Dernier état observé

Le 9 décembre 2026 à 13:44 UTC : run **pending**, en attente de la continuité obligatoire du run B. Aucun artefact C n'est encore acquis. B reste intégralement conservée avec sa divergence FT09 et ses lacunes de qualification ; voir `candidate-b-summary.md`.

La continuité B, job `148322804269`, a commencé à 13:11:36 UTC. L'étape `Execute the protected continuity contract` s'exécute depuis 13:14:31 UTC. Le timeout workflow est de 60 minutes. À ce contrôle, les logs actifs répondent `BlobNotFound` et aucune défaillance n'est signalée. Ne pas interpréter l'attente comme une validation ou annuler le contrôle pour libérer C.

## Acquisition progressive prévue

Réutiliser les 26 archives de référence vérifiées de B : moteur `0fd59fb43e7c613a619e1eee74c2c8197c44210c`, lots 04/06/12/21 du run `48222169718`, 22 autres lots du run `48218391927`. Le manifeste et les budgets doivent rester identiques.

Acquérir l'inventaire C et chaque archive de lot dès sa publication, vérifier le SHA source, le SHA-256 GitHub, les reçus de membres, les budgets et la chronologie. Ordre de lecture prioritaire :

| Lot | Jeux ciblés |
|---|---|
| 23 | FT09 |
| 19 | KA59 |
| 17 | M0R0 |
| 25 | S5I5 |
| 10 | SS01 |
| 21 | SS04 |
| 05 | SS08 |
| 06 | SS09 |

Poursuivre jusqu'aux 26 lots, puis comparer toutes les commandes, retours publics, positions, résultats et préfixes par niveau ainsi que les états avant/après reset. Les préfixes attendus de FT09 correspondent à 4 / 7 / 14 / 16 / 21 / 13 actions par niveau, 75 au total.

## Stockage et reprise

Répertoire d'acquisition C : `/workspace/scratch/579d2e6ba060/rationale-runs/candidate-c/`.
Référence déjà acquise : `/workspace/scratch/579d2e6ba060/rationale-runs/candidate-b/parts/`.

`scripts/sic-choice-rationale-campaign-extract.mjs PARTS OUT SOURCE_SHA [LOT]` extrait toutes les opérations et toutes les variantes avec clause, faits, preuves préalables et offsets/digests des journaux. Les écritures de gzip, catalogue de variantes et marqueur `complete.json` sont atomiques. Un lot sans marqueur de fin ne doit pas être utilisé pour une revue.

`scripts/sic-choice-rationale-campaign-index.mjs OUT SOURCE_SHA RUN_ID` reconstruit les 109 index par jeu et l'inventaire de toutes les formes à partir des lots complets. Il revérifie les empreintes des extractions et recalcule les compteurs depuis chaque opération. Les groupes sans choix source restent explicitement séparés des véritables variantes de clauses. Le marqueur `indexes-complete.json` distingue un index partiel d'un inventaire 26 lots / 109 jeux.

Les catégories d'affichage sont strictes : `composed_qualified`, `prewritten`, `absent`. Une clause structurée non revue reste séparément `structured_qualification_pending`. Attentes et résultats exigent leur propre revue ; une admission Why ne les qualifie pas. Tout comptage doit préciser le registre et le SHA auxquels il se rapporte.

Ne pas annoncer une qualification complète sans 109 jeux / 708 niveaux terminés, zéro écart inexpliqué, continuité réussie, tous les reçus intègres et toutes les opérations sémantiquement qualifiées. Un hash de forme de clause ne suffit pas.
