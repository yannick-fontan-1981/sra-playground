# Campagne 9 · premières vérifications

La tête d74f659a contient main, avec 139 commits d’avance. La branche commune reste à 68e774ac. La comparaison porte sur les admissions installées sur main. Les quatre fichiers sont identiques sur la branche du lot. Les dix empreintes SHA-256 des archives du run 48712242669 correspondent au [manifeste](../pass-8/artifacts.json). Le [contrôle](preflight.py) relie les décisions à leur certificat, à la couleur Chromium et au [diagnostic signé de P8](../pass-8/orange-audit.json).

| Première perte | Why | Check | Observed | Total | Même texte entre P7 et P8 |
|---|---:|---:|---:|---:|---:|
| Jusqu’à P7 | 847 | 958 | 12 | 1 817 | 1 811 |
| P8 | 59 | 59 | 0 | 118 | 71 |

Sur WA30, 54 changements du contrôle attendu invalident 54 Why inchangés et 54 Check, dont 12 phrases inchangées. Les quatre changements du choix de SC25 et celui de MIND invalident aussi les cinq Check associés, sans changement de leur texte. Les positions historiques restent certifiées, y compris les six textes qui ont encore changé en P8. Aucune signature installée. Le recalcul distingue les deux périodes sans compter deux fois un même champ.

## Gel commun

Les séries du [suivi](../progress.md) ont abouti à [a6be06c8](https://github.com/yannick-fontan-1981/sra-playground/commit/a6be06c85be40ba108a79012b4ace676c2a197ef). La préparation a conservé les dix groupes historiques, les 143 plafonds et les 554 décisions déjà relues. Vingt-deux décisions supplémentaires portent le contrôle à 576, plus les renvois. La continuité utilise la même source. Les séries locales partagent des tests et ne s’additionnent pas.

Le checkout sélectif a demandé la restauration de quelques corpus de tests et des modules Sinking Star. Après l’arrêt du premier contrôle TypeScript par manque de mémoire, la commande avec un plafond de tas de 3 000 Mio réussit. Les 473 tests locaux réussissent aussi. Les assertions de vocabulaire des transferts, du détour et de l’observation antérieure ont été revues en gardant leurs conditions et leurs positions.

À LS19, un premier regroupement des recharges touchait aussi LS20 A20–32. Le regroupement retenu exige trois prévisions, un plafond commun, un ordre strict et au moins une hausse répétée. Les 393 Why du témoin sont inchangés dans la comparaison locale.

Le contrôle local d’A381 sur les images de WA30 A338 puis A371–381 retrouve les douze commandes et les références vers A338 et A327. Ce contrôle ne remplace pas le parcours depuis L1. À MIND, les douze premières décisions suivant une soumission rejetée ont été confrontées aux marques. A13 et A37 illustrent les limites du calcul initial sur une seule règle.

## Vérification des pertes de blanc par substitution

Les sept groupes nécessaires du run 48704722495 et les dix de 48712242669 sont relus avec leurs empreintes ZIP. Le [recalcul hors production](preflight-context.mjs) retrouve exactement les 1 935 positions classées dans P8, avant de tester les 118 pertes récentes. Il remplace seulement les éléments modifiés du choix, puis vérifie le témoin positif en remettant aussi la phrase et la clause précédentes. Les références de session sont normalisées comme pour la signature.

| Sous-ensemble P8 | Contexte antérieur suffisant | Ancienne clause également requise |
|---|---:|---:|
| WA30 Why | 54 | 0 |
| WA30 Check | 0 | 54 |
| SC25 Why | 0 | 4 |
| SC25 Check | 4 | 0 |
| MIND Why | 0 | 1 |
| MIND Check | 1 | 0 |

Sur les 71 phrases inchangées, 59 relèvent du seul contexte et 12 Check de WA30 sont identiques à la lecture malgré une clause modifiée. Les 47 phrases restantes ont aussi changé. Les [positions précises](preflight-context.json) ne sont pas des admissions. Dans le groupe des 1 817 pertes plus anciennes, les six nouveaux changements de phrase portent sur quatre Check de WA30 et un Why de chacun des jeux GABA et CRAF.

## Premier écart du gel

Le [premier groupe WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076762/job/149994187344) a terminé huit niveaux et 61 gestes de L9. Le contrôle s’arrête à 51 001 ms pour un budget de 51 000 ms. Les 608 commandes et leurs images initiales et finales correspondent au préfixe de P8. La [fiche d’écart](first-attempt.json) conserve les empreintes du ZIP et du préfixe. Celui-ci est la concaténation des listes JSON compactes de numéro, commande et images avant et après, avec un saut de ligne final par geste.

Les neuf autres groupes du même gel ont réussi. LS20 conserve les trois formulations de chacun de ses 393 gestes. Un contrôle local des clauses des vingt autres jeux retrouve 8 412 propositions, dont 76 nouvelles. Il reste à contrôler les preuves liées dans les journaux natifs. Seul le groupe WA30 a été relancé depuis L1, sur le SHA a6be06c8 avec les mêmes limites. Le manifeste de qualification exige exactement une archive réussie par groupe et exclut la tentative incomplète.

## Clôture des parcours

Le [second passage de WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076762/job/150003307198) termine 613 gestes sur le même SHA. Le dernier niveau utilise 66 des 80 gestes et 41 351 des 51 000 ms actives. La comparaison de Chromium vérifie la cible et l’image après le clic dans A381 vers l’action 327 du niveau 6. Les neuf autres groupes proviennent du premier passage. Les fenêtres de travail conservent leurs identifiants originaux.

Les 161 textes modifiés concernent 131 gestes. Les nouveaux champs retenus se répartissent entre AS66, WA30, SS02, LS19, GARE, GRIL et ZIPP. Les reformulations de TICT, PORT, GABA et MIND concernent des positions déjà retenues. Les 914 décisions décisives restent couvertes avec leurs preuves, indépendamment de la couleur. Les Why de plus de 500 caractères passent de 201 à 179, dont 18 de moins sur LS19, trois sur GARE et un sur GABA.

## Clôture sur a6be06c8

La [qualification 48792545541](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48792545541) relie les 10 026 champs sans refus. L’archive et les 21 paquets concordent. L’audit des deux générations ne trouve ni gain ni perte de blanc.

La [continuité 48788076679](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788076679) réussit ses 30 tâches. Les empreintes des 28 ZIP ont été contrôlées. Les 26 manifestes de cohortes couvrent les 27 parcours, avec 175 lignes identiques à P8. Deux archives complémentaires conservent les parcours complets de SS08 et SS09.

Après validation, la [synchronisation](sync.json) depuis main ne change aucun fichier. L’écart est de zéro commit en retard. Les deux workflows de qualification et de contrôle documentaire sont les seules différences hors diagnostic depuis le gel. Les versions des autres lots restent sur leurs propres branches.
