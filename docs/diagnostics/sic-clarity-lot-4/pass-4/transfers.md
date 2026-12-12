# Choix, transferts et enchaînements

Point de départ [511876cc](https://github.com/yannick-fontan-1981/sra-playground/commit/511876cc726bd03807c99f30cf3fd466e884e31b). Les [matrices précédentes](../pass-3/README.md) contiennent 1 273 gestes sur ces onze jeux. Le tableau donne une appréciation des changements à confronter aux reçus du [bilan de campagne](README.md). Les notes reprennent les cinq axes à poids égal. Aucun automatisme de couleur ne découle de cette appréciation.

## Préparation et contacts

- **SKBN**. Pour une marche de plusieurs pas, le premier mouvement indique le départ et la case suivante avant de décrire la position de poussée. À L5 A89, le joueur gagne la colonne 5 et les caisses restent fixes. À A90, il devrait occuper la colonne 4 tandis que le bloc gagnerait la colonne 3. Le Check ajoute « Check whether all 3 marks are occupied after the push. » uniquement si ce dépôt doit achever la couverture. « SIC completed level 5. » ne permet pas de le vérifier. Conserver l’hérité pour ce retour et pour l’animation finale A109.
- **SERI**. Là où le texte indiquait seulement « 1 of 3 options fits the pattern », le producteur peut désormais dire quelle option contredit la couleur ou la forme de quelle carte. Le test déplacé à trois options oppose « The first option from the left does not match the color of the second card » à la troisième, incompatible par la forme. La loi retenue, son rang témoin et l’accord de la carte choisie sont nécessaires. À A18, comparer les couches séparément. Une autre règle pourrait convenir à une carte écartée. À A29, une rotation non cyclique ne donne aucun motif d’exclusion par elle-même. A54 est un essai en (47, 55). À la place de « The effect of Click … is unknown », le Why interroge le changement local ou distant, puis donne la comparaison et le départage. Proposer ce Why si le retour était inconnu, les deux commandes localisées et le départage explicite. Aucun choix exploratoire ne prouve l’incompatibilité d’une carte. Ne pas promouvoir un Observed sur un simple total de pixels modifiés.
- **GARE**. À A39, l’alignement en (35, 34) est l’effet attendu du déplacement actuel. L’horizon de deux gestes reste mesuré depuis A39, comme celui de quatre. Les réceptions de A44–47 suivent la même convention. À A52, le prochain déplacement groupe les bras en (20, 29) et (35, 39) et leurs réceptions. A53 garde les deux départs et les deux arrivées de l’opération en cours. A54 conserve la livraison à (40, 44). Garder les transferts en chaîne et les dégagements de créneau séparés. Le résumé du mouvement suivant reste insuffisant pour identifier chaque charge. Conserver les décisions de couleur précédentes.
- **SC25**. A152 distingue le joueur en ligne 5, l’objet en ligne 4 et la case libre en ligne 3, colonne 9. Une seule possibilité ne justifie pas une comparaison de longueurs. A153 rattache le progrès antérieur à la destination projetée. « The actor reached the matching mark » attribuait une observation non établie. Le verbe « should move » garde le geste actuel hypothétique. Proposer les deux Why seulement si leurs repères respectifs et l’essai demeurent explicites. Garder les deux Check. Ni un motif déplacé ni le passage au niveau suivant ne certifient la double arrivée.

## Symboles, contrôles et appuis

- **CRAF**. A7 puis A9. Le Check réunit le remplissage de la demande et la disparition du contour, puis demande séparément si le jeu progresse. Garder le résultat officiel sans fabriquer d’image après la soumission.
- **S5I5**. A26 puis A42. Après « the brown mark at pixel (17, 38) », « this brown mark » évite une seconde localisation. La cible (53, 32), la projection immédiate (20, 38) et la fin sans cet appui (50, 32) restent distinctes à A26. Certains Why demeurent longs.
- **FOGW**. A136–138. Une route de 16 commandes et son premier pas sont deux prévisions différentes. Lorsqu’il reste plusieurs déplacements et que le départ est établi, montrer la case suivante avant de demander quel badge changerait sur l’appui. Le retour au départ fait disparaître le changement antérieur en (25, 58). Ne pas étendre cette réfutation à toute traversée.

## Séquences et transfert

- **MIND**. A92–93. La longue énumération des positions dans le Why devient « The selected trial begins with pink, red, pink, and blue ». Le Check conserve chaque emplacement. L’orange projeté à A92 ne devient un élément de la suite soumise qu’à A93. Les bornes après rejet restent des prévisions.
- **ZIPP**. A24–25. Distinguer l’ancien clic du nouvel indicateur. Pour le tracé, réunir la visite unique et l’arrivée finale dans une même consigne. L’extrémité demeure hypothétique tant qu’elle n’est pas établie. Les exclusions par voisin restent denses.
- **HANO**. A42–44. La condition de largeur suffit à motiver la pose. Le texte évite de répéter l’adresse du support déjà repéré et la mention abstraite « to preserve the order of the widths ». Il explique toujours que la pièce de 11 pixels reçoit celle de 7 et que le transfert suivant découvre celle de 19. Le décompte du plan reste répétitif.
- **PORT**. A61–62. Distinguer l’arrivée antérieure en (17, 37) du repère actuel en (17, 9), puis nommer la pièce dont la position est à vérifier. Une arrivée ne suffit pas à garantir la stabilité des autres pièces.

Ces deux dernières séries conservent les décisions de la troisième passe, sous réserve du rejeu. Les modifications n’autorisent aucune nouvelle admission à elles seules.

## Appréciations proposées sur cinq

| Jeu | Clarté | Fidélité | Enchaînement | Preuves | Couverture conservée | Avant → après |
|---|---:|---:|---:|---:|---:|---:|
| SKBN | 4,1 | 4,5 | 4,2 | 4,1 | 5 | 4,3 → 4,4 |
| SERI | 4,1 | 4,1 | 4,2 | 4,6 | 5 | 4,3 → 4,4 |
| GARE | 3,9 | 4,0 | 4,3 | 4,5 | 5 | 4,3 → 4,3 |
| SC25 | 4,0 | 4,2 | 4,1 | 4,3 | 5 | 4,3 → 4,3 |
| CRAF | 4,1 | 4,5 | 4,3 | 4,5 | 5 | 4,5 → 4,5 |
| S5I5 | 4,3 | 4,5 | 4,2 | 4,4 | 5 | 4,5 → 4,5 |
| FOGW | 4,2 | 4,5 | 4,6 | 4,5 | 5 | 4,5 → 4,6 |
| MIND | 4,3 | 4,5 | 4,5 | 4,5 | 5 | 4,5 → 4,6 |
| ZIPP | 4,1 | 4,5 | 4,5 | 4,5 | 5 | 4,5 → 4,5 |
| HANO | 4,2 | 5 | 4,5 | 4,5 | 5 | 4,6 → 4,6 |
| PORT | 4,5 | 4,5 | 4,6 | 4,6 | 5 | 4,6 → 4,6 |

Contrôle local après combinaison des producteurs. Les 193 tests des 24 fichiers ci-dessous passent, y compris les quatre nouvelles contre-épreuves. La couverture retenue dans ce tableau suppose le maintien des moments complets de la troisième passe.

```bash
node --experimental-strip-types --test --test-concurrency=1 tests/sic-{ordered-support-clarity,feedback-trial-clarity,lot4-series07-clarity,reception-requests,gauge-turn-clarity,symbol-contribution-phase,symbol-contribution-clarity,choice-prepared-rationale,choice-family-rationales,witnessed-preview-transfer,lot4-groups,lot4-transfer-pass4,ordered-feedback-transfer,preview-placement-clarity,trace-forced-clarity,lot4-indicators-pass4,measured-return-rationale,transport-occupation-clarity,choice-input-rationale,choice-prepared-physical-rationale,rail-transfer-clarity,choice-rail-transfer-rationale,visual-pattern-rank,framed-and-rail-return}.test.ts
```

Prochaine lecture ciblée sur GARE A52–53. Vérifier quelles charges on peut suivre sans ambiguïté entre les deux déplacements avant de raccourcir davantage les indications des bras.
