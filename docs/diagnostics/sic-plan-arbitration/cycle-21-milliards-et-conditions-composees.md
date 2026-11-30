# Grammaire au milliard et apprentissage de conditions composées

Ce cycle entraîne et mesure un opérateur de raisonnement du moteur à partir des mondes générés. Il étend aussi la grammaire physique. Les deux résultats ont leurs propres mesures. Les niveaux officiels de SS10 à SS25 ne servent ni à la construction du corpus ni à l'ajustement du moteur. [Campagne précédente](cycle-20-generation-compositionnelle.md)

## Niveaux reconstructibles

Un niveau est adressable par la structure des quatre groupes de commandes, l'état initial de chaque groupe, le type des sorties, le mode d'accès initial et la topologie des buts. Le générateur respecte la contrainte du noyau natif qui rattache chaque plaque à un seul circuit. Les groupes agissent sur plusieurs circuits par déplacement physique de plusieurs poids. Chaque circuit peut commander une porte ou une plateforme dans les deux polarités, ou un piston qui transforme une charge en appui durable.

Les types d'accès au Barde sont le sol ouvert, l'appui créé par la poussée du Guerrier et l'appui créé par réflexion. Dans le dernier cas, le Guerrier déplace d'abord le miroir et le faisceau peut alors transférer une charge dans la coupure. La galerie terminale ajoute un chemin commun entre les buts. Dans son contrôle physique, le même pas à proximité d'un but est refusé dans la version séparée et permet d'atteindre un autre but dans la version galerie. Le témoin ordinaire et l'autre affectation représentent deux choix exploitables pour le moteur.

L'énumération trie les colonnes de câblage puis déduplique les états initiaux des groupes équivalents. Les voies communes et séparées ont des transitions différentes. Les sorties sont distinguées par leurs emplacements et les acteurs qui les utilisent dans le témoin nominal. Les décomptes utilisent le produit exact de ces domaines. Les 8,6 milliards d'adresses n'ont pas été instanciées en mémoire ni jouées une par une. [Générateur](../../../scripts/sic-compositional-level-grid.mjs) · [Espace adressable](../../../scripts/measure-sic-billion-levels.mjs)

| Famille | Adresses physiques |
| --- | ---: |
| Buts séparés | 4 300 318 225 |
| Galerie terminale commune, de deux à cinq acteurs | 4 300 318 200 |
| Total | **8 600 636 425** |

L'adresse 1 000 000 000 matérialise un niveau à cinq acteurs et produit une victoire témoin en 311 gestes dans la session de jeu qui rend les vues publiques. La même adresse dans le catalogue galerie produit une autre victoire en 277 gestes. Les campagnes reconstruisent un échantillon stratifié et vérifient **33 817 victoires physiques**, sur **7 257 592 gestes**. Ce compte couvre 24 601 niveaux à buts séparés et 9 216 niveaux galerie.

La suite de restauration coupe les parcours à un effet visible. Elle joue undo, compare la vue publique et les droits de jeu, rejoue la commande et vérifie la même conséquence avant de poursuivre jusqu'à la victoire. Elle établit **810 restaurations exactes sur 304 niveaux**, dont 96 avec réflexion, 111 avec piston et 194 avec changement de phase de plateforme. Plusieurs effets peuvent être attestés par une même restauration. Une suite de **24 cas létaux** croise fermeture par piston ou retrait d'une plateforme, deux polarités et un à trois contrôleurs. La commande prématurée perd la partie. Undo restaure la vue et une autre séquence gagne. Ces tests attestent l'environnement et la reproductibilité des expériences. Le réemploi autonome de ces preuves après récupération a sa propre qualification. [Tests de récupération après un vrai échec](../../../tests/sic-generated-hazard-recovery.test.mjs)

## Ce que le moteur compose désormais

Le composeur reçoit un état public des commandes et une sortie mesurée. Il conserve les conditions compatibles, en distinguant « toutes les commandes requises », « au moins une » et les deux polarités. Une expérience ne rapporte de l'information que si deux hypothèses prédisent des retours différents. Le moteur choisit parmi les affectations atteignables et préfère l'essai qui écarte le plus d'hypothèses dans le pire cas. Des retours contradictoires ferment l'ensemble d'hypothèses. Le plan dérivé est alors invalidé.

Lorsqu'une relation conjointe est identifiée, le planificateur du moteur peut maintenir un premier contrôle sans exiger qu'il produise déjà l'effet. Il marque ce point comme étape intermédiaire, ajoute un second prérequis avec un autre acteur, fait franchir le passage par un troisième et poursuit les objectifs des deux contrôleurs. Dans un monde physique, l'ancienne représentation à une seule plaque prédit à tort une porte ouverte avec un seul poids. La relation mesurée évite ce faux passage et le plan du module se rejoue jusqu'au score réel. Un test distinct vérifie le stationnement temporaire des contrôleurs, qui doivent ensuite quitter les plaques pour atteindre leurs propres buts. Les tickets continuent de vérifier la position et la phase observée au moment d'exécuter le mouvement.

La campagne d'inférence teste 318 448 effets sur les tables du noyau natif, sous les deux polarités. Ces occurrences partagent 30 tables de vérité distinctes dans le domaine à quatre entrées. Un modèle à un seul contrôle en représente 73 120. Le modèle composé en retrouve **245 328 de plus** avec au plus **six** expériences par table. Les 3 233 186 prédictions restantes sont vérifiées sur des entrées qui n'ont pas servi au choix de la loi. Une contradiction est introduite dans chaque cas pour tester le retrait de la prédiction. Cette mesure porte sur l'inférence avec des affectations atteignables fournies au banc. La perception et la découverte autonome des bonnes expériences sont mesurées séparément. [Opérateur](../../../src/sic/condition-composition.ts) · [Campagne d'inférence](../../../scripts/measure-sic-condition-composition.mjs)

## Transfert autonome

Les arènes comparatives parlent au véritable service SIC avec ses observations pixelisées et ses commandes autorisées. Il reçoit une partie à la fois. Les métadonnées des circuits, les niveaux internes et la solution du constructeur restent dans le banc. Une coupe expérimentale du sélecteur de gestes stationnaires a donné les mêmes traces sur huit salles et a été retirée du candidat. La version finale conserve **2/8** à 64 gestes sur la suite précédente et **0/4** à 128 gestes sur la réserve de mondes nouveaux. Les douze traces sont identiques à la référence à ces budgets. Aucun ticket d'expérience sur une condition composée n'a été ouvert dans cette suite. Ce résultat circonscrit le gain au raisonneur testé avec des observations déjà structurées. Le raccord entre retour pixelisé, acquisition de groupes de commandes et déclenchement autonome d'une expérience reste ouvert. [Lanceur public](../../../scripts/measure-sic-billion-native.mjs) · [Reçu des comparaisons et des campagnes](cycle-21-recu-couverture.json)

Les campagnes suivantes doivent augmenter les victoires sur plusieurs familles réservées et préserver les victoires de continuité avant toute promotion. La grammaire sait maintenant croiser réflexion mobile, superposition de poids et de commandes, choix d'affectation des buts, cascades et restauration. Elle garde une composition structurée autour de circuits et d'appuis. Les rétroactions durables, la dissimulation de plusieurs fonctions sous l'aura et la révision autonome de faits après récupération restent des dimensions ouvertes. Un produit plus large doit augmenter la diversité de ces cas, mesurée par des contrastes physiques.

## Reproduction

```sh
node scripts/measure-sic-billion-levels.mjs scan separate.json 2048 separate
node scripts/measure-sic-billion-levels.mjs scan gallery.json 768 gallery
node scripts/measure-sic-billion-levels.mjs recover recover.json 16 separate
node scripts/measure-sic-billion-levels.mjs recover recover-gallery.json 8 gallery
node scripts/measure-sic-billion-levels.mjs exhibit specimen.json 1000000000
node scripts/measure-sic-condition-composition.mjs conditions.json
node scripts/measure-sic-billion-native.mjs reserve native-reference.json 62f67523cd65ac5ba04c9ed65378f4ec3d8ee041
node scripts/measure-sic-billion-native.mjs reserve native-candidate.json
node --test tests/sic-condition-composition.test.ts tests/sic-generated-hazard-recovery.test.mjs
```
