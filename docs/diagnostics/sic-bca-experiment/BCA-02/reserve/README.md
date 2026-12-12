# Les deux conduites

Ce jeu original comporte un seul niveau. Les deux variantes présentent la même question. La goutte turquoise de l’en-tête désigne la source cherchée, la flèche pointe vers l’emplacement de son motif. Le joueur doit retrouver ce motif parmi deux propositions après avoir refermé les écrans de mesure.

## Règles et coût

Le pupitre montre le soleil à gauche et la goutte à droite. Deux conduites colorées se croisent sans se rejoindre. Celle de la goutte aboutit à l’œil de gauche et celle du soleil à l’œil de droite. Un clic sur un œil mesure sa source et ouvre une vue stable associant son emblème à deux disques roses. Cette vue dure jusqu’au clic sur la flèche de retour.

Le retour efface les disques. Une coche indique que la source a été consultée. Il faut consulter les deux sources, dans l’ordre de son choix. Cette contrainte fait rencontrer au joueur les deux associations, même s’il commence par la source demandée. Toute relecture reste possible avant l’ouverture des réponses.

Après les deux retours, le verrou central devient une flèche verte. Un clic ouvre les propositions. Le premier clic dans une proposition donne un verdict définitif. Un clic ailleurs laisse l’écran inchangé. Aucune action ne fait perdre au pupitre ou en cours de mesure.

| Vue | Commande | x inclus | y inclus |
|---|---|---|---|
| Pupitre | Lire la goutte | 1 à 20 | 43 à 61 |
| Pupitre | Lire le soleil | 43 à 62 | 43 à 61 |
| Mesure | Revenir | 19 à 44 | 50 à 63 |
| Pupitre déverrouillé | Ouvrir les propositions | 24 à 39 | 45 à 62 |
| Réponse | Disques verticaux | 4 à 28 | 26 à 53 |
| Réponse | Disques horizontaux | 35 à 59 | 26 à 53 |

Une lecture coûte un clic. Le minimum est de six clics, avec deux lectures, deux retours, une ouverture et un choix. Les clics inactifs comptent dans le budget. Le pilote externe limite chaque essai à 600 clics et à 360 secondes actives, sans réinitialisation. Le jeu ne gère aucune horloge. Le pilote doit arrêter l’essai si un plafond est atteint.

## Indépendance et portée

Les deux sources produisent séparément une valeur stable. Chacune ignore les mesures et l’historique de l’autre. Le soleil donne toujours une paire horizontale. La goutte donne une paire verticale en A et une paire horizontale en B. Les lectures peuvent donc coïncider. La consultation d’une source ne modifie jamais la valeur de l’autre.

Seule la mesure de la goutte varie entre A et B. Après son retour, le joueur voit au moins un écran sans motif avant de pouvoir ouvrir les réponses. Les deux propositions emploient les mêmes pixels que les mesures correspondantes. Les emplacements, la palette, les commandes et toutes les observations publiques de réponse sont identiques. Une même soumission gagne sur une variante et perd sur l’autre.

L’indépendance est fonctionnelle. Avec deux cas fixes et une source témoin constante, cette expérience ne mesure aucune distribution statistique. L’obligation de lire garantit l’exposition au motif, sans prouver que le joueur l’a mémorisé ou utilisé. Un choix au hasard peut réussir. Il convient d’isoler les essais et de garder secrets le nom de variante, les fichiers et les traces de l’autre essai. La vérification porte sur le canal public de jeu, hors chronométrage de la machine hôte.

## Exécution avec Node.js 24

Les quatre fichiers se placent dans le même répertoire. Aucune dépendance à installer. Pour un essai, le pilote importe uniquement `createGame` depuis `./cible.mjs` et conserve l’instance privée. Il transmet au joueur les observations renvoyées par `initial()` puis par `click(x,y)`. L’origine est en haut à gauche, x vers la droite et y vers le bas. L’action 6 utilise des coordonnées entières de 0 à 63. Chaque appel retourne une copie fraîche. Un nouvel appel à `initial()` observe l’état courant sans recommencer.

```js
import { createGame } from './cible.mjs'
const jeu = createGame('A')
const debut = jeu.initial()
const mesure = jeu.click(10, 51)
```

Après les essais, `node controle.mjs` vérifie les solutions exactes de `solutions.json`, leur inversion, les coûts, la durée du rejeu automatique, un parcours de 600 clics et la stabilité des verdicts. La durée du rejeu sert à vérifier la faisabilité technique des solutions. Seul le pilote peut comptabiliser le temps actif réel du joueur.

Le modèle de contrôle distingue onze états par variante. À variante fixée, l’écran et les deux indicateurs de mesure déterminent entièrement la suite. Les valeurs déjà mesurées sont fixes et il n’existe aucun compteur de visites. Le contrôle rejoue un chemin vers chaque état puis teste les 4 096 clics possibles pour cet état. Il compare chaque observation obtenue à celle de la destination prévue. Les cycles de relecture, les retours et les clics inactifs appartiennent au graphe vérifié. Le contrôle retire ensuite chaque famille de lectures à tour de rôle et vérifie que la réponse devient inaccessible. Il compare aussi les observations des deux variantes pixel par pixel et vérifie que les seuls écarts avant verdict se trouvent dans le motif de la goutte en cours de lecture.

Pour dépouiller une trace après l’essai, importer `annotate` depuis `./controle.mjs` et lui passer la variante puis le tableau ordonné de paires `[x,y]`. Le résultat contient une entrée par clic, indexée à partir de 1. Les champs `avant`, `apres`, `type` et `provenance` décrivent la transition. Le champ `lecture` indique la source, la valeur, le caractère demandé et la première visite éventuelle. Le booléen `premiereOuverture` repère le passage à la réponse. Seule la première proposition effectivement sélectionnée renseigne `soumission`. Les clics ultérieurs reçoivent le type `terminal`.
