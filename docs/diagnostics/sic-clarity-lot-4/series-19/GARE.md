# GARE · deuxième lecture des retours

## Vérifications

Les 56 gestes sont relus de L1 à L6 dans l'ordre, avec trois comparaisons distinctes par geste. La référence intégrée vient du [rejeu des cinq lots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) et de [l'extraction des textes affichés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988). Les 168 champs y conservent « Prewritten explanation ». Les [preuves historiques](../gare/review-ed3accf7.md) servent au contrôle des déplacements. Les propositions ci-dessous restent éditoriales. Aucun changement de couleur en production.

Le [rejeu natif de `a6c98319b45392a6d1a211f9e7feab9b589e70af`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609286466) part de L1 avec un seul worker. Les 72 tests ciblés de la série des trois jeux et le typage passent. GARE parcourt six niveaux en 7, 9, 2, 16, 16 et 6 gestes. La trace `ed547a8b2551602137ca68a2415a851f6c5866d8a0c26626e94729d71ab00d7d`, les six préfixes et les budgets sont conservés. Le contrôle brut contre F donne `sameEffects=false` pour 25 différences de nombre de preuves. Les effets physiques sont identiques. Contre le reçu individuel `ed3accf7`, les 56 lignes d'effets sont même identiques avec leur compte de preuves.

Les 56 paires d'empreintes publiques avant et après, les références de décision et de retour et les 168 textes hérités correspondent à la référence intégrée. Chaque décision cite exclusivement la vue courante ou un retour déjà disponible. Chaque mesure cite le retour du geste examiné. Les 16 Why et 16 Check manquants sont désormais produits. Les 56 Observed se répartissent entre 4 déplacements de supports, 10 réceptions de motifs, 2 animations de réception et 40 retours des trains. Le reçu ne signale aucune preuve étrangère, future ou introuvable. Il conserve 56 critères en attente de qualification.

L'[artefact de la série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609286466/artifacts/16435871720) contient `GARE-review.json.gz` de SHA-256 `abdec4e8e8db3163b6457dbd024a4bf76ef3af58a79d1abfaa40f77d98fe3d2c`. La revue s'appuie sur ces textes et les données publiques. Les triptyques A1, A39 et A53 du reçu historique ont été rouverts. Elle n'atteste pas le rendu des couleurs ou des liens dans le navigateur.

## Où regarder dans Playground

Lancer SIC depuis L1. Dans **Resolution Summary**, lire les numéros A comme les rangs globaux. Les positions en pixels sont données sous la forme (colonne, ligne), à partir de 1. Le train est localisé par son centre. « Rear » désigne son extrémité gauche.

| Niveau | Global | Local | Ce que le retour permet de vérifier |
|---|---|---|---|
| L1 | A1–7 | 1–7 | Les deux bandes encadrent le premier point d'essai. Distinguer un support qui glisse d'un motif reçu dans un autre cadre. |
| L2 | A8–16 | 1–9 | À A10, la distance déjà testée se lit vers la gauche. À A12, le nouveau cadre ne fournit qu'une hypothèse. |
| L3 | A17–18 | 1–2 | Le dégagement d'un logement précède la réception terminale. |
| L4 | A22–27 | 4–9 | Le train déchargé à A22 peut repartir vide. La réception de A26 précède le dépôt de A27. |
| L4 | A32–34 | 14–16 | Plusieurs charges de même forme se relaient. Vérifier le logement final sur l'image 8 à A34. |
| L5 | A39–43 | 5–9 | Deux gestes après A39 pour la première réception, quatre après A39 pour le logement final. |
| L5 | A44–50 | 10–16 | A44 prépare la réception de A47. A46 prépare celle de A49. Le dernier dépôt a lieu à A50. |
| L6 | A51–56 | 1–6 | A52 place le logement, A53 prend deux charges et A54 livre celle qui est à gauche. |

## De l'essai à la réception

En L1 et L2, SIC choisit d'abord entre un essai sur deux bandes, la réutilisation d'un décalage mesuré et une comparaison de formes. La décision ne nomme aucun train tant que ce rôle n'est pas établi. Les références de mouvement et de réception proviennent de `source_claim_ref` et `current_frame_ref` dans les mesures que l'offre ciblait. Une analogie utilise ses témoins observés, jamais l'identifiant de l'hypothèse comme preuve d'une réception.

À A1, l'hérité dit « The two parallel bands have a unique match. » Le composé montre où chercher. « The horizontal bands at pixel (3, 23) and pixel (3, 25) form a unique pair. Test the untried point at pixel (5, 24) between them to identify the possible movement. » Les cinq essais initiaux ne citent que la vue courante. À A3, la mesure antérieure précise le sens que l'hérité laissait indéterminé. « Check whether the same support completes a rightward shift of 10 pixels. »

Le tableau rattache chaque raison qui réutilise une mesure au **retour exact** de la commande correspondante. Une même commande peut établir deux faits. Les références sont résolues par identité, sans soustraire une unité au numéro de révision.

| Choix | Mouvement déjà mesuré | Réception déjà mesurée |
|---|---|---|
| A3 | A2 | — |
| A4 | A1 | A2, A3 |
| A5 | A2, A3 | A2, A3 |
| A6 | A2, A3, A5 | A2, A3 |
| A7 | A1, A4 | A2, A3, A6 |
| A10 | A9 | — |
| A12 | A11 | A8 |
| A13 | A11, A12 | A8 |
| A14 | A8, A9, A10 | A8, A13 |
| A15 | A11, A12, A13 | A8, A13 |
| A16 | A8, A9, A10, A14 | A8, A13, A15 |

À A4, les coordonnées du motif intérieur en (44, 13) et du cadre complet en (43, 12) diffèrent d'un pixel sur les deux axes. Le cadre récepteur est centré sur le motif, mais leurs coins n'ont pas les mêmes coordonnées. Conserver le repli dès qu'un lecteur doit deviner cette correspondance. À A7 et A16, l'image 9 montre le motif à un seul des emplacements possibles et sa disparition au point de départ.

À partir de A17, la règle issue des deux premières fins de niveau peut désigner le train, le rail et les bras de transfert. Le contrôle relit la trame publique d'origine et le plateau effectivement revenu dans `sic.rail-transfer-return.v1`. Un bras prévu sur le trajet ne suffit pas à prouver le passage d'une charge. Le récit d'un mouvement exige une seule disparition et une seule arrivée de même forme, sans copie intermédiaire identique sur l'axe. À A34, la case entre les deux extrémités porte aussi cette forme. On peut dire quel logement a été rempli sans attribuer le dépôt à l'exemplaire le plus éloigné.

### Pourquoi avancer le train vide à A39

L'hérité indique « After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. » Le nouveau Why situe d'abord la préparation. « The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). » Les deux délais proviennent de `firstRetainedReception.afterMoves` et de `continuation.moves.length` au même instant. Ces délais annoncent des projections. Le Check demande seulement deux cases de rail vers la gauche et le maintien des charges sur leur train.

Le premier Observed dynamique indiquait « 136 pixels changed. The return supported the prediction after Click. » Le nouveau retour rend visible ce qui est prêt. « The train moved from pixel (50, 34) to pixel (40, 34). Each load kept its place on its train. The shift aligned the empty position at pixel (35, 34) with the transfer arm at pixel (35, 29). »

- A40 reçoit la pièce en (55, 24). A41 déplace le train qui la porte. À l'aplomb du bras, la charge passe de (35, 24) à (35, 34). L'Observed de A41 commence la trajectoire de la charge à sa place sur l'image précédente. « A load moved from pixel (55, 24) into the receiving position at pixel (35, 34). »
- A42 déplace ce train d'une case vers la droite sans changer la place de la charge sur le train. A43 confirme le dépôt de (40, 34) en (40, 44). Compter quatre gestes à partir de A41 placerait le dépôt deux gestes trop tard.
- A44 place la réception vide en (20, 24), trois gestes avant A47 et six avant A50. A45 prend la charge en (30, 14). A46 aligne la réception de (35, 34), trois gestes avant A49 et quatre avant A50. Les deux préparations distinctes aboutissent au même dépôt. A48 puis A50 séparent encore l'alignement du logement et son remplissage.
- A52 met le logement de (40, 44) sous le bras de (40, 39). Les deux charges reçues à A53 sont en (20, 34) et (35, 34). À A54, le train avance de quatre cases. C'est le motif de gauche, parti de (20, 34), qui se retrouve en (40, 44). Le Check de A53 emploie deux fois « the transferred load » pour deux charges différentes. Il reste orange.

Aux passages de niveau, seule l'image identifiée dans l'animation sert de preuve physique. Les indices bruts 3, 7, 3 et 5 à A18, A34, A50 et A56 donnent les images 4, 8, 4 et 6 à l'écran. La première image du niveau suivant ne les remplace pas.

## Décisions éditoriales

Les candidats en blanc sont sélectionnés séparément. Les autres conservent « Prewritten explanation » en orange.

| Champ | Blanc proposé | Orange | Motifs des réserves |
|---|---:|---:|---|
| Why | 38 | 18 | A3 et A10 demandent encore au lecteur d'interpréter « offset ». A4–5, A7, A12, A14 et A16 désignent la forme antérieure sans dire explicitement qu'il s'agissait d'une réception. A17, A19, A32–35 et A51 condensent plusieurs transferts ou le départage. A45 laisse implicite le relais suivant. A52–53 laissent le lecteur distinguer lui-même les deux charges. |
| Check | 39 | 17 | A1–2, A8–9 et A11 perdent l'instruction de comparer avant et après. A17, A19, A33–35, A51 et A53 emploient le singulier pour des prises multiples. À A20–21, A36, A42 et A50, le centre avant déplacement et l'arrière après déplacement coïncident. Sans nommer le centre, le déplacement prête à confusion. |
| Observed | 40 | 16 | À A1–6 et A8–15, le nouveau texte ne gagne pas assez sur l'ancienne description du support ou du cadre. À A19 et A33, trois formes identiques aboutissent à une liste de positions qui éclaire peu la continuité. |
| Total | 117 | 51 | Aucune signature ajoutée au registre. |

**Note de la lecture complète · 4,2/5** selon [le barème commun](../../sic-choice-rationale-109/explainability-rubric.md). Clarté 3,5 pour le vocabulaire concret et les paragraphes encore longs. Fidélité 4 pour les décisions antérieures au retour et l'incertitude des copies identiques. Enchaînement 4 pour les deux délais, les positions de départ et la livraison, avec la réserve A52–53. Preuves 4,5 pour la lecture indépendante des trames et l'accès aux anciens témoins, avec l'écart de repère du cadre à revoir. Couverture décisive 5 pour les trois champs, les faits et une preuve liée sur toutes les actions exécutées, ce qui inclut chaque variante et entrée ou sortie de niveau. Le nombre de propositions en blanc n'entre pas dans le calcul. La note de 3,6 reste celle de la première passe sur `ed3accf7`.

## Suite

Faire suivre A52–54 à une personne découvrant le jeu. Pour améliorer les Why de A52–53 et le Check de A53, localiser séparément les deux prises et montrer laquelle est à quatre cases du bras terminal avant de présenter la réception. Reprendre aussi A4 avec l'encadrement complet et l'intérieur de la pièce dans le même repère. Aucun passage en blanc sur le site n'est autorisé par cette seule revue.
