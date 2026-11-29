# Preuves du cycle P14 causal

Code qualifié : `b60df8f1c3d19de7f18245522e7129b07ffd5873`.
Base : `a4c62cc70ea41f1046983212e0ae4e61c54a7927`.
Le [bilan](../sic-p14-causal-bilan.md) explique les résultats et leurs limites.

## Provenance

- `development/` : agrégat des sept lots de la CI [46208680772](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46208680772), avec corpus et traces complets, certificats, premiers écarts, ablations et variantes d’invariance.
- `native/` : les quatre artefacts base/candidat × EVAS/G50T du même workflow. Les journaux ont seulement été compressés pour l’archivage Git, avec un en-tête gzip déterministe. Leurs contenus décompressés conservent les empreintes des manifestes d’origine.
- `validation/` : sortie des 67 tests ciblés et SHA de leur source dans la CI.
- `workflow.json` : résultat et intervalles des 13 jobs, utilisés pour le temps mural et la concurrence.
- `correction/renewal.json` : rejeu local complémentaire de la fixture de régression déjà testée dans la CI, avec les deux suites exécutées depuis le même préfixe.
- `correction/bounded-measurements.json` : préfixes du candidat dans deux diagnostics, recherche de mesure depuis ces préfixes et propositions hors budget marquées non exécutées.
- `derived-analysis.json` : exemples d’ablation et premiers échecs extraits des traces CI, plus trois expériences prescrites de discrimination exécutées localement dans les deux mondes. Ces dernières ne sont pas des décisions autonomes du candidat.
- `inventory.json` : taille et SHA-256 de chaque fichier de preuve, hors inventaire lui-même.

Les expériences locales complémentaires n’entrent pas dans les comptes autonomes ni dans les durées de la campagne CI. Aucun résultat simulé n’est compté comme victoire native. Aucune réserve externe n’est utilisée.

## Lecture

```sh
gzip -dc docs/diagnostics/sic-p14-causal-evidence/development/corpus.jsonl.gz
gzip -dc docs/diagnostics/sic-p14-causal-evidence/development/results.jsonl.gz
```

Le manifeste de développement porte les empreintes des archives compressées. Les manifestes natifs portent celles des contenus originaux, avant compression. Les chemins absolus présents dans ces derniers désignent les répertoires des runners d’origine ; les fichiers correspondants sont ici conservés dans le même sous-répertoire que leur manifeste.

La reproduction du générateur, des politiques, de l’oracle et des ablations utilise les commandes du bilan. Le test `tests/sic-p14-causal-model.test.mjs` reproduit notamment la correction FIFO avant/après. Les commandes et retours complets des contrôles prescrits sont conservés pour permettre leur rejeu avec `environment.step` ; leurs coûts incluent le préfixe préalable.
