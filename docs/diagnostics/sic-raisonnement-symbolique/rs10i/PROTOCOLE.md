# RS-10I · Garder un appui tant que l’accès en dépend

## Premier écart avant modification

Le lecteur de transport dans un champ interdit de déplacer tout poids placé sur une marque pendant certaines recherches locales. Les [questions de dépendance au retour](../rs10g/BILAN.md) de l’autre lecteur ne constituent pas la justification de cette interdiction.

Avant de modifier la décision, [enlever cette seule interdiction](sans-garde.mjs) au SHA `9227879881c9b6ab411499c54360aca290e5d740`. Sur SS05 L1 depuis le départ natif, le [plan du geste 19](avant.json) a alors 15 mouvements au lieu de 13. Les images de départ coïncident jusqu’au geste 23 inclus. Nouveau déplacement au geste 23, perte du poids sur la commande au geste 24 et fermeture concomitante du passage. Aucun crédit dans les 44 gestes autorisés. La référence 10G est à 36. [Reconstruction](avant.mjs) à partir des retours publics.

## Question à traiter

C08 présume la dépendance quand la commande et une ouverture distincte présentent le même indice. À la révision 2 la marque et son accent distinguent deux commandes de même contour. Au troisième geste, le poids arrive sur une marque et un passage s’ouvre. Un seul état commun ne prouve ni la nécessité ni la durée de ce lien.

C25 présume une perte possible lorsque l’effet et le support sont en place, le lien est visible et une action atteignable libérerait le contrôle. Autoriser aussi l’hypothèse de maintien. Réutiliser le calcul de 10H entre les deux lecteurs. P15 doit rechercher un accès en l’absence de l’effet puis lorsqu’il reste disponible. Limiter l’interdiction au risque réellement documenté. La projection de la scène peut omettre des mouvements encore inconnus. Écarter une dépendance exclusive s’il existe un contournement, si la sortie reste inaccessible dans les deux cas, si le dernier usage est passé ou si un maintien après retrait est documenté. Une simple permutation de porteur ne prouve aucune continuité. Séparer mesure, projection et tentative exécutée.

## Contrôles prévus

- Retrouver le trajet du moteur de référence et le premier choix modifié si le lien de C25 manque. Distinguer le refus local de déplacer une ressource et l’effet physique d’un retrait. Refuser toute lecture d’une autre scène.
- Changer les rôles, les marques, la géométrie et les commandes. Inclure un indice ambigu, une contradiction et un chemin de contournement. Comparer la recherche générique à une vérification directe informée.
- Vérifier les huit niveaux SS05 depuis L1 sur le moteur natif, les transferts, le typage et la continuité. Examiner SS11 pour une relève. Ne pas compter une répétition identique comme un transfert. Le coût et les limites seront rattachés à chaque version.
