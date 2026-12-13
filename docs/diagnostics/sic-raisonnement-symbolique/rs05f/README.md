# RS-05F · Quand faut-il annuler une expérience ?

Le décideur récupère **19 échecs sur 960 essais de laboratoire** par rapport à RS-05E. Les 480 plateaux sont joués sous leurs deux câblages, avec la même image de départ. L'unité de comparaison est le plateau. Les 19 gains concernent 19 plateaux différents. Aucun niveau n'a été ajouté aux jeux.

## Ce que le moteur décide

1. La BCA repère un effet qui sépare les modèles (C13). Quand l'hôte offre Undo, la projection de l'ouverture chiffre les deux suites possibles après un retour distinctif. Elle préfère une solution dans le plus de mondes possible, puis le moindre coût cumulé, puis le moins d'annulations. Elle ne planifie aucune récupération après la dernière charge.
2. Au retour réel, les prédictions sont confrontées aux valeurs, à la charge débitée, à la carte consommée et aux cartes restantes. [Inner Voice](../../../../src/sic/inner-voice-undo.ts) demande un modèle confirmé, tous les concurrents réfutés, deux observations distinctes dans le même épisode et un Undo réellement disponible. Elle compare de nouveau la suite actuelle et celle du plateau restauré. Un geste supplémentaire est facturé pour l'annulation. En cas d'égalité on poursuit. Une charge rendue ne rend aucun geste au budget.
3. Le service exige la même session et la même séquence sans ticket en attente. Le moteur vérifie l'empreinte exacte de la grille, le niveau, le score et l'état jouable. Il restaure les familles et rattache le modèle confirmé à la nouvelle observation, avec les références avant et après l'expérience. L'ancien plan est fermé. Le premier ticket de la nouvelle décision réutilise ces preuves. Une contradiction suspend l'association et un nouveau niveau rouvre les deux hypothèses.

Exemple dans [les traces natives](tickets.json), Les Relais, difficulté 2, graine 3. Le même clic en (39,54) révèle les deux cas. À gauche il ne reste aucune solution en une charge. L'agent annule, conserve la conclusion gauche puis joue (24,39) et (9,54). À droite il garde son premier clic et termine en deux gestes au total. Le côté est fixé par la salle. Il reste stable pendant Undo dans les deux environnements expérimentaux. Une image identique ne prouverait pas cette stabilité dans un monde qui retire au sort sa règle cachée.

## Protocole et résultats

[Protocole fixé avant développement](PROTOCOLE.md) au commit 7d71bc158. Décideur et comparateur figés au commit 43956f4fc22c3023546b92f94eee704f8f4e3d92 avant les mesures. Chaque variante conserve les cartes disponibles de chaque côté et décale leur appariement. Chaque essai s'arrête au premier échec. Toutes les politiques partagent les mêmes hypothèses, la même connaissance des transitions, la même image et les mêmes charges. Les témoins avec oubli et annulation systématique disposent de la même projection initiale que RS-05F.

| Sur 320 essais par série | RS-05E | Toujours annuler après distinction | Annuler puis oublier | Ouverture RS-05E puis arbitrer | RS-05F | Undo choisis |
|---|---:|---:|---:|---:|---:|---:|
| [Les Relais](RLAI.json) | 311 | 320 | 311 | 317 | 320 | 9 |
| [La Réserve](RSRV.json) | 313 | 320 | 313 | 317 | 320 | 7 |
| [La Réserve, autres graines et décalage](RSRV-replication.json) | 317 | 320 | 317 | 319 | 320 | 3 |
| Total | 941 | 960 | 941 | 953 | 960 | 19 |

- Pour réussir les **deux câblages** d'un même plateau, RS-05E réussit 461 paires sur 480, RS-05F en réussit 480. Aucun échec inverse. Sur les 941 réussites communes, le coût passe de 2 912 à 2 916 gestes. Deux essais coûtent deux gestes de plus.
- À résultat égal, l'annulation systématique exige 950 Undo et 4 846 gestes en tout. RS-05F en exige 19 et 2 992 gestes en tout. Sur 931 retours distinctifs l'agent choisit de poursuivre. Les dix autres essais ne nécessitent pas de décision de ce type.
- Par rapport à RS-05E, 17 des nouveaux succès utilisent effectivement Undo. Deux autres viennent d'un changement de première carte. Sur ces deux plateaux, l'autre câblage exige maintenant une annulation. Cela explique les 19 Undo. À ouverture identique à RS-05F, oublier la preuve après Undo fait perdre précisément les 19 essais avec annulation. À ouverture identique à RS-05E, la seule décision après retour récupère 12 échecs.
- Les 19 annulations observées sauvent une suite devenue impossible. Le choix d'annuler une suite encore gagnante mais trop longue est testé séparément sur un graphe. Les profils de coût ne mesurent pas le temps CPU.

## Portée

Les six niveaux normaux de chaque jeu, rejoués par BrowserV6Agent depuis L1 avec Undo disponible, gardent les clics et les indices dans les plans de RS-05E. Les Relais garde 2 + 2 + 3 + 3 + 3 + 3 = 16 gestes. La Réserve garde 2 + 2 + 3 + 3 + 4 + 4 = 18. Aucun Undo n'y est utile. Il s'agit de parcours natifs sans navigateur.

Les 4 800 essais des cinq politiques emploient directement les fonctions de décision sur les observations du simulateur. Les [contrôles natifs](check.mjs) rejouent six paires dans le service avec tickets, dont des sessions pas à pas. Ils vérifient aussi un refus d'Undo, un budget trop court et une restauration corrompue. [Le rejeu des différences](gains.mjs) a confirmé les [21 cas](gains.json) où RS-05E ou le témoin avec oubli échoue. Chaque cas a été joué deux fois dans le service natif, avec et sans le contrôle. Le moteur retrouve les 19 échecs de référence puis réussit les 21 cas avec le contrôle, y compris à la difficulté 5 de La Réserve. Les références de session aléatoires sont comparées pendant l'exécution et retirées des exports.

Le transfert du choix est mesuré entre des relais binaires et des cuves cycliques, avec d'autres palettes, positions, effets et répartitions. Les deux environnements partagent la présentation en cartes et la commande de clic. [Le test de chemins orientés](../../../../tests/sic-reversible-exploration.test.ts) exerce le même arbitre sur trois hypothèses et des coûts de déplacement, uniquement au niveau symbolique. Un transfert de bout en bout dans une famille indépendante, une règle cachée susceptible de changer et la généralisation aux 109 jeux restent ouverts.

## Reproduction avec Node 24

```powershell
$f = 'docs/diagnostics/sic-raisonnement-symbolique/rs05f'
$sha = '43956f4fc22c3023546b92f94eee704f8f4e3d92'
node --test tests/sic-reversible-exploration.test.ts tests/sic-conditional-choice.test.ts
node "$f/measure.mjs" RLAI $sha
node "$f/measure.mjs" RSRV $sha
node "$f/measure.mjs" RSRV $sha replication
node "$f/check.mjs"
node "$f/gains.mjs"
```

Le comparateur vérifie les sources contre le commit figé. Chaque ligne paired contient difficulté, graine, côté, décalage, cinq nombres de gestes dans l'ordre du tableau (signe négatif en cas d'échec), puis le nombre d'annulations de RS-05F.