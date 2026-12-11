# Campagne 8 · premières vérifications

Sur la branche codex/sic-clarity-lot-4, le gel [377db73c](https://github.com/yannick-fontan-1981/sra-playground/commit/377db73cc40d3ef2453fdffbfd3014ff302cc47e) regroupe la production et les contrôles. Les changements suivants concernent la restitution des preuves.

## Affichage hérité

L’[audit de départ](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48709003184) vérifie séparément les 1 347 pertes anciennes et les 470 nouvelles. Les deux ensembles sont disjoints. Les 9 762 certificats de la campagne 7 sont conservés dans leur dossier. Leurs signatures sont comparées au registre par position, indépendamment du verdict sur les deux autres champs du même geste.

| Époque | Why | Check | Observed | Total |
|---|---:|---:|---:|---:|
| Jusqu’à P6 | 612 | 723 | 12 | 1 347 |
| P7 | 235 | 235 | 0 | 470 |

Sur les 235 gestes de P7, 160 concernent CN04, 61 SC25, 13 S5I5 et un CRAF. La clause du Why change à chaque fois. Le lecteur voit une différence de texte dans 212 cas. Dans les 23 autres, la structure a changé sans effet sur la phrase. À CN04 A39 et A52 le Check demande toujours d’observer le changement d’apparence de la pièce sans déplacement. La signature inclut aussi le choix auquel cette question se rapporte. La substitution hors production de l’ancienne clause du choix retrouve les 235 signatures Check. Le contrôle n’installe aucune signature.

## Critères de lecture

- Le Why doit donner une raison de choisir ce geste maintenant. Une égalité de coût autorise un départage, sans prouver une supériorité.
- Le Check localise le changement attendu et laisse la possibilité d’une contradiction.
- L’Observed distingue la mesure, la conséquence pour le plan et les questions qui restent ouvertes. Une arrivée ne prouve pas à elle seule le contrôle ou la réception.
- Les couleurs restent celles du navigateur. Chaque ajout exige une phrase plus utile que l’hérité, une preuve publique liée et une clause vérifiable. La note garde cinq axes séparés.

[Échantillon des 219 priorités](priorities.json) · [554 gestes dans Chromium](focus.json) · [143 budgets](budgets.json)

## Deux sources successives

- [377db73c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48710004527). L’[inventaire du premier essai](first-attempt.json) conserve les neuf groupes terminés et le premier écart. Le [groupe WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48710004527/job/149730965871) retrouve les huit premiers niveaux puis s’arrête à la limite de temps du niveau 9. Le journal contient 608 couples d’images complets, puis la commande Down à A609. La comparaison des observations retrouve le préfixe de P7. La continuité de cette source a été remplacée en cours d’exécution. Aucun résultat de cette source ne complète les groupes du gel suivant.
- [3351226e](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48712053364). Les douze contrôles ciblés font partie des 356 tests réussis. À AS66 A21, le reçu associé au mouvement temporel utilise `observed_return_contradicts_timing_forecast`. Le contrôle natif compare le seul rectangle identifié à l’arrêt prévu. Le texte peut préciser quel arrêt a échoué. Il ne permet pas d’attribuer cet écart à l’obstacle. À MIND, la borne reste disponible une action de plus pour l’explication de la soumission. Si les cases visibles ou les indices ne correspondent plus, elle disparaît du Why.
- [e0c97021](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48712242669). Les dix groupes repartent de L1. La [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48712242631) utilise la même source. Les limites, la sélection des 554 décisions et le témoin restent inchangés.
