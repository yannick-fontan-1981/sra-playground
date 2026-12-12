# SS08 · Le premier retour qui contredit le plan

La relecture du [reçu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) et du panneau archivé couvre L6 A334–348. Elle ajoute 12 décisions au premier échantillon. Les propositions de texte et de couleur ci-dessous restent soumises à la nouvelle projection Chromium et au registre signé.

## De la préparation à la révision

A334 déplace l’orange vers la ligne 14, colonne 9. Le violet occupe toujours le contrôle en ligne 14, colonne 14. A335 transfère la marque au violet. A336 est le premier mouvement de cette pièce après la sélection.

Les positions sont indiquées en ligne puis colonne, à partir de 1. Pour le reçu A336, le pas mesuré vaut 3 pixels et la phase vaut (2,2). Les motifs listent les neuf indices de palette de chaque cellule dans l’ordre de lecture. Chaque appui possède le même motif à chacune des sept images.

| A336 | Violet | Cellule (11,16) | Appuis (14,12) et (14,13) |
|---|---|---|---|
| Avant | (14,14) | 777757777 | 777777777 |
| 1 | En transit | 777757777 | 777777777 |
| 2 | En transit | 777757777 | 777777777 |
| 3 | (13,14) | 777757777 | 777777777 |
| 4 | (13,14) | 737737777 | 777777777 |
| 5 | (13,14) | 737737777 | 777777797 |
| 6 | (13,14) | 737737777 | 777979797 |
| 7 et retour | (13,14) | 737737777 | 797979797 |

La pièce orange reste en (14,9). La pose de l’image 3 est correcte. La prévision conserve une charge immobile en (11,16). Cette cellule change à l’image 4, avant les deux appuis. Leur aspect change ensemble dès l’image 5. Ces pixels seuls ne suffisent pas à établir leur fonction. Le contrôle natif rejette la prévision d’ensemble à la fin du geste. Il n’isole pas à lui seul la cause du rejet.

A337 est la première décision révisée. Son fait `refuted_effect` cite le retour A336 en révision 337. La prévision ne compte plus (11,16) parmi les charges. Down remet le violet sur le contrôle. L’image 4 restitue le motif initial de (11,16), puis les images 5 à 7 ceux des appuis. Le contrôle d’ensemble échoue encore.

A338 est la première prévision qui nomme l’ouverture du passage en (11,16). Elle reprend Up. Le tableau final est identique à celui d’A336, empreinte `5d438f90ca62fbb1`, et cette fois le contrôle réussit. Déduire cette ouverture dès A336 introduirait la conclusion trop tôt.

## Décisions de lecture

| Actions | Why | Check | Observed |
|---|---|---|---|
| 336 | Conserver la sortie du contrôle et le but | Conserver les deux appuis et les deux pièces | Proposer la pose, le changement imprévu, les appuis et le rejet |
| 337 | Proposer le retour sur le contrôle pour donner accès aux charges | Proposer les deux positions et le test de réactivation | Garder les déplacements hérités, le seul total de pixels les perd |
| 338 | Garder l’hérité, la traversée est ambiguë | Proposer le premier test du passage et des appuis avec les positions | Proposer la pose datée de l’image 3 et l’orange fixe |
| 339–346 | Garder l’hérité, la logique de contact lointain masque le prochain but | Proposer départ et arrivée du violet avec l’orange fixe | Garder l’hérité, un déplacement de motif ou un décompte perd les pièces |
| 347 | Garder l’hérité qui prévoit la destination de Left | Proposer la source et la cible de la sélection | Proposer la couleur de la marque, son trajet et l’immobilité |
| 348 | Garder l’alignement futur | Proposer le violet maintenu sur son but pendant Left | Garder les deux positions |

Les huit pas A339–346 mènent le violet par (12,14), (12,15), (12,16), (12,17), (13,17), (14,17), (15,17) et (15,18). La marque blanche change de pièce en A347. Le premier déplacement orange vient en A348, vers (14,8).

L’ancienne observation d’A336 nomme les deux positions. L’ancienne composition se limite à 24 pixels. La nouvelle composition ajoute au bilan des positions le témoin décisif et délimite la conclusion. Le Why composé d’A337 attribuait le rejet à l’arrivée de la pièce. La nouvelle proposition indique « Down should move the purple piece onto the marked control at row 14, column 14. The orange piece needs the crossing open to reach both loads. »

Avis provisoire de 3,6/5 si les deux corrections sont rendues. L’enchaînement du premier rejet et du retour sur le contrôle devient lisible. La deuxième réfutation et la portée exacte des deux appuis restent à expliquer. Cette appréciation porte sur un seul niveau.
