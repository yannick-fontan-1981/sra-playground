# Cycle 36 — Consommer une arrivée avant de relâcher l’appui

Le candidat SIC natif `a49b78d2d268212aa313961734ff2920ec95b1f3` gagne huit arènes synthétiques au budget de 48 opérations et 60 secondes actives. La référence `443108f7a19c8454a361ca610c36b6ff7d838dab` n’en gagne aucune. Les deux moteurs reçoivent les mêmes pixels et commandes publiques, avec undo et reset disponibles. Aucun niveau officiel SS10–SS25 n’est instancié. [Reçus appariés](cycle-36-recu-arrivees-natives.json)

## Deux défauts distincts

Sur un plateau clairsemé, la silhouette du partenaire est dessinée au-dessus d’un cadre de piston. Les quatre coins gardent la couleur du cadre. L’ancienne lecture exigeait localement le fond du sol pour associer les deux silhouettes. La nouvelle lecture conserve la forme de l’acteur sélectionné et utilise un témoin visible de piston sur la même grille pour expliquer la bordure du partenaire. Le test permute trois palettes et retire le seul piston visible à silhouettes identiques. Dans cette dernière situation la nouvelle lecture s’abstient.

La correction visuelle permet de choisir et d’actionner une plaque. Le premier rejeu du correctif visuel seul atteint l’arrivée, puis retourne à l’objectif du contrôleur avant le passage du partenaire. La libération referme le dispositif et annule son déplacement. Dans le candidat final, SIC inscrit l’obligation à partir de la paire de retours, quand l’occupation de la plaque et le déplacement distant sur une case précédemment fermée sont observés ensemble. Il vérifie la position du contrôleur, puis sélectionne le partenaire arrivé. Si le sens de son geste reste inconnu, il le teste unitairement en maintenant le contrôleur en place. SIC ne reprend le but du contrôleur qu’après avoir vu le partenaire sur l’objectif libre.

## Victoires à budget égal

| Arènes synthétiques | Référence | Candidat | Coût des victoires |
| --- | ---: | ---: | --- |
| Une, trois et six couches, liaison efficace à gauche | 0/3 | 3/3 | 20 gestes chacune |
| Une, trois et six couches, liaison efficace à droite | 0/3 | 3/3 | 35 gestes chacune |
| Géométrie réfléchie et palette permutée, noyau SS10, Guerrier et Voleur | 0/1 | 1/1 | 35 gestes |
| Géométrie réfléchie et palette permutée, noyau SS11, Guerrier et Magicien | 0/1 | 1/1 | 19 gestes |

Dans les trois cas avec liaison à gauche, le contact du geste 12 déplace le partenaire. Au geste 16, le partenaire atteint la sortie et le contrôleur tient encore la plaque. Dans les trois cas avec liaison à droite, le geste 12 ne déplace pas le partenaire. Le passage est acquis au contact 31 et consommé au geste 33. La comparaison shadow vérifie les images avant et après chaque geste et réapplique les récupérations. La référence effectue elle aussi des contacts dans plusieurs cas. La différence décisive mesurée est la conservation de l’accès jusqu’à sa consommation.

Cette qualification couvre l’articulation **maintenir l’appui, consommer l’arrivée, puis reprendre le but du contrôleur** pour deux modes de déclenchement, trois profondeurs et deux noyaux d’origine. Les mêmes règles peuvent produire d’autres dépendances dans les niveaux officiels. Le registre du cycle 35 conserve ses obligations de preuve sur chacun des 128 départs. Le candidat reste sur la branche expérimentale.

TypeScript et les deux tests ciblés passent. Les 43 tests du fichier d’acteurs donnent 39 succès. Les quatre échecs donnent les mêmes assertions sur le parent `fe9916a7`, dont deux absences de proposition après respectivement 101 et 313 gestes. Les rejeux à six couches et du noyau SS11 reproduisent leurs empreintes. Le contrôle complet de continuité, qui utilise les jeux protégés et exclut SS10–SS25, reste en cours à la publication de ce dossier.

## Reproduction

```sh
node scripts/measure-sic-layered-roster.mjs resultat.json 6 1 0
node scripts/measure-sic-layered-roster.mjs reference.json 6 1 0 443108f7a19c8454a361ca610c36b6ff7d838dab
node scripts/measure-sic-held-arrival-transfer.mjs transfert-ss10.json 10 6391 0 7
node scripts/measure-sic-held-arrival-transfer.mjs transfert-ss11.json 11 16943 1 11
```
