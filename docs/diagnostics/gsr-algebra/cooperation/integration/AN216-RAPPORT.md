# AN205–216 · Différencier les rôles des éléments inconnus

**146 niveaux gagnés sur 923, aucun gain et aucune perte face à AN204 après correction.** La première version en perdait un. Les essais supplémentaires ont modifié des gestes sur 41 jeux. La plupart n’ont pas provoqué de réaction exploitable. Les procédures protégées et les trajets de contact gardent la priorité. Le solveur SIC ne choisit aucune commande.

[Essai initial](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50844192273) · [Essai corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50845954675) · [Source corrigée](https://github.com/yannick-fontan-1981/sra-playground/commit/1a4f48a0694e4139c71a6c01fb7dc5b45d05a2fd) · [Rôles des 137 jeux](AN216b-roles.csv) · [137 jeux](AN216b-games.csv) · [923 niveaux](AN216b-levels.csv) · [Rôles et divergences](AN216b-pairs.json) · [Relectures](AN216b-replay.json)

## Ce qui change dans les parties

Les trois variantes de chaque campagne repartent du niveau 1 sur les 137 jeux, avec les mêmes graines, commandes publiques et budgets. Le témoin reproduit les commandes, états et stratégies d’AN204. Le modèle en observation seule reproduit ce témoin. L’arbitrage actif peut proposer un autre geste pendant l’exploration. La seconde campagne est une vérification sur le même catalogue, après analyse d’une régression.

| Pilote | Niveaux tentés | Gagnés | Jeux avec un gain de niveau face à AN204 | Actions |
|---|---:|---:|---:|---:|
| AN204 rejoué | 268 | 146 | — | 8 732 |
| Rôles sans arbitrage | 268 | 146 | 0 | 8 732 |
| Premier arbitrage AN216 | 267 | 145 | 0 | 8 757 |
| Arbitrage corrigé AN216b | 268 | 146 | 0 | 8 746 |

Sur AN216b, 46 jeux comptent un crédit et 15 sont terminés. 122 niveaux arrêtés et 655 non atteints. Les 55 capacités appelées se répartissent en 41 sur le chemin de décision, 3 en prévision et 11 au retour. Aucun élargissement du total des 443. Les 28 cohérences se déclenchent. C12, C18 et C25 restent sans verdict actif décisif.

**Effet propre sur les gestes.** Les 86 interventions du classement des rôles incluent 19 réactions locales, distantes ou couplées. Les 47 premières commandes différentes sur 268 niveaux comparables donnent dix réactions immédiates obtenues et quatre perdues, hors changement de niveau. Sur ONDE L2 le témoin gagne au geste où le pilote actif tente une sonde inerte, puis le pilote gagne un geste plus tard. Les 47 premiers écarts comprennent 33 essais inertes du pilote actif, sept retours locaux, quatre distants, deux couplés et un cas ambigu. Les gestes supplémentaires sont donc loin d’être tous utiles.

| Niveaux déjà gagnés par une séquence différente | Gestes AN204 | Gestes AN216b |
|---|---:|---:|
| LOGI L2 | 64 | 64 |
| TICT L2 | 21 | 21 |
| REWI L1 | 78 | 80 |
| REWI L2 | 71 | 72 |
| EVAS L2 | 64 | 74 |
| THER L1 | 38 | 38 |
| ONDE L2 | 15 | 16 |

Ces écarts prouvent que les commandes diffèrent, sans établir l’existence d’une deuxième stratégie indépendante. Aucun de ces parcours ne raccourcit la solution. EVAS L2 illustre la faiblesse de la simple réaction comme mesure de progrès. Le premier geste différent produit un effet alors que le témoin reste inerte, mais la solution demande dix gestes de plus.

## Rôles observés sur AN216b

Les 4 712 tests directs sur 95 jeux comprennent les gestes des procédures existantes et ceux que la nouvelle politique a choisis. Sur 1 823 tests visant des composantes dépourvues de lien de prédiction AN204, 571 donnent une réponse locale, distante ou couplée. Les chiffres portent sur des occurrences répétées, pas sur des objets uniques.

| Observation directe | Nombre | Prudence d’interprétation |
|---|---:|---|
| Clic inerte | 3 105 | Le site pourrait être passif ou désactivé. |
| Changement local | 851 | Le site peut se manipuler ou réagir visuellement. |
| Changement ailleurs | 637 | Le lien de commande est une hypothèse. |
| Changement d’un partenaire avec témoin stable | 34 | Le contact suggère un couplage. |
| Indéterminé ou changement de niveau | 85 | Aucun rôle appris pour ce geste. |

642 occurrences d’indicateurs possibles se concentrent sur 333 gestes dans 65 jeux. Le test a vu un premier clic sans effet, puis une autre commande associée à un changement au même site. Plusieurs sites peuvent réagir ensemble. On compte 127 changements dès le geste suivant, potentiellement retardés. Aucun n’est attribué automatiquement au clic précédent. Quatorze réponses différentes à un même clic initialement inerte ont été relevées dans neuf jeux. Le moteur repère un changement de contexte mais n’en connaît pas encore la condition nécessaire. 237 tests utilisent une classe dont le dernier exemple exploitable vient d’un niveau antérieur, dans 28 jeux.

**Appariements et buts.** Sur 113 914 correspondances orientées envisagées, avec répétitions, 2 400 présentent un changement simultané des deux empreintes. Le contrôle exige un seul départ et une seule arrivée de la signature correspondante. Deux gestes satisfont ce critère, DAME L2 au ticket 14 par clic et SS09 L2 au ticket 57 par déplacement. DAME L2 est gagné, SS09 L2 échoue. L’occupation observée est distincte de l’identification d’une condition de victoire. Les deux gestes sont issus du pilote existant.


## AN205–207 · Des éléments aux questions

Point de départ sur AN204, 519 gestes d’exploration après une réponse inerte dans les 24 premiers tours de 71 jeux. Le classement des sondes de rôle examinait jusqu’à six candidats précoces. Sur GARE L1, par exemple, les premiers essais étaient restés sans effet. Ce lot garde les procédures déjà engagées, les comparaisons contrôlées et les itinéraires. Il travaille sur les clics exploratoires encore libres.

Le graphe de [SemanticWorld](../../../../../src/gsa/semantic-world.mjs) reçoit les rôles possibles de chaque composante. Indicateur et décor sont initialement compatibles. Un élément avec une sonde publique fraîche peut aussi être manipulable ou commander un effet à distance. Des relations visuelles donnent une hypothèse de couplage. Les correspondances par translation donnent deux rôles supplémentaires, participant et destination. Une composante sans lien visuel peut donc faire l'objet d'une investigation. Ces rôles sont des schémas programmés. Leur instanciation et la hiérarchisation des essais dépendent des observations.

## AN208–210 · Qu’est-ce qui départage les rôles ?

| Retour observable | Lecture retenue pour le test | Limite |
|---|---|---|
| Changement du masque visé | Manipulation possible | Un simple surlignage peut avoir le même effet. |
| Changement ailleurs | Commande à distance possible | Le temps ou une autre cause peut aussi modifier l’écran. |
| Partenaire modifié et témoin stable | Couplage localisé possible | Test d’une correspondance précise, sans preuve de nécessité. |
| Clic inerte | Indicateur et décor restent compatibles | Aucune conclusion permanente. |
| Changement d’un site précédemment inerte après une autre commande | Indicateur candidat | Un effet retardé reste possible. |
| Départ et arrivée uniques d’une forme à la position appariée | Occupation possible | L’utilité de l’arrivée reste à prouver. |

Un résultat de niveau, une taille d’image différente ou une comparaison ambiguë n’alimentent pas les compteurs de rôle. Le cas de couplage à témoin stable est prioritaire si plusieurs liens ont été sondés simultanément. Les mesures portent sur des empreintes visibles. L’identité d’un objet après occultation n’est pas acquise. Une réaction retardée au geste suivant est enregistrée sans crédit causal au premier geste.

## AN211–213 · Mémoire et décision

[RoleInquiry](../../../../../src/gsa/role-inquiry.mjs) conserve dans le jeu les fréquences des quatre réponses immédiates par classe structurelle. Une classe décrit le type de masque, ses proportions, la multiplicité et les schémas relationnels disponibles. Les positions, la couleur absolue, les codes de jeux et les niveaux ne font pas partie de cette clé. Un second compteur distingue début, changement ou inertie au tour précédent. Il prend la priorité à partir de deux observations exploitables dans ce contexte. Les associations précises du site restent locales au niveau.

Pour les quatre réponses, la fréquence lissée vaut pᵢ = (nᵢ + 1) / (Σn + 4). La priorité combine le désaccord attendu entre deux réponses (1 − Σpᵢ²), la probabilité d’une réaction (1 − pᵢₙₑᵣₜₑ), un bonus de 0,12 pour un témoin, 0,15 pour un site ayant réagi à un autre geste et un retrait de 0,32 par essai exploitable de la classe dans le niveau. Ces poids sont des choix expérimentaux. La formule ne mesure pas un gain causal ou un gain de victoire.

Le pilote examine un représentant par classe, exclut les commandes déjà essayées, conserve une exploration visant déjà la classe préférée et ne déplace que les gestes libres après une réponse inerte. Il reste au moins deux actions. Le plafond est de trois remplacements par niveau, dans le premier tiers du budget avec une fenêtre de 4 à 24 gestes. Une procédure protégée conserve sa priorité. La variante d’observation calcule les possibilités sans les exécuter et sans consommer ce quota.


## Ce que révèle l’essai initial

Sur [AN216](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50844192273), 48 niveaux montrent une première commande différente parmi 265 niveaux comparables. 143 remplacements sur 44 jeux, 30 réactions classées comme locales, distantes ou couplées. Au premier geste différent, neuf changements d’image obtenus et six perdus. Résultat global de 145 contre 146, sans gain. La fréquence des réactions ne suffit donc pas comme objectif.

**Régression UPST L1.** Après sept gestes sans changement, une nouvelle sonde a pris la place d’une action visant une composante encadrée. Trois essais successifs sur des éléments encore sans relation ont échoué. Le geste initialement choisi au tour 8 a été repoussé au tour 11. Le témoin gagne en 24 gestes. L’essai s’arrête au budget de 36 gestes. Ce décalage suivi d’une divergence du parcours est constaté sans attribuer tout l’échec au seul coût des trois clics.

**Correction AN216b.** Un seul remplacement est permis tant que l’image reste inchangée. Quand l’action du pilote cible un des candidats du graphe, une proposition sans lien ne peut plus supplanter un candidat relié. Une commande dont la famille prédit une réponse non inerte est aussi protégée. Les règles ne dépendent d’aucun nom de jeu, couleur fixe, position ou niveau. L’échec initial et ses reçus restent archivés. La correction a été choisie après observation du premier essai, sur le même catalogue. Les deux essais ne constituent donc pas deux échantillons indépendants.

## Évaluation des prévisions

L’évaluation compare les distributions de probabilité des quatre retours sur les mêmes gestes. Le score de Brier est la somme, sur les quatre issues, des carrés des écarts entre la probabilité et le verdict binaire, puis la moyenne sur les gestes classables. Plus le score est petit, mieux c’est. Tous les compteurs sont lus avant le retour puis mis à jour. Un cas indéterminé est exclu pour toutes les méthodes. Les occurrences peuvent être corrélées.

La quatrième méthode est un diagnostic **hors pilote** conçu après le premier essai. Elle part de la fréquence globale lissée du jeu. Chaque classe puis chaque contexte hérite du parent avec quatre observations fictives, une masse totale égale au nombre d’issues. Pour chaque issue i, la distribution devient (nombre local i + 4 × probabilité parent i) / (total local + 4). Ce partage réduit le poids des classes encore peu observées. Les données imbriquées utilisent plusieurs fois le passé, sans prétendre à une indépendance statistique. Cette variante n’a changé aucun geste et ne reçoit aucun crédit de niveau.

| Méthode | AN216, 4 611 retours | AN216b, 4 627 retours |
|---|---:|---:|
| Fréquences globales du jeu | 0,3415 | 0,3421 |
| Classe visuelle et relationnelle | 0,3903 | 0,3906 |
| Classe et contexte du geste précédent | 0,4028 | 0,4011 |
| Partage hiérarchique hors pilote | **0,2441** | **0,2453** |

Sur AN216b, l’erreur baisse de 28,3 % face aux fréquences globales. L’avantage porte sur la prévision de la réponse immédiate, pas sur la réussite des niveaux. Les 3 166 prédictions majoritaires correctes sur 3 517 cas non ex æquo ne sont pas directement comparables au score probabiliste, qui inclut tous les retours classables.

## AN215–216 · Contrôles natifs et archivage

Les deux campagnes totalisent 822 parties natives. Chacune emploie 72 lots indépendants sur GitHub Actions, au plus 20 simultanés, les jeux en série dans chaque lot et un worker par jeu. L’essai initial prend 338 secondes murales pour 5 257 secondes cumulées de lots de rejeu. La correction prend 360 secondes murales pour 5 209 secondes cumulées. Les sommes des temps internes des niveaux corrigés sont de 471,2 secondes pour AN204 rejoué, 489,5 pour le mode observateur et 485,5 pour le mode actif. La variation de charge des machines ne permet pas de conclure à un gain de vitesse.

Les contrôles locaux complémentaires rejouent depuis le niveau 1 les jeux ayant des prévisions avec témoin, des divergences, des changements d’indicateur ou des occupations détectées. Les gestes et les empreintes des états sont vérifiés, ainsi que les masques visés par les sondes, le changement des indicateurs témoins et les départs et arrivées. Le compte rendu distingue [les 171 relectures initiales](AN216-replay.json) et [les 165 relectures corrigées](AN216b-replay.json), chacune portant sur 83 jeux. UPST a aussi été rejoué séparément dans les trois variantes corrigées, avec un crédit et 33 gestes sur le parcours depuis L1, dont 24 pour L1. Les trois parcours s’arrêtent au deuxième niveau.

La vérification hors ligne recompte chaque classe de rôle avant d’ajouter son retour, compare à nouveau le mode sans arbitrage au témoin et vérifie les CSV. Pour la correction, elle vérifie également la protection des commandes déjà reliées et l’absence de deuxième intervention consécutive sur une scène inerte.

## Réévaluation avant AN217

> **Mise à jour du chantier.** La [feuille de route AN217–AN288](CHANTIER-ONTOLOGIE.md) donne désormais la priorité à l’ontologie du monde. La recommandation initiale ci-dessous est conservée pour retracer la décision. Le transfert inter-jeux approfondi est prévu en AN256–258.

**Priorité recommandée.** Relier la discrimination à une précondition d’objectif. Pour un indicateur candidat, rechercher ce qui peut faire varier son état et ce qui devient accessible après cette variation. Pour une occupation, prédire ce qu’elle permet de faire de plus. Vérifier sur un autre objet ou une autre famille si le sens attribué survit au changement de contexte. Le passage à AN217–228 peut ainsi transférer une relation entre action, mécanisme et but au lieu de transférer une préférence de clic.

Conserver la version corrigée comme variante expérimentale. De nouvelles sondes ne justifient pas leur coût par la seule augmentation des réactions observées. Avant d’activer le partage hiérarchique dans le pilote, le comparer en décision réelle à AN204 et AN216b, à budgets égaux. Mesurer crédits gagnés, crédits perdus, coût des victoires conservées et probabilité d’une réponse informative. Contrôler aussi les effets différés et les changements synchronisés qui rendent l’attribution causale fragile.

**Limites restant ouvertes.** La décoration n’est jamais établie par le silence seul. L’indicateur n’est pas encore isolé d’une animation globale. L’identité sous occultation, la fonction de destination et la nécessité d’une activation restent partielles. Les classes de rôle sont définies à l’avance. Les deux comparaisons ont réutilisé le même catalogue et ne démontrent pas la généralisation à des jeux jamais vus.

## Reproduction

Node 24, depuis la racine. Les vérifications hors ligne emploient les archives de cette branche. Les relectures supplémentaires nécessitent les moteurs natifs locaux et les dépendances des jeux.

```powershell
$lab='docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an216.test.mjs" "$lab/an204.test.mjs"
node "$lab/an96-verify.mjs" AN216
node "$lab/an96-verify.mjs" AN216b
node "$lab/an96-view.mjs" AN216b.html AN216b
node "$lab/i1-evidence.mjs" unpack "$env:TEMP/an216b-check" "$lab/AN216b-native.br"
$env:GSA_REPLAY_PHASE='AN216b'
node "$lab/an-replay.mjs" "$env:TEMP/an216b-check" UPST AN216b active observe base
node "$lab/an204-replay.mjs" "$env:TEMP/an216b-check" "$env:TEMP"
```

Les 135 tests, le contrôle TypeScript et la continuité sur 35 journaux historiques passent. Les essais synthétiques incluent deux transferts avec variation de position, taille, couleur et commande, une réponse commune ambiguë, une contradiction entre gestes, une occupation unique et une identité indécidable lors d’un déplacement collectif. Aucun nouveau jeu, aucune modification du site et aucune fusion sur main.
