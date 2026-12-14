# RS-08P · Deux effets distincts autour d’une diagonale

[Protocole](PROTOCOLE.md) · [Reçus des parcours](resultat.json) · [Retraits locaux](contrastes.json) · [Tests de transfert](../../../../tests/sic-motion-corner.test.ts)

## Pourquoi le geste 44 change

Sur SS15 L4, les quatre hypothèses monotones encore envisagées pour la seconde porte exigent le même appui. Le lecteur n’a jamais observé cet appui occupé. Il ne connaît aucun sol ni milieu praticable sur les quatre cases adjacentes. Au retour 43, la porte est toujours fermée malgré l’occupation des deux autres sites. Le moteur [08O](../rs08o/README.md) ne trouve aucun plan. Il sélectionne l’autre acteur.

Un voisin présente une diagonale dont une face est partiellement recouverte. Sa forme seule ne suffit pas. L’acteur se trouve sur un côté de cette diagonale. Un contour reproduit sa forme de l’autre côté à la distance prévue. Le [lecteur de mouvement](../../../../src/sic/motion-corner.ts) rattache la marque et la fermeture à leurs observations. Il envisage une projection avant de réexaminer le rôle d’échange acquis au L1.

| Geste | Deux prédictions avant la commande | Retour effectivement mesuré |
| --- | --- | --- |
| 44 | L’acteur reste sur son appui ou atteint le contour. | La commande 5 amène l’acteur sur le contour et libère son appui. Le motif diagonal reste stable. |
| 45 | L’acteur avance d’une case ou échange sa position avec une charge par un trajet coudé. | La commande 2 échange l’acteur et la charge. Cette décision cite la révision 15 du L1, le contour et le retour du geste 44 au L4. |
| 46 | La recherche emploie maintenant le pivot et l’échange dévié. | Aucun trajet ne rejoint l’appui isolé. Le lecteur rend la main. La stratégie de vérification du contrôle sélectionne l’autre acteur. |

Les deux premiers gestes sont des essais unitaires. L’observation du premier décide de l’existence du second. Les [prévisions et retours](contrastes.json) séparent le déplacement de l’acteur, celui de la charge et l’état de la porte. Aucun essai n’a occupé le site isolé. La preuve d’une projection ne prouve ni une poussée de la diagonale ni l’ouverture de la porte. La correspondance visuelle entre appui et porte reste une hypothèse.

## Retraits sur une même observation

Le [contrôle des propositions](contrast.mjs) vérifie l’égalité complète de l’état avant le geste 44 avec celui de 08O, puis reprend chaque observation avant la commande. Au geste 44, retirer séparément C03, C24, C13, la marque, le retour fermé ou le contour fait disparaître la proposition. Au geste 45, retirer C24, C13, la mesure de projection ou la preuve d’échange du L1 a le même effet. Les dix retraits mesurent des silences du lecteur. Ils ne disent pas quelle commande l’arbitre global aurait envoyée dans chaque cas.

P05 progresse sur l’identification des prémisses nécessaires. P08 progresse sur le réemploi d’un effet d’échange face à une géométrie nouvelle. Le modèle conserve séparément l’échange initial, le pivot mesuré et l’extension du trajet. Le rôle acquis reste local à cette étude de mouvement. Son exploitation par le lecteur suivant reste à établir. La construction d’un schéma transférable entre lecteurs est l’étape suivante. Le décompte des principes partagés reste inchangé.

## Comparaison depuis le L1

Moteur `e7536d023`, témoin 08O `1364b0457`, SIC actif, un travailleur par jeu, mêmes plafonds et mêmes arrêts. La comparaison [vérifie](verify.mjs) les commandes, les images, les tickets et les séries jusqu’à la première divergence.

| Jeu | L1 | L2 | L3 | L4 | Crédits |
| --- | ---: | ---: | ---: | ---: | ---: |
| SS10 | 73 | 61 | hors mesure | hors mesure | 2 |
| SS13 | 49 | 115 | 84 | 32 | 4 |
| SS15 | 45 | 31 | 68 | plafond à 240 | 3 |

Les neuf crédits conservent les mêmes traces et tickets. Aucun crédit supplémentaire. Sur SS15 L4, les 43 premiers gestes sont identiques. Le nombre de gestes en continuation reste à 41. On compte 40 répétitions du même couple image et commande contre 43. La comparaison porte sur ce panel et ne remplace pas la campagne historique des 111 jeux.

## Ce qui a été remplacé

Le lecteur de composition d’acteurs utilise maintenant la [géométrie commune](../../../../src/sic/visible-reflection.ts) déjà utilisée pour mesurer une transformation de support. Son ancienne fonction privée a été supprimée. Le [contrôle exhaustif](aperture.mjs) compare au code de 08O les 19 683 dessins de trois couleurs sur une grille 3 × 3 et les 1 024 dessins à quatre couleurs dont les coins sont masqués. Les 20 707 verdicts sont identiques. Une diagonale partiellement peinte peut aussi être examinée avec une prédiction indépendante, puis contrôlée sur le retour.

Deux scènes synthétiques changent palette, positions, échelle, orientation et commandes. Un effet contredit conserve les preuves indépendantes. Deux liaisons possibles empêchent le choix. L’autre lecteur retrouve le support réfléchi sur les deux tailles de grille quand le pivot reste en place. Typage et 124 tests ciblés réussis. Le contrôle de continuité porte sur les archives de 182 niveaux de 28 jeux.

### Reproduction

Le [recueil des observations de 08O](../rs08o/observe.mjs) reste inchangé. Remplacer uniquement le répertoire de sortie par `.sic-iv08/08P/start` pour les trois parties. Depuis la racine, exécuter `contrast.mjs` puis `verify.mjs` dans ce dossier de diagnostic avec `.sic-iv08` comme argument, en conservant les reçus de 08O. Le contrôle `aperture.mjs` utilise l’historique Git. Les mesures condensées sont versionnées, les trames complètes restent locales.
