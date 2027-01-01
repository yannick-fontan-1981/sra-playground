# U829b · Quand une hypothèse écarte la bonne question

[Protocole](U829-protocole.md) · [Matrice](evidence/U829b-converse.json.gz) · [Objectifs avant action](evidence/U829b-goals.json.gz) · [Synthèse des bras natifs](U828-synthese.md)

**Résultat sur C déjà exposé.** Quand plusieurs signes peuvent avoir la même conséquence, imposer qu'elle permette de retrouver une origine unique peut éliminer une expérience utile avant même de l'essayer. Relâcher cette préférence pendant l'invention de la question explique les 16 gains principaux. La changer uniquement lors du choix d'un but réalisable ne donne aucun de ces gains. La possibilité d'inverser une commande reste disponible. Aucune conclusion de victoire indépendante, d'apprentissage durable ou d'augmentation du nombre de jeux natifs.

## Deux décisions et deux façons de compter le travail

Un point exige les deux vues d'une structure sous une même loi. Une structure robuste les réussit sous chacune des cinq lois. Les 400 parcours principaux sont appariés depuis la même observation initiale. Le budget est de 32 commandes. Toutes les limites internes restent en vigueur.

| Préférence relâchée | Avec élimination par coût | Structures robustes | Gestes | Calcul des possibilités apparié | Structures robustes | Gestes |
|---|---:|---:|---:|---:|---:|---:|
| Aucune | 181/200 | 32/40 | 5 356 | 163/200 | 29/40 | 4 732 |
| Question seulement | **197/200** | 38/40 | 4 518 | **176/200** | 33/40 | 4 312 |
| But seulement | 181/200 | 32/40 | 5 360 | 163/200 | 29/40 | 4 732 |
| Les deux | 197/200 | 38/40 | 4 518 | 176/200 | 33/40 | 4 312 |

Interaction nulle sur les scores dans les deux régimes. En présence des bornes de coût, 181 cas sont toujours réussis, 3 toujours manqués et 16 gagnés exactement quand la question change de règle. Les 16 viennent des structures où des effets convergent. Avec calcul apparié, les nombres respectifs sont 163, 24 et 13. Aucune perte sur ces 200 paires dans les deux comparaisons. Les groupes se recouvrent, il serait faux d'ajouter les gains.

Avec bornes, le passage du témoin au changement de question seul ramène les développements cumulés de 1 595 314 à 733 414, les arêtes de 37 639 326 à 31 813 264 et les sondes de 1 844 à 1 704. Le p95 de calcul passe de 17,41 à 17,78 ms sur cette série. Les temps dépendent de la concurrence et de la machine. Avec appariement, les deux bras effectuent les mêmes opérations de formation des possibilités sur les 3 710 lectures communes mesurées, dont les 60 premières commandes différentes. Aucune de ces 60 décisions complètes ne coûte exactement la même chose après la formation de la question.

## Rattacher une décision au premier changement réel

Un second enregistrement de 3 200 parcours retrouve toutes les empreintes de décisions et tous les débits des huit bras factoriels. L'examinateur relit la trace de la décision après réception, sans entrée supplémentaire pour l'agent. Il distingue le nombre de possibilités, la question, la preuve d'affectation, la destination immédiate retenue (foyer, valeur visée, positions encore à modifier) et la commande. Il s'arrête à la première commande différente incluse. Une absence d'affectation explicite ne compte pas comme un but construit.

* **Question seule.** Avec les bornes, 70 parcours sur 400 changent la liste des positions à interroger, puis la commande. Dans 40 parcours c'est le même tour. Dans les 30 autres la commande change un ou deux tours après. Aucun but réalisable déjà installé ne change sur les préfixes communs. Avec calcul apparié, 60 écarts, 30 immédiats et 30 décalés.
* **But seul.** Avec bornes, huit parcours changent le nombre d'affectations retenues. Deux changent l'objectif et le geste, sur les deux vues du même problème. Aucun gain. Avec calcul apparié, deux différences de nombre, aucune d'objectif ni de geste. Retirer les deux préférences fournit les mêmes commandes que retirer seulement la première sur les 792 parcours par bras.

**Exemple favorable.** Structure 24, effet retardé. La préférence initiale conduit à interroger les sites 4, 7, 8 et 9. La nouvelle hypothèse vise 4 et 6. Commande 4 au lieu de 3 dès le premier tour. Le témoin s'arrête après 14 gestes par épuisement des mesures. L'autre obtient le crédit en 20 gestes. Avec calcul apparié, 3 822 développements, 7 352 arêtes de mise en correspondance, 138 analyses, 176 évaluations et 88 vérifications supplémentaires de chaque côté. La décision entière coûte 24 104 contre 24 095 arêtes.

**Exemple défavorable.** Structure 27, loi de même sens, changement de préférence sur le but seulement. Le nombre d'affectations diverge à 20, l'objectif au tour 27. Sur la même position 7, l'une des options vise un point et l'autre une ligne de trois points. Le geste change au tour 29, 4 au lieu de 1 dans la vue horizontale. Les deux échouent, l'une au plafond de 32 gestes, l'autre après 30. Relâcher la contrainte lors de l'enquête réussit en 11 gestes.

## Contrôles et une régression à conserver

Sur l'ensemble des 792 épisodes par bras, le calcul direct équipé des mêmes inférences retrouve les commandes du modèle. Le réessai simple retrouve celles des 400 parcours principaux. Il faut donc attribuer le résultat à la politique de sélection des questions, sans avantage démontré de l'atlas sur ce direct.

| Épreuve supplémentaire | Précédent | Deux préférences relâchées | Réessai simple |
|---|---:|---:|---:|
| Borne de déplacement | 28/40 | 32/40 | 32/40 |
| Borne et réponse parfois différée | 21/40 | 24/40 | **29/40** |
| Délai prolongé | 0/40 | 0/40 | 0/40 |
| Unités composées, trois lois | 24/24 | 24/24 | 24/24 |

Sous borne et délai, quatre gains et **une perte**. Structure 28, le témoin termine en 31 gestes. Les deux autres épuisent les mesures après 24. Le réessai simple réussit cinq paires supplémentaires face au modèle sur cette épreuve. Les 48 paires figées ne donnent aucun crédit et les quatre paires à lectures rivales ne reçoivent aucune commande.

La réussite demandée par le banc principal n'exige que la conséquence directe. L'expérience suivante doit opposer, sur des images initiales identiques, une règle qui exige également l'unicité inverse. Une hypothèse de retour doit pouvoir être rétablie quand un échec la rend plausible. Conserver le droit de différer si les observations sont insuffisantes. Pas de modification par défaut.

## Reproduction et limites

Code gelé [4505bd960](https://github.com/yannick-fontan-1981/sra-playground/commit/4505bd960b0e39a573ef38e389001534befc2568), Node 24. Reproduction des parcours sur la copie détachée propre par la commande du protocole, répertoire initialement absent. 7 920 épisodes, 87 076 gestes revérifiés, 1 584 témoins reproduits. Les temps de machine varient. Sur la révision des preuves, depuis la racine, les deux premières commandes vérifient les archives et la dernière exerce 33 tests. Pour fabriquer les archives dans un espace vierge, fournir au premier script `../u-lab/U829-matrix docs/unified/evidence/U829b-converse.json.gz` et au second `write`. La relecture active doit être faite sur la même empreinte de calcul que le gel.

```sh
node --max-old-space-size=4096 scripts/unified/converse-results.mjs
node --max-old-space-size=3072 scripts/unified/converse-goals.mjs
node --test --test-concurrency=2 tests/unified/converse-results.test.mjs tests/unified/converse-study.test.mjs tests/unified/competitive-evidence.test.mjs tests/unified/price-results.test.mjs tests/unified/term-deficits.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/compound-unit.test.mjs tests/unified/common-term-readings.test.mjs
```

Empreintes des deux rapports `2310a4e1b3f80579c1af0f9394dcaa60659684a2b62f1b799c52af7e62783fcb` et `cb4b350ae28f302e070ccef23eab7ce2f6e3092afb75faba8f30d958a6016f3e`. Les comparaisons sont circonscrites à C exposé. Aucun droit ou réglage de D, du témoin U447z ou du pilote intact n'a changé.