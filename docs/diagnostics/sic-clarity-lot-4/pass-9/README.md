# SIC · lot 4 · campagne 9

**10 026 propositions certifiées sur 11 646 champs, dont 84 ajouts et aucun retrait.** Les 21 jeux terminent les mêmes 136 niveaux en 3 882 gestes depuis L1. AS66 progresse de 4,2 à 4,3 et GARE de 4,4 à 4,5. Les dix-neuf autres notes sont maintenues.

[Relecture et réserves](review.md) · [Exemples](examples.md) · [Couleurs](playground.md) · [Preuves](admissions.md) · [Journal](journal.md) · [Suivi](../progress.md)

| Champ | P8 qualifié | P9 qualifié | Ajout | Réservé P9 | Blanc | Orange affiché |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 991 | 3 028 | 37 | 854 | 754 | 3 128 |
| Check | 3 773 | 3 775 | 2 | 107 | 982 | 2 900 |
| Observed | 3 178 | 3 223 | 45 | 659 | 3 | 3 879 |
| Total | 9 942 | 10 026 | 84 | 1 620 | 1 739 | 9 907 |

Les [21 notes](review.md) évaluent séparément clarté, fidélité, enchaînement, preuves et couverture décisive. Seul ce dernier axe découle mécaniquement des journaux. Les quatre premiers sont des appréciations éditoriales, sans étude auprès de joueurs. Les [comparaisons](examples.md) rapprochent l’hérité, P8 et P9 pour 601 décisions. Le texte effectivement affiché est vérifié dans le navigateur.

## Changements utiles au lecteur

Les 161 reformulations portent sur 131 gestes. Elles concernent 83 Why, trois Check et 75 Observed. La sélection ajoute 37 Why, deux Check et 45 Observed. Les Why de plus de 500 caractères passent de 201 à 179.

- **AS66 A19 et A83.** Le premier pas est localisé sur l’image 3. À A19, la descente de (10,40) à (10,44) précède un arrêt en (10,36). À A83 le carré magenta va de (35,36) à (38,36). Les contacts de A39, A47, A53 et A59 laissent le niveau ouvert. A60 termine le niveau après la jonction visible à l’image 6. L’entrée reste incertaine.
- **WA30 A74–80 et A381.** Les sept retours sont plus courts que l’hérité et gardent le doute sur le contrôle. À A381 Chromium suit le renvoi vers le retrait de A327 au niveau 6. A338 documente un contact au niveau 6. La disparition à A381 appartient au niveau 7.
- **SS02 et LS19.** Les deux silhouettes, les deux blocs et l’appui de (27,21) restent distingués à A376–377. Sur LS19 A82–95, chaque Why perd 124 caractères. La prochaine station, le coût de la route et les trois recharges restent séparés.
- **GARE et GRIL.** Les Why de GARE A32–33 placent l’arrivée avant les relais. La comparaison de A51 distingue une case de deux à bilan égal. Le Check hérité est préférable. GRIL A47 oppose neuf exclusions prévues à cinq pour une commande.
- **GABA, TICT, PORT et ZIPP.** Le retour ajoute le comptage indépendant sur les deux images. GABA A357 conserve l’égalité à neuf gestes et le coût complet de 91.
- **MIND.** Vingt-quatre Why précisent la portée du calcul initial sur une règle. Les 16 et 62 réponses compatibles à A13 et A37 viennent de dix et douze lectures possibles. Le contrôle et le résultat de la soumission restent séparés du décompte suivant.

Les [21 fiches](review.md) précisent aussi les réserves de chaque jeu. Les mesures de SC25, SKBN, SERI, PIPE, HPDL, CN04, CRAF, S5I5, FOGW et HANO n’ont pas entraîné de changement de sélection.

## Affichage et preuves

Chromium affiche 1 739 champs blancs et 9 907 orange. Parmi les orange, 8 287 propositions sont certifiées en attente de la revue commune et 1 620 champs gardent la préférence éditoriale pour l’hérité. Les quatre registres d’admission correspondent à main. Le lot ne change aucun statut d’admission.

Les 118 pertes de P8 et les 1 817 antérieures sont disjointes et restent orange. Parmi les 71 nouvelles phrases de P8 à texte identique, 59 signatures se retrouvent en remettant le contexte précédent hors production. Les 12 autres demandent aussi la clause antérieure. [Vérification détaillée](journal.md). P9 ne crée aucune perte et ne rétablit aucun blanc.

Les [certificats](certificates/) protègent les 9 942 positions précédentes avec les mêmes empreintes des observations publiques. Les signatures se répartissent en 9 711 identiques et 231 renouvelées. Les 84 nouveaux champs passent le même contrôle. Aucun refus. Le [manifeste](artifacts.json) lie les paquets à leurs archives.

## Parcours et continuité sur une source commune

Le gel [a6be06c8](https://github.com/yannick-fontan-1981/sra-playground/commit/a6be06c85be40ba108a79012b4ace676c2a197ef) porte l’ensemble des changements de production.

Le [contrôle des archives](collect.py) exige dix groupes complets d’une même source. Les 21 jeux finissent 136 niveaux en 3 882 gestes. LS20 conserve sept niveaux, 393 gestes et 1 179 textes identiques à P8. Les 143 plafonds d’origine, les préfixes, les commandes et les effets physiques concordent. Chaque parcours commence en L1 avec un seul processus de jeu. Les 473 tests ciblés sont comptés une seule fois. Les contrôles TypeScript réussissent dans les dix groupes.

| Contrôle | Preuve |
|---|---|
| Parcours, tests et Chromium | [48788076762](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076762), [dix archives](artifacts.json), [reçus](receipts.json), [plafonds](limits.json) |
| Lecture dans Chromium | 576 décisions et neuf renvois, 585 visites, 1 755 champs ciblés et 1 741 images. Vérification complète des 11 646 textes et couleurs |
| Qualification | [48792545541](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48792545541), archive 16525533225, 10 026 certificats, zéro refus |
| Continuité | [48788076679](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076679), 30 tâches, 872 contrats, 175 lignes sur 27 parcours, 8 551 commandes et 4 945 poursuites. [Comptages](continuity.json) et [archives](continuity-artifacts.json) |
| Intégrité | [Dernier contrôle de la tête documentaire](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass9.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) |

Le [premier groupe WA30](first-attempt.json) s’arrête au plafond de temps après 608 gestes, sans écart de commande ni d’image sur le préfixe. Le [seul groupe relancé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076762/job/150003307198) termine L9 en 41 351 ms actives sur 51 000. Son premier passage incomplet est exclu des certificats. La marge de temps reste variable selon l’exécuteur.

Les [durées](timings.json) couvrent 30 min 21 s entre la première tâche et la fin des validations sur le gel, avec un pic de 13 tâches. Les dix groupes retenus représentent 58 min 41 s de travail cumulé, avec un pic de huit groupes. Le temps actif des parcours est de 19 min 12 s. En comptant aussi l’essai interrompu, les groupes totalisent 66 min 04 s, avec un pic de neuf groupes. Le dernier contrôle de remise prolonge le temps mural jusqu’à sa propre vérification.

## Synchronisation depuis main

Le [contrôle après validation](sync.json) retrouve main [1e48ce6c](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) déjà inclus. Aucun retard. Depuis le gel, seuls les diagnostics du lot et les deux workflows de qualification et d’intégrité ont changé. Les 12 285 signatures hors lot sont préservées. Aucune fusion vers main ni publication du site.

## Campagne 10

Reprendre les 1 935 pertes en distinguant toujours les deux périodes. Comparer le Check de GARE A51, la correspondance de AS66 A126–127, le premier appui de SS02 et les doubles recharges de LS19. Sur WA30 vérifier en priorité le temps de L9 et conserver les références des niveaux précédents. Continuer les 21 jeux selon la [relecture](review.md).
