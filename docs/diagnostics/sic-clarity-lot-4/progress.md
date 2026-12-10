# SIC · lot 4 · quatrième campagne en cours

[Suivi](pass-4/README.md) · [Point de départ](pass-3/merged/README.md)

Référence de 9 267 propositions, 4 727 admissions. [AS66 et LS19, témoin LS20](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48652801121) sur `545cb239d9068d1d1150166acdb54aedb7213afe`. Les tests locaux de séparation, couverture et poussée réussissent (43). Pour SS02, contrôler que les 35 attentes existent et que la réfutation de A8 identifie la case libérée. [SS02 et SKBN](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653781595) sur `0ed0a93248238c8223bf488c9e68c9f3813ee4ed`. Le lot de 21 jeux et la continuité sont demandés sur la source commune après `7e0fca764d1986a612be6ae0fc290d26d1c8a337`. À LS19 A315, le rejeu initial a signalé un renvoi supplémentaire à A272. Les comparaisons conservent tous les anciens renvois dans l’ordre et inventorient les preuves supplémentaires. Le registre reste inchangé.

# SIC · lot 4 · troisième campagne et synchronisation

[**Bilan et notes des 21 jeux**](pass-3/README.md) · [Validation sur le SHA fusionné](pass-3/merged/README.md) · [Exemples](pass-3/examples.md) · [310 gestes à ouvrir](pass-3/playground.md) · [Remise commune](common-integration.md) · [Journal](history-pass-3.md)

Les [neuf groupes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644056113) sur la branche synchronisée rejouent 21 jeux depuis L1, soit 136 niveaux et 3 882 commandes. Les trois catégories comptent **2 736 Why, 3 642 Check et 2 889 Observed proposés**. Sur 11 646 champs, la revue passe de 7 032 à 9 267 propositions (79,57 %). Les 2 379 autres restent orange. Les signatures de main correspondent toujours à 4 727 admissions pour ce lot. Sur les 930 champs distincts ouverts dans Chromium, 222 sont blancs et 784 sont proposés. Aucune nouvelle admission par le lot 4, aucune fusion vers main ni publication.

## Dernière synchronisation

La campagne partait de `685968d0f89d2753d7ec3e2fede91eea2971ed3a`. La première remise sur `dfe180317f5005bf891e5ac0a1ce306610aceac9` incluait la PR #319. **La PR #320 a rejoint main pendant la vérification finale.** Quatre nouveaux commits ont donc été intégrés au lot 4. La [fusion à deux parents](https://github.com/yannick-fontan-1981/sra-playground/commit/fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2) conserve tous les travaux du lot et le registre de main. [Quatre fichiers communs](pass-3/merged/README.md) ont été rapprochés. Les 113 autres fichiers apportés par main sont repris à l’identique.

La [source validée](https://github.com/yannick-fontan-1981/sra-playground/commit/fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2) est `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`. Main intégré et revérifié à la remise, [`1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Le 2026-12-10 21:15:41 UTC, GitHub indique 49 commits propres et zéro en retard sur main à la tête [`b10f06b67d228cfdaaf2e6401e581325e412f556`](https://github.com/yannick-fontan-1981/sra-playground/commit/b10f06b67d228cfdaaf2e6401e581325e412f556). Cette remise de documentation et de contrôle ajoute un commit. Consulter le [dernier commit du suivi](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4/docs/diagnostics/sic-clarity-lot-4/progress.md) et le [résumé du contrôle GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass3.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) pour son SHA complet. Aucun changement de code du moteur depuis la fusion.

## Tests de la remise

- Sur [`fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`](https://github.com/yannick-fontan-1981/sra-playground/commit/fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2), les 21 jeux gardent commandes, effets physiques, préfixes et budgets. La vérification couvre TypeScript, les producteurs partagés et la grammaire, dont le contrôle de contact sur SC25 L6 A152/46 et A153/47 et le pluriel des interrupteurs. Le rejeu combiné de WA30 consomme 45 670 ms actives au niveau 9 pour 51 000 ms autorisées.
- Les [21 matrices reconstruites](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646471578) concordent avec les nouveaux reçus. Les deux seuls changements depuis les séries individuelles sont les Why de GABA L6 A346/1 et A347/2. L’expérience précédente est identifiée. La décision de répéter la commande après le premier échec reste inexpliquée. Conserver l’hérité orange sur ces deux champs.
- [Continuité native après fusion](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644056455) sur ce même SHA. Les 30 tâches réussissent. Le contrôle retrouve les 27 jeux, 175 niveaux, 8 551 commandes et 4 945 poursuites, ligne par ligne. [Résultat par niveau et durées](pass-3/merged/continuity.json).
- Les [comparaisons initiales](pass-3/index.json), [nouvelles empreintes](pass-3/merged/replays.json), [décisions par catégorie](pass-3/delta.json), [témoins](pass-3/runs.json) et [vérificateur](pass-3/verify.py) sont conservés. Les journaux restent dans les artefacts GitHub.

## Prochaine action exacte

Commencer par **SS02 L1 A6/6 à A9/9**, puis A10/10 à A40/40. Les 35 Check manquants sont tous dans cette première séquence. À A8, comparer le point libéré en (18, 30) au motif en (21, 30). Le retour contredit la prédiction de suivi. A9 doit expliquer la comparaison des contacts avant d’utiliser le retour du nouveau déplacement. Examiner ensuite AS66 L9 A147/1 et A153/7 pour rattacher l’orientation et le franchissement à la bonne pièce, puis LS19 L8 A320/42 pour contrôler le sens de rotation. Ces éléments restent à qualifier.

Les [résultats de la deuxième campagne](second-pass.md), ses [219 repères](playground-pass-2.md) et les [contre-épreuves initiales](series-21/README.md) restent consultables.
