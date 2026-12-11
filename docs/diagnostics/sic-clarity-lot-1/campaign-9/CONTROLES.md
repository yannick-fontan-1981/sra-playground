# Contrôles du lot 1 · C9

Le [run 48719996677](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677) qualifie le gel [245e73aa](https://github.com/yannick-fontan-1981/sra-playground/commit/245e73aa0567f86fd004b92bc68e7d5eeeff0eb7). Les huit jobs ont réussi : **499 tests, zéro échec et zéro test ignoré**. Le [vérificateur des archives](verifier-archives.py) rapproche les huit ZIP, leurs empreintes, les comparaisons indépendantes, les registres et les deux parcours complets du viewer. Les reçus détaillés figurent dans [controles.json](controles.json).

## Périmètre et temps

| Ensemble | Temps mural en s | Temps cumulé en s | Pic |
|---|---:|---:|---:|
| 12 lots natifs historiques, 26 exécutions pour 21 jeux | 3082,893 | 2422,627 | 4 |
| Rejeu REGN depuis L1, conservé depuis C6 | 55,737 | 33,072 | 1 |
| Validation C9 sur huit runners | 597,573 | 3359,001 | 8 |

Les horaires de C9 vont de `2026-12-11T05:21:03.7280867Z` à `2026-12-11T05:31:01.3012987Z`. Le temps cumulé inclut l’installation, le recalcul des textes et les vérifications Chromium. Le rejeu supplémentaire du solveur en C9 est de **0 s** : la campagne réutilise les preuves natives. Aucun changement du solveur, des plafonds, des commandes, de l’arbitrage ou des effets physiques.

Les douze manifestes natifs conservent le départ au niveau 1, un seul worker et une exécution en série dans chaque lot. Le rejeu complémentaire REGN, source `c6df899ce9bd9deaae1aee851dd2b9644029526e`, run `48697500425`, artefact `16479318014`, conserve ses deux captures A83–84. Les empreintes du ZIP et de la source concordent. L’audit C8 `16485954246` est vérifié séparément dans [reutilisation-c8.json](reutilisation-c8.json).

## Comparaisons et lecteurs

- Les 21 comparaisons C8 de l’archive historique, de la reconstruction indépendante locale et du nouveau job sont identiques octet par octet. Les 21 comparaisons C9 construites, reconstruites et produites par Actions le sont également. Les dix registres extraits de l’audit C9 concordent avec les fichiers du gel.
- Les 11 661 champs restent approuvés : 11 633 enregistrements complets sont identiques à C8, et 28 sont révisés. Les 81 témoins, les 3 887 triplets et les 1 306 moments décisifs sont conservés.
- Les lecteurs génériques `resource-chain-reading.ts`, `evidence-scope-reading.ts` et `decision-link-reading.ts` sont raccordés par `scripts/sic-lot1-ninth-readers.mjs`. Le chemin projeté est scellé avant commande. Les Why et Check n’utilisent pas le succès futur.
- Les 28 nouveaux tests de lecteurs couvrent les transferts et les observations négatives, ambiguës ou contradictoires. Les trois tests de projection contrôlent les témoins et le reset, les captures REGN et le rejet des correctifs altérés. TypeScript réussit.
- Une ouverture ancienne, antérieure au dépôt courant, ne justifie pas la reprise d’objet. Des totaux de pixels égaux avec une répartition différente ne justifient pas un motif commun. Ces contre-exemples sont rejetés.
- Les 1 146 compositions ordinaires, 10 515 textes préécrits, 217 revalidations, 2 774 concordances potentielles et 7 741 rapprochements nécessaires restent inchangés. Les 13 reproductions et 30 correspondances de circuit conservent 42 textes distincts ; 91 et 2 979 altérations sont rejetées. Aucune migration ni admission supplémentaire.

## Continuité

`npm run test:sic-continuity` réussit localement et dans Actions sur les 26 fichiers originaux du contrat de 27 jeux. Les 175 niveaux conservent 8 551 commandes et 4 945 prolongements, avec un maximum de 16 commandes. Les séries physiques de SS01 restent à 10 pour les caisses, 8 pour les miroirs et 15 pour le positionnement. Les témoins SS03, SS04, DC22 et ETAG concordent. SS04 conserve ses 443 commandes et son reset entre A130 et A131.

## Chromium

Les deux modes parcourent chacun 3 886 commandes, 3 887 opérations et 136 niveaux : 11 661 champs approuvés, 7 774 images, 3 751 raccords internes et 115 changements de niveau. Leurs résultats correspondent à C8. Aucun champ hérité ne remplace un champ approuvé.

Les **602 ancrages**, **1809 champs**, **1206 images** et **106 liens** sont contrôlés dans Chromium. Chacun des sept groupes rejette le correctif altéré. L’ouverture réelle du résumé ordinaire retrouve 256 compositions et 1553 textes préécrits sur l’échantillon, avec zéro champ absent.

| Groupe | Job | Artefact | Ancrages | Champs | Images | Liens |
|---|---|---|---:|---:|---:|---:|
| 1 | [149763792162](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792162) | [16490755798](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16490755798) | 123 | 369 | 246 | 11 |
| 2 | [149763792265](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792265) | [16490770402](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16490770402) | 134 | 405 | 270 | 15 |
| 3 | [149763792190](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792190) | [16489523937](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16489523937) | 48 | 144 | 96 | 15 |
| 4 | [149763792147](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792147) | [16489947064](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16489947064) | 57 | 171 | 114 | 15 |
| 5 | [149763792100](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792100) | [16490516120](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16490516120) | 81 | 243 | 162 | 15 |
| 6 | [149763792703](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792703) | [16489982555](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16489982555) | 96 | 288 | 192 | 15 |
| 7 | [149763792415](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/job/149763792415) | [16489782667](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16489782667) | 63 | 189 | 126 | 20 |
| Total | | | 602 | 1809 | 1206 | 106 |

[Artefact d’audit 16490885027](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48719996677/artifacts/16490885027). Les comparaisons individuelles, les requêtes, les captures et les empreintes restent dans les huit archives.

Le complément local du même gel a vérifié dix ancrages, 33 champs, 22 images et 25 liens, ainsi que le reset et le rejet du correctif altéré. Les captures KEYD A62 et THER A12 ont été inspectées visuellement. Le premier lancement local avait été bloqué par l’absence des dossiers `architecture/` et `videos/` dans le checkout partiel ; leur restauration a suffi. Aucun changement des dépendances. Ce complément est décrit séparément dans [controle-local.json](controle-local.json).

## Synchronisation après qualification

Le relevé final du `2026-12-11 05:33:41 UTC` conserve main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. La [comparaison directe GitHub](https://github.com/yannick-fontan-1981/sra-playground/compare/main...codex/sic-clarity-lot-1) donne **zéro commit de retard** ; main est déjà ancêtre du lot. La synchronisation main vers lot 1 ne nécessite aucune fusion. Les mises à jour de clôture sont documentaires ; le code qualifié reste `245e73aa0567f86fd004b92bc68e7d5eeeff0eb7`.

| Branche | Tête vérifiée |
|---|---|
| `codex/sic-clarity-integration-109` | [`68e774ac756073ea03e71441072f0e1adb42fbdd`](https://github.com/yannick-fontan-1981/sra-playground/commit/68e774ac756073ea03e71441072f0e1adb42fbdd) |
| `codex/sic-clarity-lot-2` | [`69491465ac3511f0f5d14b43fdd1098a4f01bf69`](https://github.com/yannick-fontan-1981/sra-playground/commit/69491465ac3511f0f5d14b43fdd1098a4f01bf69) |
| `codex/sic-clarity-lot-3` | [`24ee05c75c12c0fdc3f15999854f06bc2d73f3cf`](https://github.com/yannick-fontan-1981/sra-playground/commit/24ee05c75c12c0fdc3f15999854f06bc2d73f3cf) |
| `codex/sic-clarity-lot-4` | [`d74f659ae1e18bb2f40b314f3fff7dafbfd32ed0`](https://github.com/yannick-fontan-1981/sra-playground/commit/d74f659ae1e18bb2f40b314f3fff7dafbfd32ed0) |
| `codex/sic-clarity-lot-5` | [`fe48882abacf72fed9b34939049522afc14bfc0b`](https://github.com/yannick-fontan-1981/sra-playground/commit/fe48882abacf72fed9b34939049522afc14bfc0b) |
| `main` | [`1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) |

Le [relevé final](synchronisation-finale.json) contrôle producteurs, grammaires, catalogues et signatures. Aucun delta de catalogue des autres lots ne touche les 21 jeux du lot 1. Les 219 positions de SS07 restent toutes divergentes entre les lots 2 et 5. Les nouveaux lecteurs du lot 2 et ses consommateurs communs `measured-observation.ts`, `observed-highlight.ts` et `resolution-explanation-migration.ts` ne sont pas intégrés dans main. Leur effet devra être contrôlé au moment d’une intégration future ; la seule absence de conflit de signature ne suffirait pas.

La campagne ne fusionne pas le lot 1 dans main et ne publie pas le site.
