# M17 à M24 — Ce que GSA retient d'une réparation

Sur les 112 départs du niveau 7, deux localisations supplémentaires dépendent d'un transfert entre les groupes SS et HD. Avant adaptation, le transfert exact provoque aussi une attribution erronée. La version avec adaptation donne 112 positions initiales correctes pour 199 gestes, le même nombre de gestes que sans mémoire. Le contrôleur a reproduit les deux gains avec deux exemples par sens de transfert.

Il s'agit d'une mesure de localisation sur des épisodes courts. Les jeux partagent des conventions de déplacement et de dessin. Quatre directions partent de la même scène dans chacun des 28 jeux, dont 25 variantes SS. Ces observations ne mesurent ni les niveaux gagnés, ni la généralisation à n'importe quel univers.

## M17 — Du défaut de modèle à une méthode réutilisable

[Registre source](M17.json) · [Mémoire](../../src/gsa/method-memory.mjs) · [Décision](../../src/gsa/memory-episode.mjs)

Les 560 épisodes des niveaux 1 à 5 commencent chacun sans mémoire. Le module observe les décisions de M16. Il retient une réparation quand deux déplacements opposés transportent puis ramènent la même relation visible. Il relie l'insuffisance initiale au moyen qui a fonctionné, par exemple l'absence de grille à un déplacement inversé ou la réfutation d'un centre fixe à une origine mobile. Il enregistre trois empreintes d'images, la méthode, le type de lacune, les égalités entre échantillons et le nombre minimal de points modifiés aux deux extrémités.

Les 84 observations retenues donnent 60 preuves après dédoublonnage. Les codes de jeux et les niveaux restent dans l'enveloppe du juge. La mémoire transporte les empreintes pour la provenance et le dédoublonnage. Le choix dans une autre scène repose sur les relations entre les points et les preuves positives ou négatives. Les positions, la palette et le pas de déplacement sont liés à nouveau dans la cible.

Les échantillons sont ordonnés par centre, avant, arrière et deux côtés selon la commande. Chaque chiffre indique le premier emplacement de la même couleur. Dans 01000, seul le point avant diffère du centre. Dans 01111, le centre diffère des quatre autres. Ces deux partitions ont été observées dans les données. Le concepteur a choisi les cinq points, les rotations admissibles, le test de transport d'une majorité et la tolérance d'une occultation par rapport au minimum appris.

Le rapprochement produit une question C17 et une prédiction avant le geste. Si une expérience locale teste déjà ce retour, les deux hypothèses utilisent la même action. Le retour doit reproduire la relation orientée et faire disparaître le motif arrivé. Une correspondance directionnelle indépendante a priorité sur une région symétrique. Une petite partie à l'intérieur d'un corps déjà suivi ne suffit pas à le remplacer. En cas d'ambiguïté persistante, la recherche locale garde la main.

Un échec de rappel compte contre la partition dans le contexte de la lacune cible. Les preuves de réparation locales sont les seules à établir une méthode. Un succès de rappel ne peut pas s'autovalider. La version exacte suspend une partition quand les échecs atteignent le nombre de preuves sources. Une variante par permutation est suspendue au premier échec pour cette lacune. Deux observations identiques ne votent qu'une fois. La mémoire est bornée à 2 048 entrées et ne remplace pas les plus anciennes à saturation.

## M18 à M20 — Exclure le jeu évalué

[Développement au niveau 5](M18.json) · [Protocole M19](M19-protocol.md) · [Résultat prospectif](M19.json) · [Contrôleur](M20.json)

Au développement, la recherche trop permissive demandait 43 gestes supplémentaires pour quatre gains. Une variante plus stricte confondait quatre fois un détail interne avec le corps dans HDDM. La prise en compte de l'échelle concurrente et du support a été réglée sur le niveau 5. Les résultats de cette ligne restent exploratoires. La version testée sur le niveau 6 a été figée dans 28c3c0f.

|Niveau et condition|Corrects|Erronés|Abstentions|Gestes|Tests de rappel|Retours visuellement confirmés mais mal attribués|
|---|---:|---:|---:|---:|---:|---:|
|5, référence M16|99|2|11|194|0|0|
|5, autres jeux des niveaux 1 à 4|105|1|6|198|17|0|
|6, référence M16|105|4|3|190|0|0|
|6, autres jeux des niveaux 1 à 5|111|0|1|186|27|0|
|6, autre groupe seul|105|4|3|190|19|4|

Les gains prospectifs sont SS02 direction 2, SS05 dans les quatre directions et SS25 direction 4. SS13 direction 4 reste ouverte. Dans SS05, le retour du fragment en (12,36) s'accompagne du retour d'un corps orienté en (9,33). La seconde hypothèse correspond à l'acteur. Un aller-retour exact peut aussi concerner un passager.

M20 part d'une seule acquisition du contrôleur sur SS01, niveau 2, direction 1. Le même contrôleur conserve la preuve après une frontière. Les autres contrôleurs la rechargent depuis JSON. Sur les six gains du niveau 6, les commandes, empreintes, observations et verdicts sont reproduits avec et sans mémoire. Cinq des six gains du niveau 5 le sont aussi. Dans SS24, le contrôleur arbitre en faveur de la commande 1 malgré la proposition 4. Voir divergent dans le registre. Toutes les directions restent disponibles.

## M21 à M23 — Transférer entre groupes

[Réexamen du niveau 6](M21.json) · [Protocole M22](M22-protocol.md) · [Niveau 7](M22.json) · [Sources et contrôle natif](M23.json)

Après M19, le concepteur autorise la transposition de deux emplacements quand au moins deux preuves distinctes soutiennent une partition. GSA engendre les partitions candidates, les confronte à la scène, puis teste la prédiction retenue. Le réexamen de développement au niveau 6 retrouve 111 positions correctes avec les seules sources de l'autre groupe. Le commit 55b3e49 fige la méthode avant l'ouverture du niveau 7. La mémoire provient toujours de M17.

|Niveau 7, 112 départs|Corrects|Erronés|Abstentions|Gestes|Tests|Confirmations visuelles|Cas corrects perdus|
|---|---:|---:|---:|---:|---:|---:|---:|
|M16 sans mémoire|110|0|2|199|0|0|0|
|Exclusion du jeu, rappel exact|111|1|0|198|31|30|1|
|Exclusion du groupe, rappel exact|110|1|1|198|15|9|1|
|Exclusion du groupe, adaptation|112|0|0|199|30|29|0|

Avec adaptation, le groupe SS passe de 99 à 100 cas corrects sur 100 et HD de 11 à 12 sur 12. Les quatre révisions comprennent deux gains de localisation et deux confirmations supplémentaires sur SS10 où une proposition initiale correcte existait déjà. Sur HDL2 direction 1, une prédiction transférée échoue et la méthode locale reste correcte.

M23 examine la qualité des sources avec le juge après apprentissage. Trois des 84 preuves brutes concernent un autre corps que l'acteur, toutes dans SS05. Le retour était réel. L'attribution du contrôle était erronée. Ces preuves sont restées dans le registre prospectif. Le contrôle réduit utilise uniquement deux départs par source, directions 1 et 4, avec acquisition par le contrôleur sur des images natives.

|Source des deux preuves|Cible au niveau 7|Effet vérifié dans le contrôleur|
|---|---|---|
|HDLE niveau 1|SS02 direction 2|01111 devient 01000. Le retour à (24,27) résout l'abstention.|
|HDLE niveau 1|SS10 directions 2 et 4|Le retour à (18,36) confirme une position déjà proposée.|
|SS01 niveau 2|HDLE direction 3|01000 devient 01111. Le retour à (49,38) lève l'ambiguïté.|
|SS01 niveau 2|HDL2 direction 2|Le rappel exact se trompe d'un pixel vertical. Plusieurs lectures concurrentes bloquent le remplacement et le test transversal local conserve (14,23).|

Les deux gains subsistent sans les preuves de SS05. Ils disparaissent quand on retire la mémoire ou qu'on interdit la transposition dans le contrôle réduit. Les gains tiennent à la combinaison de la méthode apprise et des opérations conçues. Aucune intervention HID nouvelle. L'invention autonome de l'opération de permutation et la détection autonome de toutes les erreurs sources restent ouvertes.

## M24 — Apprendre au fil des épisodes

[Deux ordres de passage](M24.json). Le module part d'une mémoire vide et la sérialise entre chaque départ du niveau 7. Dans l'ordre du panel, GSA rencontre SS02 direction 2 avant toute acquisition et termine à 111 corrects et une abstention. L'ordre inverse lui donne 112 corrects. Les deux séquences demandent 199 gestes et ne produisent aucune erreur de localisation. Ces essais réutilisent les mêmes scènes et autorisent l'apprentissage entre départs. Ils mesurent la dépendance à l'ordre.

## Utilisation et reproduction

Les modes sont expérimentaux. Le contrôleur habituel reste inchangé. Une frontière recrée les hypothèses locales. La persistance entre processus passe par l'export puis le chargement explicites du point de reprise. Le contrôleur ne choisit aucun fichier utilisateur.

~~~js
import {controller} from './src/gsa/controller.mjs';
const agent = controller(true, true, true, true, 'investigate-analogy');
agent.boundary();
// Boucle habituelle de propositions, arbitrages et retours publics.
const saved = JSON.stringify(agent.methodCheckpoint());
const resumed = controller(true, true, true, true, 'investigate-analogy', undefined, JSON.parse(saved));
resumed.boundary();
~~~

Le mode investigate-memory conserve le rappel exact seul. Dans les traces du contrôleur, agenda.identity.transfer contient la prédiction émise et returned.agenda.experiments.identity contient les preuves, la révision ou le refus. Les registres M18 à M22 distinguent les commandes, les décisions et les positions privées du juge. Le contrôle de reproduction compare les trajectoires, les attributions et les scores, dont les versions sans aucune preuve.

Avec Node 24 depuis la racine

~~~sh
node --test tests/meta/*.test.mjs
node scripts/meta/method-trials.mjs --learn
node scripts/meta/method-trials.mjs --compare
node scripts/meta/method-trials.mjs --compare --held
node scripts/meta/verify-methods.mjs
node scripts/meta/method-trials.mjs --compare --adapt
node scripts/meta/method-trials.mjs --compare --adapt --held
node scripts/meta/verify-analogy.mjs
node scripts/meta/continual.mjs
node scripts/meta/audit-methods.mjs
~~~

Sur un passage local de l'audit, le temps moyen par épisode avec moteur et juge est de 25,35 ms sans mémoire et 26,02 ms avec rappel exact entre jeux sur les niveaux 6 et 7. L'adaptation entre groupes prend 27,38 ms sur le seul niveau 7. Ces durées incluent la reconstruction du contrôleur expérimental d'épisode. Elles varient avec la machine et les autres calculs. Aucun gain de vitesse n'est établi. Le niveau 8 reste en réserve pour GSA.
