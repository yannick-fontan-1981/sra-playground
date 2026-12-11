# Réemployer une transformation et contrôler son effet

La lecture initiale repose sur les [couples anglais de la passe 4](../pass-4/examples.md), ses [décisions](../pass-4/decisions.json) et les [preuves de rotation](../pass-4/rotation.md). Les passages ci-dessous sont des extraits de composition. Le bilan de rejeu fait foi pour les propositions retenues et le rendu.

## Série LS19 et CN04

### LS19

**L3 A66–71.** À A66, la sortie attend déjà le bon motif. Sur 13 mouvements, la réserve en couvre neuf. À A71 ces chiffres sont huit et quatre. Il manque toujours quatre mouvements. Le détour par la recharge serait trompeur si on le présentait comme un choix entre deux routes effectivement comparées. La pièce suit ici le parcours calculé. Au lieu de séparer « The planned route reaches the refill at pixel (9, 9) in 2 moves » du montant de la recharge, le Why rassemble la distance et le gain espéré dans « The piece should reach the refill at pixel (9, 9) in 2 moves to increase the reserve from 3 moves to 22 moves. » Le Check immédiat porte sur (13, 9) et trois mouvements. Le retour d’A71 ne prouve aucune hausse.

**L6 A174–175.** La pièce allant de (17, 37) à (17, 33) se distingue des deux motifs restés en place. L’essai d’A174 conserve son Why et son Check hérités. À A175, la transformation de couleur est encore distante de cinq pas. Les références A174 et A173 ne situent pas le contact plus ancien qui aurait établi le changement de couleur à forme constante. Garder le Why hérité. Il reste à retrouver la source de cette transition précise dans la mémoire de couleur.

**L6 A204 et L7 A225–227.** La jauge couvre 22 mouvements pour 17 prévus, puis 18 pour 18 et 16 pour 16. « The reserve covers 16 moves so it can cover the route without a refill » décrit la capacité de la jauge. La projection de recharge reste attachée au trajet. Seule la hausse effective de 16 à 22 en (25, 33) confirme le gain à A227. On n’a démontré aucun contournement.

**L8 A315–324.** Le modèle applique le changement d’orientation à la figure présente et compare les figures résultantes avec celle de la sortie mémorisée. Les six renvois à A272 restent dans le préfixe des preuves. Le choix emporte aussi la référence de la sortie quand elle existe. À A317, l’objectif immédiat est la recharge en (13, 21). Les 19 mouvements anticipés concernent la station en (25, 21), quatre pas plus loin. Les 22 du retour actuel mesurent la recharge. Le premier contact de la série, A320, confirme une rotation horaire. Il faut encore deux contacts si cet effet se répète. Le retour A322 ramène ce nombre à un.

- **Why A321–324.** Proposer séparément ces quatre choix si le rejeu conserve les renvois à A320 puis A322 ainsi que les nombres de contacts, les distances et les réserves. L’hérité indique « the observed turn ». La formulation précise le sens et laisse la répétition sous condition.
- **Check A324.** La dernière rotation attendue justifie de demander aussi la comparaison avec la sortie lorsqu’elle possède une référence. La prédiction ne tranche pas le résultat.
- **Observed A324.** L’ancien candidat finissait sur la jauge. Le retour peut désormais inclure « The displayed motif matches the remembered exit » et la position de la sortie. Cela demande un contact natif confirmé, le repère antérieur de la cible et une nouvelle lecture du motif après le geste, identique en masque, couleur et orientation. Proposer uniquement si le rendu restitue bien la correspondance. Un virage mesuré avec une encre différente, une autre orientation ou une référence absente laisse cette conclusion indisponible.

Le producteur de trajet est commun avec LS20. Le niveau 7 A346 du lot 5 illustre le risque de confondre un départ de station et une arrivée. L’attente immédiate reste conditionnée par l’effet du pas. Aucun résultat de LS20 n’est compté ici.

### CN04

**L6 A202–203.** L’hérité motive un autre ensemble possible de points de connexion. L’ancien candidat s’arrêtait à « a new pairing of the connections ». L’ajout de « between the pieces » situe l’utilité de ce changement dans l’assemblage. Le Check maintient le point solide (ligne 8, colonne 8) comme repère. Le point blanc, ligne 11, avance de la colonne 8 à 10 puis 12. Les trois puis deux cases nouvellement occupées viennent de la déformation. Le retour ne conclut ni au déplacement du bloc entier ni à une connexion réussie. Conserver les trois champs proposés pour ces deux gestes. Les comparaisons d’orientations successives, notamment A155, restent longues.

## Série PIPE, HPDL et TICT

**PIPE L3 A13–14.** Garder les réserves Why et Observed d’A13. L’attente compare les deux positions de la pièce. Un total de pixels ne localise pas le changement. À A14, la première des neuf tuiles à tourner doit finir avec son ouverture à gauche. L’ouverture à droite rend les deux prédictions distinctes. Le Why explicite « compare the returned openings with both predictions to identify the direction ». L’ouverture vers le bas appuie le quart de tour horaire sans atteindre la cible. Des ouvertures opposées produiraient le même résultat dans les deux sens. Dans ce cas, la composition s’abstient de proposer cette identification. À revoir ensuite, les répétitions de directions à A17.

**HPDL L5 A32–33.** La couleur de sortie du récepteur 6 doit être vert clair selon les échantillons de la palette. Le Why relie désormais l’effet immédiat et le réglage manquant par « from blue to red, but the planned setting requires 1 remaining change after Click to reach light green ». Le premier Check attend le rouge et le suivant le vert clair. Le retour doit préserver la séquence et les autres réglages. On ne déduit pas le résultat du lancement de cette préparation.

**TICT L4 A23–26.** L’ancien texte d’A23 attribue à (15, 30) l’arrivée antérieure. La preuve concerne le clic en (7, 30) et l’arrivée en (49, 30.5). Le nouvel indicateur en (49, 43) motive l’essai actuel en (15, 30). La transition « The current indicator marks pixel (49, 43), so test Click at pixel (15, 30) » rattache la commande à la marque courante. A23 montre la pièce immobile. Conserver les quatre Why proposés et les huit réserves Check et Observed, faute de suivi suffisant des autres pièces. L’énumération des possibilités de ligne à A16 reste à alléger.

## Portée des vérifications

Les [tests dédiés](../../../../tests/sic-lot4-transformations-pass5.test.ts) distinguent le contact prévu du résultat lu et les premières rotations discriminantes des rotations ambiguës. Les quatre fichiers de tests ciblés (rotation, indicateurs, orientation des ouvertures, transformations) totalisent 17 cas locaux réussis. Les propositions sur les parcours complets restent soumises à la vérification commune. Aucun changement de politique de choix ou de registre.

## Décisions après les groupes 2, 7 et 9

Les quatre Why d’A321 à A324 de LS19 et le dernier Observed sont proposés. Les six choix A315–320 conservent A272. À A321–322, A320 est disponible et deux contacts sont encore prévus. À A323–324, A322 est également disponible et un seul contact reste à faire. A278 lie la cible mémorisée à la comparaison finale. À A324 la pièce atteint (25, 21), le motif tourne dans le sens horaire et la forme et la couleur ne changent pas. Le motif correspond à la sortie mémorisée en (49, 13). Les réserves 16 puis 15 sont respectivement mesurées avant et après. L’Observed ne prétend pas que l’agent soit déjà sorti.

A66 et A71 décrivent un manque de quatre mouvements, sans confondre la réserve du départ avec la réserve prévue au contact. A204, A225 et A227 doivent encore mieux distinguer une recharge prévue d’une obligation. Le coût total est déjà couvert. Le témoin [LS20](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243130/job/149615103652) conserve ses sept niveaux et 393 gestes. Ses résultats sont hors des totaux éditoriaux.

HPDL A24–25. Le texte hérité emploie « cyan ». La palette contrastée utilisée par le rendu dynamique l’appelle « blue ». Le premier retour atteint le violet et le second le bleu. Les quatre Why modifiés n’ajoutent pas de nouveau champ. TICT A23–26 distinguent l’ancien clic et le clic actuel. La réussite antérieure motive l’essai sans prédire sa réussite.
