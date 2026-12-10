# SIC · lot 4 · état de reprise

**Après fusion de la PR #320.** [Les neuf groupes sur la source combinée](pass-3/merged/README.md) ont réussi. Les 3 882 gestes et 310 ouvertures distinctes concordent. GABA L6 A346/1 et A347/2 gagnent le rappel de Up, mais la seconde tentative reste inexpliquée. Les deux raisons restent orange. Vérifier les 21 matrices reconstruites et le rapprochement final de continuité sur `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`.

**Mise à jour de main · PR #320.** La tête distante a avancé de quatre commits au dernier contrôle. L’état de synchronisation ci-dessous est historique. Intégration de `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` sur `dfe180317f5005bf891e5ac0a1ce306610aceac9`. Quatre fichiers communs rapprochés, tous les autres fichiers de main repris par leur empreinte Git, y compris les registres. Recontrôler les 21 parcours et la continuité sur cette source combinée. Les résultats éditoriaux restent attachés à leurs sources précédentes jusqu’à cette comparaison.

[**Bilan de la troisième campagne**](pass-3/README.md) · [Lecture des 21 jeux](pass-3/review.md) · [310 gestes dans Playground](pass-3/playground.md) · [Avant et après](pass-3/examples.md) · [Remise commune](common-integration.md) · [Journal](history-pass-3.md)

Branche `codex/sic-clarity-lot-4`. Départ `685968d0f89d2753d7ec3e2fede91eea2971ed3a`. Les 21 jeux ont été rejoués depuis L1, soit 136 niveaux et 3 882 commandes. Sur 11 646 champs, la revue propose 2 736 Why, 3 642 Check et 2 889 Observed. Le total passe de 7 032 à **9 267** (79,57 %). Il reste 2 379 champs orange. La projection privée 382 en admet 4 727. Dans les builds contrôlés, 222 champs sont blancs sur les 930 ouverts une fois chacun. Le registre de production n’a pas changé.

## Synchronisation vérifiée

La comparaison du 2026-12-10 20:42:48 UTC donne [`7478138f2982176d478f6eb3f3468525b45c17a1`](https://github.com/yannick-fontan-1981/sra-playground/commit/7478138f2982176d478f6eb3f3468525b45c17a1) face à [main `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`](https://github.com/yannick-fontan-1981/sra-playground/commit/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65), 46 commits en avance et zéro en retard avant cette remise. La PR [#319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) reste la dernière intégration. La [#320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) est ouverte. Aucun nouveau commit de main à intégrer, aucun conflit ni fusion de synchronisation. Le dernier commit de remise contient uniquement les documents et leur vérification. Son SHA exact est celui de la [révision de ce fichier](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4/docs/diagnostics/sic-clarity-lot-4/progress.md) et figure dans le résumé du [contrôle de remise](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass3.yml?query=branch%3Acodex%2Fsic-clarity-lot-4).

Aucune fusion vers main ni publication. À la reprise, comparer à nouveau les têtes distantes et relire les [raccords communs](common-integration.md) avant de toucher une famille partagée.

## Derniers contrôles de la deuxième passe de la deuxième passe

- Dernier code vérifié [`e80fcf39bcfdd0e734c670d9c0bf31547b832eef`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155). S5I5 L2 A26/13 et A42/29 distinguent l’endroit où se trouve le repère et celui où il finirait si l’appui était omis. 62 formulations révisées sans changer les commandes.
- [Vérification des 21 matrices](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642295843) sur `6b36d4bb86d86144e9d445bab7417cfd5c18aa80`. Les 3 571 candidats modifiés conservent les 11 646 champs hérités à titre de comparaison. Les préfixes, budgets et effets publics sont identiques. Les [séries](pass-3/series.md) décrivent le dépassement initial de WA30 puis son rejeu complet dans les limites initiales.
- [Continuité native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634426908) sur `7547af271f0dcc508281d49bc7989208fb01a94f`. 30 tâches réussies, 27 jeux, 175 niveaux, 8 551 commandes et 4 945 poursuites. [Rapprochement après S5I5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642296604) sur les mêmes reçus. Les 175 lignes concordent.
- [Index](pass-3/index.json), [ajouts par catégorie](pass-3/delta.json), [témoins](pass-3/runs.json), [continuité par niveau](pass-3/continuity.json) et [vérificateur](pass-3/verify.py). Les journaux détaillés restent dans les artefacts GitHub.

## Point de départ de la troisième passe

Commencer par **SS02 L1 A6/6 à A9/9**, puis A10/10 à A40/40. Les 35 Check manquants sont tous dans cette première séquence. À A8, comparer le point libéré en (18, 30) au motif en (21, 30). Le retour contredit la prédiction de suivi. A9 doit expliquer la comparaison des contacts avant d’utiliser le retour du nouveau déplacement. Examiner ensuite AS66 L9 A147/1 et A153/7 pour rattacher l’orientation et le franchissement à la bonne pièce, puis LS19 L8 A320/42 pour contrôler le sens de rotation. Ces éléments restent à qualifier.

Les [résultats de la deuxième campagne](second-pass.md), ses [219 repères](playground-pass-2.md) et les [contre-épreuves initiales](series-21/README.md) restent consultables.
