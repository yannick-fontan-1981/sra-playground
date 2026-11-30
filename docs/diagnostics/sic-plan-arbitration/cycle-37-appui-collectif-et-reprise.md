# Cycle 37 — Appui collectif et reprise après un changement de salle

SIC gagne six nouvelles arènes synthétiques à trois ou quatre acteurs. Le même appui y déplace plusieurs partenaires, qui doivent tous quitter leur case d’arrivée temporaire avant que le contrôleur revienne sur son but. Le groupe se retrouve dans une chambre commune. Les arènes font varier le nombre de relais, les orientations, les palettes et les rôles sur les noyaux d’origine SS16, SS17, SS19, SS22, SS23 et SS25. Le banc instancie ses propres cartes. Aucun des niveaux officiels SS10–SS25 n’a été chargé ou joué.

Le lot est scellé avant l’exécution de SIC. Pour chaque arène, le banc vérifie d’abord que le côté efficace déplace tous les partenaires et que l’autre côté les laisse au départ. Il vérifie aussi l’effet d’un relâchement après le passage d’un seul partenaire. Le retour réel ramène le ou les partenaires encore dans le dispositif. [Scellement et contrôles physiques](cycle-37-scellement-appuis-collectifs.json)

| Variante native | Victoires | Résultat observé |
| --- | ---: | --- |
| Moteur du cycle 36 | 0/6 | Trois arrivées collectives suivies d’un relâchement prématuré. Aucun contact efficace dans les trois autres cas. |
| Reprise collective seule | 3/6 | Les trois arrivées collectives sont consommées. |
| Reprise collective et sondage des commandes | 6/6 | Le contact utile intervient entre les gestes 5 et 9. Les victoires prennent 14 à 21 gestes. |

Le moteur mesure le déplacement et l’occupation de la plaque dans le même retour. Il recherche une affectation unique des sorties observées au groupe. Si cette affectation est ambiguë, cette reprise s’abstient. Une affectation reconnue lie chaque étape à la position du contrôleur et des autres acteurs. Sur les six traces gagnantes, le contrôleur reste en place jusqu’à ce que tous aient atteint leur sortie. Les cas isolés comprennent plusieurs essais où le premier côté essayé n’a aucun effet sur le groupe.

## Deux salles dans une même session

Quatre parcours reprennent une arène du lot puis chargent une seconde arène synthétique avec une géométrie réfléchie, un autre graphe de relais et la commande efficace inversée. Le banc reprend la même session native après la pause de fin de niveau. Il conserve un budget total de 80 opérations et un plafond de 70 secondes actives par salle pour les deux versions comparées.

La première version gagne la salle 1 et reste bloquée en salle 2 dans les quatre parcours. Les quatre secondes salles sont pourtant résolues à froid. Un diagnostic sur les pixels du premier geste de la salle 2 montre une lecture partielle qui ne retrouve qu’un acteur. Le moteur avait vérifié plusieurs rôles dans la salle précédente.

Le correctif reconnaît le groupe complet lorsque la silhouette et les cadres de piston sont visibles, puis confronte ces acteurs au groupe déjà vérifié. Il conserve alors les commandes apprises et réévalue les passages d’après les nouveaux retours. Les quatre parcours terminent les deux salles, en **28, 28, 41 et 35 gestes**. Le premier geste en salle 2 utilise le déplacement déjà appris. La salle 2 prend dans chaque cas un geste de moins qu’à froid. [Reçus natifs appariés](cycle-37-recu-appuis-collectifs.json)

Les prises de commande et leurs effets sont bornés aux éléments effectivement mesurés. La suite de tableaux officiels, les liaisons inconnues au-delà de cette famille et les budgets des 128 niveaux restent à relier aux stratégies apprises. Les campagnes de continuité protégées tournent encore sur le cycle 36 et la version du cycle 37 précédant le correctif de changement de salle. Les quatre contrôles ciblés après ce correctif, dont les deux disparitions et retours d’un rôle, ainsi que TypeScript ont passé. Aucun changement n’est intégré à la branche principale.

## Reproduction

```sh
node scripts/measure-sic-shared-held-arrivals.mjs seal scellement.json
node scripts/measure-sic-shared-held-arrivals.mjs native salle.json scellement.json quartet25-aura
node scripts/measure-sic-shared-held-arrivals.mjs course parcours.json scellement.json quartet25-aura
node scripts/measure-sic-shared-held-arrivals.mjs cold salle-seule.json scellement.json quartet25-aura
```
