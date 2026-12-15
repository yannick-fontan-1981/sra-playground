# HDL2 — correction et faisabilité exécutée

Demande de Yannick du 15 décembre 2026 : ajouter le relais par caisse au niveau 1, disposer d'une démo HTML pour itérer rapidement et vérifier la faisabilité des huit niveaux. L'itération suivante rend automatique le lâcher d'un acteur placé au centre d'un échangeur. La vérification est limitée à HDL2 ; aucune campagne SIC ni régression du catalogue n'a été lancée.

## Résultat

Une même campagne, commencée au niveau 1, atteint le résultat natif **WIN**, avec **8/8 crédits et 451 commandes publiques**. Aucun reset intermédiaire, aucune injection d'état et aucune commande bloquée dans le parcours gagnant. Le moteur produit lui-même les sept passages de salle.

| Niveau | Commandes | Déplacements | Clics | Espace | Sorties latérales constatées |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 — Le relais | 51 | 45 | 4 | 2 | 0 |
| 2 — Les deux poids | 41 | 37 | 2 | 2 | 0 |
| 3 — Les rives opposées | 9 | 6 | 2 | 1 | 0 |
| 4 — Les deux verrous | 53 | 47 | 4 | 2 | 0 |
| 5 — La galerie de service | 40 | 35 | 4 | 1 | 2 |
| 6 — Le puits tournant | 57 | 46 | 9 | 2 | 2 |
| 7 — La fonderie des trois porteurs | 52 | 39 | 9 | 4 | 2 |
| 8 — Le dépôt imbriqué | 148 | 117 | 29 | 2 | 2 |

Les parcours prouvent l'existence d'une solution ; leurs longueurs ne sont pas des minima. Ils ne rendent pas tous les ordres de déplacement gagnants et ne constituent pas une résolution par SRA.

## Niveau 1 : libérer les deux acteurs

L'ancien niveau pouvait valider son unique caisse en 23 commandes, en laissant un acteur sur la plaque. Il ne démontrait pas la libération demandée des deux acteurs.

La nouvelle caisse verte commence dans la salle inférieure avec quatre poignées de traction. La plaque magenta est déplacée en `(2,2)` et reçoit une cible. Un acteur maintient la plaque tandis que l'autre tire la caisse jusqu'à la salle supérieure. Le premier acteur tire alors la caisse latéralement sur la plaque : la caisse prend immédiatement le relais de son poids. Les deux acteurs peuvent sortir et l'un d'eux peut utiliser seul l'échangeur.

Le témoin contrôle les étapes effectivement atteintes : remplacement de l'acteur sur la plaque à la commande 13, sortie des deux acteurs à la commande 32, échange d'un acteur seul à la commande 33, puis les deux caisses à destination à la commande 51. Le clic de lâcher a été supprimé du parcours : avant Espace, l'acteur `b`, en `(3,9)`, tient encore la poignée ouest de la caisse `g1`, en `(4,9)`. Il arrive seul en `(9,9)` avec sa prise automatiquement libérée. Le rapport vérifie que toutes les caisses et l'autre acteur restent inchangés pendant ce transfert.

La présence de l'acteur au centre de l'échangeur est prioritaire même s'il tient une caisse posée sur l'autre échangeur : l'acteur voyage seul, tandis que cette caisse suit sa propre transaction avec ses autres porteurs. Les règles des groupes de porteurs attachés aux caisses sont conservées. Les témoins des niveaux 2 à 8 restent identiques et réussissent avec le moteur corrigé.

Le même cas a été reproduit au niveau 7 après les quinze premières commandes du témoin : l'acteur `c`, sur l'échangeur `(8,5)`, tient la caisse brune en `(9,5)`. Espace le transporte seul en `(5,4)` ; la caisse et ses deux autres porteurs restent à leur place. Le contrôle `node scripts/check-hdl2-solo-exchange.mjs` couvre ces deux situations réelles, l'annulation, l'arrivée sans prise, l'échange de deux acteurs, la priorité du centre et la conservation intégrale de l'état lors d'un refus de collision. Les six cas ont [réussi](hdl2-solo-exchange.json).

Le carré blanc de destination conserve ses neuf pixels. La couleur du circuit reste visible sur le pourtour de la caisse qui occupe la cible-plateau.

## Niveau 7 : poignées sur les portes fermées

Le moteur autorise déjà les poignées au-dessus du vide et d'une porte fermée. Cette vérification ne change pas sa physique et ne traite pas la poignée comme un corps.

Deux situations atteignables ont été exécutées :

- Après 18 commandes depuis le niveau 7, la caisse verte est en `(10,6)` et sa poignée sud entre en `(10,7)`, sur une porte magenta déjà fermée. Le déplacement est accepté.
- À la commande 44 du parcours gagnant du niveau 7, le circuit se referme alors que la poignée nord de la caisse brune reste en `(10,7)`. La fermeture est acceptée.

Un diagnostic complémentaire approche ensuite un acteur de cette même cellule : l'entrée de son corps est rejetée et les positions restent inchangées. Le rendu dessine les poignées après les portes, ce qui conserve leur visibilité. Les commandes de ce diagnostic et les superpositions réellement constatées figurent dans le rapport JSON.

Les niveaux 5 à 8 comprennent aussi deux sorties latérales effectives des porteurs, sans déplacement de leurs caisses. Aucun plan de ces quatre niveaux n'a dû être modifié pour obtenir la réussite.

## Démo autonome et reproduction

### Confirmation de victoire dans le lecteur

Le lecteur masquait son panneau de victoire générique pour tous les jeux `framesOnly`, dont HDL2. Un panneau **WIN** propre à HDL2 apparaît désormais dans la colonne des commandes après la présentation du résultat natif. Il affiche « Campaign complete · 8 / 8 levels » uniquement lorsque les huit crédits sont acquis, et distingue un niveau terminé en entraînement. Le bouton de reprise utilise la commande de redémarrage existante. Ce retour reste hors de la grille 64×64 et ne décide ni des crédits ni de la progression.

### Fichier autonome

Le [fichier HTML autonome](../../public/demos/HDL2-demo.html) embarque les quatre modules natifs sans dépendance réseau. Il s'ouvre directement, avec sélection de salle, commandes au clavier et tactiles, annulation et reprise. Le bouton **Exporter ma partie** conserve les commandes, la géométrie et l'empreinte de la version pour reproduire un blocage.

Le panneau facultatif **Vérifier la faisabilité — rejouer les solutions** repart du niveau 1 et soumet les commandes à `game.step`. Il n'injecte aucune position et n'attribue aucun crédit. Le parcours courant contient **451 commandes**, dont 51 au niveau 1. Le résultat **8/8, victoire native WIN** et le contrat des images sont vérifiés par le script natif ci-dessous. La démo reconstruite, empreinte visible `05e3c86a8803`, a également produit ce résultat dans le navigateur au moyen de son bouton de rejeu.

Les [témoins](hdl2-witnesses.json) restent séparés des modules de jeu du Playground. Ils ne sont embarqués que dans cette démo de développement, à la demande de vérification de faisabilité.

```sh
node scripts/verify-hdl2-witnesses.mjs src/games/hdl2 docs/games/hdl2-witnesses.json docs/games/hdl2-feasibility.json
node scripts/hdl2-demo/build-demo.mjs --modules src/games/hdl2 --witnesses docs/games/hdl2-witnesses.json --out public/demos/HDL2-demo.html
```

Le [rapport d'exécution](hdl2-feasibility.json) contient les empreintes des sources et des témoins, les jalons, les compteurs et le contrôle des images. Le backend public reçoit les mêmes commandes pour vérifier l'identité de ses images, les dimensions 64×64, les seize couleurs, les délais intermédiaires de 160 ms et le délai final nul. Le contrôle des types et la compilation Vite complètent cette livraison ciblée.
