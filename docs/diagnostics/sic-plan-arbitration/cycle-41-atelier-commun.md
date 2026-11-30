# Cycle 41 — Deux charges et une chambre commune

Le [contrôle précédent](cycle-38-continuite-de-la-matiere.md#ce-que-ces-arènes-imposent) avait trouvé un raccourci dans les six arènes de réutilisation. Le guerrier pouvait remplacer la caisse sur le premier appui. Les nouvelles arènes utilisent un premier circuit à deux entrées simultanées. La caisse et le contrôleur occupent les deux cases au moment du passage. Chaque variante se termine dans une chambre commune, que le contrôleur peut rejoindre après l'arrivée du partenaire.

## Trois paires causales

La porte, le piston et la plateforme ont chacun deux départs synthétiques qui ne diffèrent que par le site relié au second circuit. Dans le premier, le même objet doit changer de rôle après le passage. Dans le second, l'autre charge peut être amenée à la seconde commande plus tôt. Les six cartes ont un fond connecté de 33 cases hors murs et partagent une géométrie après miroir. Cette géométrie ne coïncide avec aucun des 128 plans archivés, même après translation, rotation ou miroir. La différence contrôlée porte donc sur le raisonnement lié au second circuit. La diversité de géométries de ce lot est volontairement faible.

Le [scellement](cycle-41-scellement-atelier-commun.json) énumère le graphe des actions physiques avec les noyaux de règles des deux familles. Hors miroir, l'orientation de l'acteur et l'indication d'un geste refusé sont écartées de la clé physique. Les recherches où la solution disparaît ont épuisé les graphes filtrés. Les minima physiques servent à qualifier les mondes, indépendamment des résultats de SIC depuis les pixels.

| Passage et charge | Minimum physique | Avec arrivée interdite tant que la première caisse est en appui | Second circuit activé avant l'arrivée au milieu | Première caisse jamais poussée au-delà du premier appui |
| --- | ---: | ---: | ---: | ---: |
| Porte, même charge | 35 | Aucune voie | Aucune voie | Aucune voie |
| Porte, charges distinctes | 33 | Aucune voie | 35 | 33 |
| Piston, même charge | 31 | Aucune voie | Aucune voie | Aucune voie |
| Piston, charges distinctes | 29 | Aucune voie | 33 | 29 |
| Plateforme, même charge | 32 | Aucune voie | Aucune voie | Aucune voie |
| Plateforme, charges distinctes | 30 | Aucune voie | 34 | 30 |

## Rejeu SIC depuis les pixels

Le moteur expérimental de la traversée sous poids `6e9fd832` dispose de 80 opérations et de 70 secondes actives par départ. Undo et reset sont disponibles dans les mêmes conditions. Les six rejeux atteignent leur résultat par victoire ou épuisement des gestes. Aucun ne déclenche de récupération.

| Passage | Même charge | Charges distinctes |
| --- | ---: | ---: |
| Porte | **Gagné en 78** | **Gagné en 58** |
| Piston | 80 gestes, arrêt | **Gagné en 59** |
| Plateforme | 80 gestes, arrêt | 80 gestes, arrêt |

Sur la porte à charge unique, SIC ouvre le premier passage au geste 26, amène le partenaire au milieu au 29, puis déplace la charge sur la seconde commande au 44. La référence `dfa30589` ouvre aussi le premier passage au 26, libère l'appui au 31 et épuise les 80 opérations. Sur la porte à charges distinctes, les deux moteurs gagnent en 58. Le moteur expérimental prépare la seconde charge au 14, atteint le milieu au 29 et garde la première charge en place quand l'autre est consommée. Il prépare également la seconde charge tôt dans la victoire au piston. [Reçus des huit départs](cycle-41-recu-atelier-commun.json)

Le piston à caisse unique mesure le premier appui au 26, le perd au 31 et active la seconde commande au 34. Le partenaire n'a jamais atteint le milieu. Les deux variantes de plateforme détectent le premier appui au 9 et le perdent dès le 10. Les prochaines qualifications devront distinguer la traversée d'une porte, l'arrivée produite par un piston et le sol rendu praticable par une plateforme. Chacune doit rester liée aux appuis effectivement observés tant que le partenaire en dépend.

Ces résultats étendent le banc d'obligations physiques et attestent un transfert ciblé sur la porte à caisse unique. Le moteur n'a pas changé dans ce lot. Aucun niveau officiel SS10–SS25 n'a été ouvert ou joué. La couverture complète des 128 enchaînements reste à établir.

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs seal-shared-twins atelier.json
node scripts/measure-sic-staged-loads.mjs audit-necessity controle.json atelier.json
node scripts/measure-sic-staged-loads.mjs native rejeu.json atelier.json shared-door-same 6e9fd83259b56b1a74445ac700ff31bb72338588
```
