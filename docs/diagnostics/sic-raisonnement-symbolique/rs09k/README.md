# RS-09K · Agir quand plusieurs explications restent possibles

[Protocole](PROTOCOLE.md) · [Décisions et tickets](parcours.json) · [Épreuve indépendante](combinaisons.json) · [Preuves](preuves.json) · [Tableau des 28 cohérences et des 32 principes](../rs09j/INVENTAIRE.md)

**P02 devient le onzième calcul partagé.** Il compare les commandes qu’autorise chaque modèle et garde les veto. La navigation et le choix des ressources emploient le [même calcul](../../../../src/sic/inner-voice-continuations.ts). Le [lecteur de cartes](../../../../src/sic/chart-continuations.ts) remplace la comparaison locale de deux premiers chemins. Le [lecteur conditionnel](../../../../src/sic/conditional-choice.ts) vérifie en plus qu’une suite est réalisable en utilisant les seuls retours observables. La comparaison adaptative existait déjà sur ce second terrain.

## Pourquoi un accord peut échouer sur La Réserve

Au L3, [l’observation du geste 5 depuis L1](reserve.json) montre trois compteurs à 0, 0 et 1. Leurs cibles sont 2, 2 et 3. Il reste trois gestes. Deux lois sont encore possibles. Le raisonneur compare les suites sous chacune sans accéder au côté choisi par le jeu.

| Premier bouton | Retour si le compartiment gauche agit | Retour si le compartiment droit agit | Peut-on choisir le deuxième geste ? |
| --- | --- | --- | --- |
| En bas à droite | 0, 1, 2 | 0, 1, 2 | Aucune suite commune. Deux ordres réussissent à gauche, quatre à droite. Les boutons admissibles au deuxième geste sont disjoints. |
| En haut à gauche | 0, 1, 2 | 0, 2, 1 | Le retour distingue les deux lois. Chaque branche possède deux ordres réalisables. |

Le moteur exécute le second choix. Le retour est 0, 2, 1. Le deuxième compteur départage les modèles. Le bouton en haut à droite puis celui en bas à gauche terminent le niveau. Un même premier geste peut donc relever à la fois de **C15** (deux hypothèses recommandent le geste) et de **C13** (elles prédisent des retours différents). Une hypothèse unique ne suffit pas à C15. Deux noms désignant la même fonction sur l’ensemble des commandes observées ne lui donnent aucun appui supplémentaire.

Le retour réel provient du journal public. Les suites du bouton écarté sont des projections recalculées par [énumération indépendante](verifier.mjs). Cette version n’a pas modifié le choix historique de RSRV. Elle en expose les conditions et le contre-exemple.

## Deux lecteurs et trois jeux

| Partie SIC active depuis L1 | Gestes par niveau | Crédits | Total | Opérations P02 à modèles multiples | Gestes accompagnés par C15 |
| --- | --- | ---: | ---: | ---: | ---: |
| Les Relais (RLAI) | 2, 2, 3, 3, 3, 3 | 6 | 16 | 6 | 5 |
| La Réserve (RSRV) | 2, 2, 3, 3, 4, 4 | 6 | 18 | 6 | 5 |
| GMAP | 5, 7, 17, 9, 14, 17 | 6 | 69 | 1 | 0 |

Sur 100 possibilités, 58 sont retenues par les modèles et le contrôle de suite disponible, 41 sont écartées par au moins un modèle et une seule échoue au contrôle supplémentaire de suite. Sur les dix exécutions associées à C15, neuf coïncident avec un départage C13. Sur RSRV L5, les deux modèles autorisent le premier clic avec une même prévision. Le départage C13 vient au geste suivant. Aucune attribution causale de crédit à C15. Les premières grilles des deux jeux ont la même fonction visible de part et d’autre. Sur GMAP au geste 5, deux positions admettent une seule direction commune, la droite. Les chemins emploient une liaison commune. P02 opère sans compter deux preuves indépendantes.

Sur [trois cartes construites](cartes.mjs) et leurs inversions de l’ordre des liens, l’unique direction commune est récupérée. L’ancien calcul perdait le choix dans trois des six présentations. Dans les trois formes, retirer la branche, retirer la commande ou réduire le budget sous la longueur minimale suspend la proposition. Le test se fait à l’entrée du lecteur et vérifie son garde. Le contrôle ne prouve pas une politique de navigation complète après un retour ambigu. Les appuis sont les liaisons distinctes requises par les chemins étudiés. Une carte appartient toujours à une seule scène et les observations ne sont pas statistiquement indépendantes.

## Contrôle exhaustif borné

Trois commandes consommables. Chaque côté d’une commande inverse un ou deux compteurs binaires. Toutes les affectations ordonnées, tous les états initiaux hors but et les budgets de 1 à 3 sont énumérés. [Un second calcul](combinaisons.mjs) regroupe les mondes ayant exactement le même retour. Il vérifie chaque premier geste puis les six ordres fixes, en autorisant l’arrêt dès le but.

| Compteurs | Situations | Premiers gestes examinés | Accord par modèle mais suite inaccessible faute d’information | Situations exigeant une suite adaptative |
| --- | ---: | ---: | ---: | ---: |
| 2 | 6 561 | 19 683 | 288 | 0 |
| 3 | 979 776 | 2 939 328 | 9 000 | 18 720 |

Aucun écart sur les autorisations individuelles, la possibilité d’une politique commune ou le besoin d’adaptation. Cette exhaustivité est limitée au domaine défini. Les compteurs de plus grande capacité, le coût du retour arrière et les stratégies ayant plus de deux lois exigent d’autres témoins.

## Reproduction et limites

Révision moteur `2ceba299969baa0731e7d4d5618e5e11648d8a99`. Chaque partie est lancée une fois avec `scripts/check-sic-chronological.mjs`, option `auto`, un processus, mode `sic active` et les budgets de référence. Les contrôles comparent toutes les commandes, les effets, les empreintes de chaque niveau et celles du parcours aux archives de [06M](../rs06m/README.md). Aucune relance des 111 jeux. Aucun changement du site ou de verbalisation comptabilisé. Une égalité de performance autorise la préférence pour le calcul général.

- `node docs/diagnostics/sic-raisonnement-symbolique/rs09k/verifier.mjs` vérifie les trois parcours conservés, l’exemple RSRV, les variantes et les décomptes.
- Dans le même dossier, `combinaisons.mjs` régénère l’épreuve finie. `archive.mjs` prend le répertoire du catalogue 06M puis le journal local de 09K et son fichier voisin `.sha`. Il reconstruit les observations de RSRV par les commandes déjà enregistrées, sans rappel du solveur.
- Typage, 195 tests ciblés et 27 archives de continuité sur 182 niveaux. Les lecteurs de géométrie et d’effets restent spécialisés. Le calcul de viabilité et son rattachement au geste sont communs.

**Priorité · RS-09L** · C12 avec P21 et P22. Faire dépendre le choix d’un délai, d’une attente ou d’un détour de la fenêtre d’arrivée effectivement démontrée. Comparer les observations d’avance, de retard et les cadences ambiguës. Rechercher le même calcul sur deux lecteurs. Continuer avec la réciprocité, la réversibilité et la compensation.
