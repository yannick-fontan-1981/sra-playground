# Observed · comparaison des résultats physiques

**110 avis favorables sur 290 actions parcourues.** La [liste individuelle](observed-comparisons.json) lie chaque avis à un geste et à deux observations. Elle contient l’anglais hérité, l’anglais recomposé et la raison de l’avis. Les 180 autres actions ne reçoivent aucun avis de ce dossier. Les avis concernent uniquement Observed. Une différence de texte, de critère ou de preuve sur la campagne commune impose de suspendre l’avis correspondant.

## Sources et périmètre

| Jeu | Reçu chronologique réutilisé | Source de ce reçu | Paires relues |
|---|---|---|---:|
| R11L | [Série 17, 97 actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475/artifacts/16406863294) | `4373f85f21e7e3b9359c5aad32abb1598c49d92a` | 73 |
| UPST | [Série 17, 72 actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475/artifacts/16406863294) | `4373f85f21e7e3b9359c5aad32abb1598c49d92a` | 1 |
| CATR | [Série 18, 121 actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206/artifacts/16406359189) | `cb1edceabd04ab5cf431d932367d3a9a02271fd6` | 36 |

La projection utilise le [lecteur de la source commune](https://github.com/yannick-fontan-1981/sra-playground/blob/fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5/src/sic/located-return.ts) `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. Les contrôles ont confirmé les objets Git du lecteur, du dispatch, de la grammaire et du composeur. Le numéro de session reste celui du reçu relu. Les avis ne suffisent ni à certifier une exécution ultérieure ni à établir la couleur affichée.

## Arbitrages de lecture

Le [premier essai](../sic-clarity-lot-2/common-candidates/observed-priority/review.md) laissait plusieurs questions. Le [contrôle physique](../sic-clarity-lot-2/common-candidates/observed-priority/native-verification.md) vérifie les positions et le moment où elles sont connues. Voici les raisons pour lesquelles les comparaisons actuelles passent.

### R11L · lire L4 A41 à A44

- **A42, un refus.** L’hérité donnait le centre attendu, puis « SIC rules out this marker placement and searches for another. » Le lecteur devait retrouver le placement en remontant au clic. Le résultat indique « The expected pattern of colors did not appear at pixel (33, 56). The piece remained at pixel (47, 45). SIC excluded the placement of the marker at pixel (20, 59) from the next search. » Le centre testé, la pièce restée en place et l’essai écarté ont des adresses distinctes. Le verdict est négatif et le producteur a effectivement exclu ce placement. La prochaine décision conserve cette exclusion.
- **A43, une sélection.** L’hérité situait le marqueur et disait que les pièces centrales restaient en place. Le premier essai parlait ensuite d’une « selected piece ». Le résultat commun dit « The marker at pixel (47, 53) became active. The central piece at pixel (47, 45) and 2 other pieces stayed in place. » Il nomme la seule chose activée et situe la pièce que le lecteur vient de voir. Les 41 sélections ont une correspondance exacte du marqueur et de l’ensemble des centres fixes. Dans 33 cas, il y a une autre pièce. Dans huit, il y en a deux.
- **A44, le déplacement suivant.** « The piece moved to the projected center of its linked markers. » conservait la relation mais omettait les deux trajets. Le premier essai avait perdu le lien avec les marqueurs. Le résultat actuel donne « The active marker moved from pixel (47, 53) to pixel (4, 51). The piece moved from pixel (47, 45) to the predicted center of its linked markers at pixel (25, 44). » Les 31 mouvements reprennent les deux trajets et le centre vérifié. Une prise de couleur ou un changement de niveau suit un autre chemin de preuve.

**Contre-épreuves.** Donner au refus un verdict positif, retirer un centre fixe de la sélection ou associer au déplacement la preuve de la sélection fait échouer le lecteur.

### UPST · L3 A28

L’hérité situe la porte et la réserve puis mentionne « 1 additional compartment where a targeted piece was seen before the click ». L’anglais actuel conserve l’accès à une salle de plus et précise « The earlier observation showed 2 targeted pieces in this compartment. The red piece moved from pixel (32, 35) to pixel (46, 35). » L’ouverture en (50, 35) et la réserve passée de neuf à huit tours restent explicites. Le rouge s’arrête avant la porte. Aucun contact immédiat n’est annoncé. La mesure porte sur le gain du réseau de passages suivi par SIC. Son étendue absolue n’est pas revendiquée.

**Contre-épreuve.** Ajouter une deuxième salle à la mesure de l’accès rend la phrase indisponible.

### CATR · L4 A44–46, L5 A49–50, A52–55 et A111

L’hérité « The selected control reversed the arrangement of the two samples » suggère une permutation. Sur les 36 retours concernés, chaque couleur garde son côté. Les centres se rapprochent dans 16 cas et s’écartent dans 20. La phrase indique le contrôle, les couleurs, l’axe, la séparation avant et après, le nombre de pièces parvenues aux positions prévues et le nombre de cadres suivis occupés. Quand les deux échantillons sont décalés sur l’autre axe, la mesure reste celle de l’axe indiqué.

- **A111.** « The control at pixel (11, 48) increased the horizontal separation between the blue sample and the orange sample. The spacing changed from 5 pixels to 11 pixels. 2 pieces reached their predicted positions. 5 of 7 tracked frames were occupied. » Le bleu reste à gauche, l’orange à droite.
- **A44, A45 et A49.** Check fixe le nombre de cadres connus avant de cliquer. Observed mesure le résultat pour ces mêmes « tracked frames ». Un cadre supplémentaire est reconnu au retour. La décision suivante le nomme. Les comptes de 1 sur 5, 2 sur 6 et 2 sur 4 suivent les seules cibles disponibles au départ. Les identités de chaque cadre sont contrôlées, au-delà de la concordance des dénominateurs.
- **A52, A55, A58, A61, A64, A67, A74 et A106.** Tous les cadres suivis sont occupés. L’hérité s’arrêtait au décompte. La phrase « The counter of the level did not advance » ajoute le résultat officiel qui empêche de conclure à tort que le niveau est terminé. Elle ne suppose aucune règle cachée.

**Contre-épreuves.** Permuter deux cadres inoccupés en conservant le même compte, ou échanger les couleurs des échantillons du retour, invalide l’explication.

## Contrôle reproductible

À la racine du dépôt sous Node 24, décompresser les deux artefacts dans deux dossiers séparés. `SERIES17` et `SERIES18` désignent les dossiers contenant report.json.

```sh
node docs/diagnostics/sic-clarity-integration-109/check-observed.mjs "$SERIES17" "$SERIES18"
node --test tests/sic-integrated-returns.test.mjs
```

Le [comparateur](check-observed.mjs) a reproduit 110 textes exacts. Il vérifie pour chacun les empreintes complètes des deux plateaux, la décision, l’unique événement publié au moment du geste, le résultat du lecteur, le rendu et l’hérité de la même action. Il rejette **770 variantes** comprenant une preuve absente, une preuve empruntée au geste suivant, une référence antérieure ou ultérieure intervertie, un verdict inversé, une autre famille et un autre schéma.

La [suite native](../../../tests/sic-integrated-returns.test.mjs) comporte six tests sur 28 gestes conservés, dont un retour initialement indisponible. Les 19 schémas y sont représentés. Elle éprouve aussi la première translation GRIL A57 avant l’élimination de deux arrangements A58, la trame de victoire PIPE A84, l’absence de preuve immédiate CASC A2 et le numéro d’image compté à partir de 1 pour VC33 A192. Ces témoins supplémentaires ne reçoivent aucun avis éditorial de ce dossier.
