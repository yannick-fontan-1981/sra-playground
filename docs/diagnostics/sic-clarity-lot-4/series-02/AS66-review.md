# AS66 — revue élargie des preuves conservées F

## Périmètre et résultat

Source native F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
**25 actions / 75 champs relus** : A1, A13–A16, A32–A36 et L9 A147–A161.
Le niveau 9 est lu intégralement dans l'ordre. Les autres niveaux ne sont pas déclarés relus intégralement.
Les deux images A147 et A161 (avant et dernière frame retournée) ont été examinées à partir de l'archive F,
après contrôle des octets et du SHA256 des lignes sources.

Les 75 champs restent orange : chaque Why et Observed composé perd un détail utile ou une qualification,
et aucun Check composé n'est présent. Les jugements exacts, textes, empreintes et offsets sont dans
`AS66-review.json.gz`. Les faits complets des contre-épreuves sont dans `AS66-common-cases.json.gz`.

Les fichiers `choice-motion-rationales.ts` (blob `ed9f2b62bf738dda5eca256f1848057c1951aca0`)
et `choice-route-rationales.ts` (`1995a597b3241b1470cbfcf91a5e9739b2ca9c63`) sont identiques
entre F et le checkpoint `472bf8e45647be2e3b0d292ae653ffc6dd09f850`.
Ce contrôle du producteur ne transforme pas F en un rejeu actuel : aucun AS66 n'a été relancé.

## Lien décisif retrouvé : attendre le bon passage de l'obstacle

À **L9 A147**, l'hérité dit :

> This command keeps both pieces in place while the obstacle advances or turns.

Il annonce ensuite une route de quinze commandes, celle-ci comprise, jusqu'aux deux ouvertures.
Le composé produit :

> 2 pieces stay in place while the obstacle may change the position and the orientation.
> 2 pieces may occupy 2 openings on the same return.

La seconde phrase ne date plus l'arrivée commune et laisse croire qu'elle pourrait être le résultat
immédiat du premier geste. Le fait réellement consommé est `distance=15`, `moved=0`,
`beforeOccupied=0`, `afterOccupied=0`. Les deux positions restent [3,10] et [11,14] en cellules
de base zéro ; le centre de l'obstacle passe de [4,14] à [5,14], vers la droite.
L'image confirme le déplacement de l'obstacle orange et l'immobilité des deux petites pièces.
`nextPlacement.moves=7` distingue encore le premier placement de l'arrivée commune.

Le problème persiste dans la chaîne : A148–A152 avancent le plan sans annoncer ses délais ;
A153 place seulement la première pièce ; A154–A155 laissent les pièces fixes pendant l'avance de l'obstacle ;
A157 doit quitter une ouverture pour permettre l'approche de l'autre pièce ;
A158–A159 attendent encore le bon passage ; A160 place seulement la seconde pièce ;
**A161** est le seul de ces deux ancrages extrêmes où `distance=1` et `afterOccupied=2`.
La fin officielle et l'occupation simultanée visible dans l'animation sont deux faits distincts.

## Intégration commune proposée

Propriétaires à rapprocher : `jointSlideChoice`, `cavityAccessChoice` et `coupledChoiceRationale`.
Aucun de ces producteurs partagés n'est modifié dans le lot 4.

| Cas | Fait à garder dans Why | Check propre au geste | Observed à préserver |
| --- | --- | --- | --- |
| A14–A16 | Positions des deux pièces, direction testée, dernier retour et ordre restant | Chaque pièce : mouvement, direction, arrêt | Les deux restent fixes ; des pixels modifiés ne prouvent pas leur mouvement |
| A33–A36 | Positions des deux ouvertures candidates et effet de commande encore inconnu | Entrée, traversée ou arrêt ; ne pas annoncer un contrôle direct acquis | Contact encore ambigu malgré les changements ; retour stable ne tranche pas toute l'animation |
| A147 | Geste d'attente, obstacle qui avance, route de 15 commandes dont celle-ci | Pièces fixes ; obstacle en (colonne 6, ligne 15), vers la droite | Reprendre ces trois objets mesurés |
| A153 | Premier placement seulement ; traversée de bord mise à l'épreuve | Une pièce rejoint l'ouverture, l'autre reste fixe | La séquence d'animation montre la traversée entre bords |
| A157 | Quitter l'ouverture libère l'approche puis le plan réunit les deux pièces | Déplacements distincts des deux pièces et obstacle | Occupation immédiate passe de 1 à 0, sans annuler le but futur |
| A160–A161 | Distinguer prochain placement et arrivée commune | Une seule ouverture nouvelle à A160 ; deux occupées à A161 | Occupation simultanée dans une frame puis verdict officiel |

**Contre-épreuves proposées, à exécuter lors de la correction commune :**

1. Alimenter le producteur avec les faits exacts A147 puis A161. La première phrase doit dater le but
à quinze commandes et ne jamais annoncer deux ouvertures occupées sur ce geste ; la seconde peut
annoncer l'arrivée commune immédiate. Conserver le nombre incluant le geste courant.
2. Sur A154 puis A157, distinguer attente sans mouvement et déplacement qui abandonne provisoirement
un acquis. Ne pas déduire « aucun changement » de `moved=0` : l'obstacle avance.
3. Sur A33, une égalité des plateaux stabilisés ne doit pas affirmer que l'animation n'a pas traversé
une ouverture. Sur A35, conserver que le contrôle direct de la forme verte n'est pas établi.
4. Au résultat A161, une simple augmentation du compteur officiel ne doit pas fabriquer la preuve
visuelle d'occupation simultanée ; le texte détaillé requiert la frame qui montre les deux pièces.

Exemple de formulation **proposée pour l'intégration**, non produit ni admis :
« Press Left to advance the orange obstacle one cell to the right while both small pieces stay in
place. This prepares a 15-command route, including this command, to place both pieces in their
openings together. » Les positions et la première étape à sept commandes devront être conservées
dans le Check ou la phrase suivante ; ce brouillon ne remplace aucun texte à l'écran.

## Note sur le périmètre relu

**1,4/5**, source F, revue partielle de 25 actions : clarté 2 ; fidélité 2 ;
enchaînement 1 ; preuves utiles 2 ; couverture des trois champs décisifs 0 (Check absent).
La note F historique de 1,7/5 sur cinq actions reste une appréciation distincte de son échantillon.
Aucun point n'est attribué à une correction future ni à une session courante non rejouée.

## Reprise exacte

Ouvrir AS66 depuis L1 dans les preuves F, puis **L9 actions globales 147–161**
(actions locales 1–15). Lire A147, A153, A157, A160 et A161 avec leurs voisins.
Pour l'identification et les essais incertains : L3 A14–A16 et L4 A32–A36.
Corriger et tester les trois producteurs lors du rapprochement commun ; seulement ensuite lancer
AS66 depuis L1 et comparer les neuf préfixes à F. Continuer la série 2 par CN04 et CRAF.
