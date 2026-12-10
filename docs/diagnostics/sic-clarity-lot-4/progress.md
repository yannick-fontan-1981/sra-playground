# SIC — point de reprise du lot 4

Branche `codex/sic-clarity-lot-4` issue de la PR #318 `966661d1`. [Index](review-index.json) · [Actions Playground](playground-actions.md) · [Cas communs](common-integration.md).

**20 revues intégrales sur 21**, 3339 actions relues et 10017 champs. 1674 Why, 2033 Check et 19 Observed proposés en blanc. Aucune activation commune. Les 17 raisons encore absentes des priorités sont GARE A1–16 et PIPE A13.

## Derniers résultats vérifiés

[Série 12](series-12/README.md) au SHA `0cbd3acde3adbd5c27c9aea7407f348d7f6c3b32`. 26 tests et 521 gestes, quatre contrôles F réussis. [PORT](series-12/PORT-review-0cbd3acd.md) A27 distingue la liaison mesurée de l’inverse attendu. [SC25](series-12/SC25-full-0cbd3acd.md) A71 retrouve l’autre encoche en (5, 45), neuf déplacements contre sept. 4,0/5 sur chacun des deux jeux entiers. S5I5 passe de 3,6 sur le reçu 12 à 4,0 sur le reçu 14, sur les 252 gestes.

[Série 13](series-13/README.md) sur F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. AS66, LS19, SKBN et SS02 relus sur 1 148 actions avec les preuves archivées. Tous les champs conservent leur repli orange. Sur SKBN A28 le texte perd la caisse poussée de (3, 3) à (3, 4) et sa destination (2, 5). La cause du problème au début d’AS66 A127 est visible dès la fin d’A126.

[Série 14](series-14/README.md) sur `39bb2c629a198fc8a1d2b2d4c1c1e800e1d3c96b`. Typage, 70 tests et les 865 gestes vérifiés depuis L1. Le Check de S5I5 A214 vise un pixel visible et la révision de WA30 A452 distingue la position attendue du retour précédent.

**Prochaine action** — vérifier les attentes WA30 A379–380, le témoin de transport A387 réutilisé à A403, le bras coloré de S5I5 A219 et les demandes de FOGW A73–93 en série 15. Réunir les deux fichiers de tests distincts pour CN04 et PORT en série 16.

## Paliers antérieurs

[Série 11](series-11/README.md) sur `6568ecba`. Typage et 101 tests réussis. Les 654 gestes des 18 niveaux sont identiques à F sur les quatre contrôles. En GABA A357 l'ordre de livrer le groupe est remplacé par la séparation de la tuile, le blocage de Down et le détour Left. CRAF A91 nomme la recette à deux verts. ZIPP A1 indique la liaison à droite qui exclut le voisin du dessous. Les preuves et les décisions par champ sont dans les matrices.

| Revue complète | Source | Note sur 5 | Why / Check / Observed proposés |
|---|---|---:|---:|
| [HPDL](series-09/HPDL-native-review-10fd60d6.md) | 10fd60d6 | 3,8 | 35 / 38 / 0 |
| [HANO](series-10/HANO-review-a60842f2.md) | a60842f2 | 4,0 | 60 / 60 / 0 |
| [MIND](series-10/MIND-full-a60842f2.md) | a60842f2 | 4,2 | 93 / 93 / 0 |
| [GABA](series-11/GABA-6568ecba.md) | 6568ecba | 3,9 | 219 / 447 / 2 |
| [CRAF](series-11/CRAF-full-6568ecba.md) | 6568ecba | 4,2 | 106 / 106 / 0 |
| [ZIPP](series-11/ZIPP-native-review-6568ecba.md) | 6568ecba | 4,0 | 100 / 100 / 0 |

[Série 10](series-10/README.md) · [Série 09](series-09/README.md) · [Série 08](series-08/README.md) · [Bilan antérieur sur d34b1d49](delivery.md). Les notes antérieures restent attribuées à leur propre source.

## Contrôle de compilation de la série 15

[Premier passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48558635527) sur `f304b755e6915636d358b07d5baf6ad636a49b73`. Les 110 tests passent. TypeScript a refusé l’association de plusieurs demandes de FOGW, car le type inféré de la liste excluait la liaison logique. Aucun rejeu ni résultat éditorial crédité. Le nouveau gel précise le type Clause et ajoute les tests d’attente et de portage. Prochaine action — vérifier le nouveau reçu depuis L1 et les coordonnées de la reprise WA30 A88–95, les 54 attentes et le Check du premier mouvement chargé A4.

Le [rejeu 15b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559107195) est rattaché à `e09ef02afc05fd5d1d4b2817136d5da0c77a8ef0`. En parallèle, la série 16 restaure les 12 tests privés CN04 masqués par une collision de noms en série 12 et place les 3 tests PORT inchangés dans un fichier distinct. Les 18 tests des deux fichiers passent en local. Prochaine action — rapprocher les deux reçus, vérifier notamment la cellule exclusive de CN04 A93 et son coin supérieur gauche au milieu du chevauchement.

## Série 15 vérifiée

[Reçu et preuves](series-15/README.md) au SHA `e09ef02afc05fd5d1d4b2817136d5da0c77a8ef0`. 112 tests, 1 038 gestes et 23 niveaux depuis L1. Trace, effets, préfixes et budgets identiques à F. S5I5 A219 situe le bras bleu mobile et WA30 A380 signale la dernière attente. S5I5 atteint 4,1/5 sur 252 actions et FOGW 4,2/5 sur 173. Les 173 Observed de FOGW restent orange.

**Prochaine action** — lire le reçu de CN04 sur `ff6c10c2c608c22e34ee54207ff3cfa46998e1a8`. Puis vérifier en série 17 sur `df61125cbbc05a50ab896a0842747e6c99190f7e` le porteur distant WA30 A81, le bord attendu à A558 et les coûts de 24, 27 et 28 commandes à A487. Le premier geste retenu reste identique.
 
## Série 16 vérifiée

[CN04](series-16/README.md) au SHA `ff6c10c2c608c22e34ee54207ff3cfa46998e1a8`, 18 tests, 240 actions identiques sur les quatre contrôles. À A93, la case de la colonne 17 distingue la pièce avant la mesure du déplacement du coin. Note de 3,7/5 sur tout le jeu. [GRIL A40–43](gril/selector-40-43.md) a été revu sur le reçu initial, avec les témoins A29, A32 et A35 retrouvés et contrôlés. Aucune nouvelle admission.

**Prochaine action** — contrôler le [reçu WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199) au SHA `df61125cbbc05a50ab896a0842747e6c99190f7e` puis ouvrir A81, A487 et les attentes de position de A558.
