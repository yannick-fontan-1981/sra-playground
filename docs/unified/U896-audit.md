# U896b · Même commande, justification différente

[Gel U896a](U896-protocole.md) · [40 départs](evidence/U896b-general.json.gz) · [31 conditions sur quatre départs](evidence/U896b-cases.json.gz) · [270 niveaux](evidence/U896b-levels.json.gz) · [Rejeu et comparaison des paires](evidence/U896b-observations.json.gz)

## Première mesure

K instruit termine 32/40 en 5 189 gestes et 222/270 niveaux. Les 39 départs autres que MEMO conservent exactement leur trajectoire de [U895b](U895-resultats.md). K à vide termine 15/40 et 119/270 en 4 087 gestes. Aucune perte. Aucune victoire indépendante. Deux cents parcours appariés et 124 parcours ciblés ont été rejoués. K instruit débite 18 039 870 transitions de calcul sur A+B. Sur MEMO, 368 901 transitions et 1 373 tests, pic de 32 branches.

Les commandes de MEMO coïncident toutes avec H et chaque état d’arrivée est identique. Seul le dossier de H contient aussi les défilements. La disparition de l’historique de la collection ramène K à 2/6 et rétablit la première erreur de résultat au geste 23. Le détail du premier écart importe. L’élève antérieur clique en (30, 29) au premier geste, le nouveau en (32, 30). Les 22 premières images suivantes coïncident. Au geste 23, une partie de la figure mène en (50, 27) au lieu de (25, 47). Dans le contrôle qui retire seulement l’antécédent, les 22 premiers clics et leurs retours sont identiques.

## Défaut de représentation établi par l’examinateur

Le contrôle réutilise la segmentation, puis repart des masques en pixels. Il compare 767 paires à taille commune sous quatre rotations sans lire les signatures normalisées du proposant. Les deux relectures retrouvent les 54 correspondances calculées par K. Le professeur et K divergent toutefois sur la nature de cinq liens.

| Critère | H | K au gel |
|---|---:|---:|
| Antécédent provenant d’un membre non choisi | 48 | 44 |
| Antécédent venant de l’élément choisi | 6 | 10 |
| Position et masque de la source communs | 49 sur 54 | 49 sur 54 |
| Même rôle de la source | 50 sur 54 | 50 sur 54 |

Aux gestes 2 à 6, K identifie le contour de l’objet indiqué. H retrouve la figure à l’intérieur. Au geste 2 les deux ont le même rôle. Aux gestes 3 à 6 le contour se déplace depuis l’objet précédemment choisi et le contenu provient d’un autre membre. La fonction de sélection par saillance opère aussi sur ces gestes. Les mêmes résultats et les mêmes décisions ne prouvent donc pas une même reconstruction. Une relation d’inclusion était lue dans le mauvais sens lors de la sélection des éléments du masque.

## Suite et limites

Séparer la fonction d’indication du contenu à identifier. Conserver un contrôle explicite avec la lecture antérieure. Sur une situation construite, déplacer le cadre et le contenu vers deux sites différents. Vérifier la dissociation des deux explications, le refus d’un faux rapprochement et les trajectoires complètes. Reprendre uniquement les mêmes droits et plafonds. Maintenir le dossier antérieur accessible quelle que soit la suite.

```sh
node scripts/unified/transmission/collection-results.mjs
node scripts/unified/transmission/collection-readings.mjs
```
