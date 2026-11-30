# Premier cycle de génération indépendante de mondes SIC

Le moteur actif de référence est **dbed4b56**. Le candidat **03654f7c** change un seul fichier source, le fournisseur d’acteurs. Tous les mondes de ce cycle sont générés hors de SS10–SS25. Leur génération réutilise la physique du moteur de jeu duo de SS08. Elle ne charge aucune salle de ce jeu et le regroupement des mondes ne dépend d’aucun nom de primitive, de démarche ou d’offre SIC. La branche est expérimentale.

[Module de génération](../../../scripts/sic-independent-worlds.mjs) · [Exécution et comparaison](../../../scripts/sic-independent-world-cycle.mjs) · [Campagne historique du candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46348715871)

## Ce que fabrique le générateur

Le module fabrique des couloirs et leurs jonctions, place des acteurs, des charges et deux destinations. Il combine les paramètres suivants avant toute exécution du solveur.

- **Terrain.** Sol fixe ou bras d’eau pouvant recevoir une charge qui devient un appui.
- **Câblage.** Aucune commande, une commande commune aux deux portes, deux poids simultanés sur un circuit commun, ou une commande indépendante par porte.
- **Polarité.** Une porte se ferme quand son circuit est pressé ou quand il est relâché. Avec deux circuits indépendants, chaque porte tire sa polarité séparément.
- **Géométrie.** Trois dimensions et placements de jonctions, comptés séparément des lois.

Exemple réel de la réserve, deux poids sur un circuit commun. Le fichier contient les deux positions des boutons en plus de cette carte. Ce diagramme montre des données de génération, destinées à l’évaluateur.

    #########
    #M......#
    #.#####.#
    #.o....g#
    #.#####.#
    #Wo....g#
    #########

Les deux destinations sont en (7,3) et (7,5), avec coordonnées de la carte avant centrage. Le circuit attend un poids à (3,3) et un à (3,5) en même temps. M et W sont les acteurs, o une charge, g une destination, # un mur. Le navigateur de test présente l’image native, les actions disponibles et le verdict habituel. L’identifiant public du monde est toujours le même, quel que soit le câblage.

### Séparer la génération, l’oracle et l’exécution SIC

1. La génération assemble les lois et produit une carte. La commande **certify** ou **grammar** n’importe aucun module SIC.
2. Une recherche exhaustive énumère les actions légales du modèle physique dans un processus séparé. Elle applique les transitions du jeu et rejoue tout témoin gagnant sur son interface publique. Une recherche arrêtée par son plafond d’états est comptée séparément.
3. L’évaluateur retire une famille de transitions, par exemple toute conversion d’une charge en appui ou tout changement d’état d’une porte. Une obligation est créditée si la recherche complète ne trouve plus de chemin au même budget. L’évaluateur peut ensuite analyser les vrais retours d’une partie SIC pour savoir quelles obligations ont été effectivement réalisées.
4. Le processus **native** charge une liste de mondes certifiés. Il vérifie l’empreinte de la carte et de l’ouverture. La liste ne contient aucune séquence de commandes. Le service SIC reçoit les observations publiques et émet les commandes via le même agent et le même contrôle d’autorité que le moteur actif. La référence est rejouée avec le seul fichier source différent réimporté depuis le commit de référence.

Le budget natif commun est **36 gestes, 180 secondes actives, un worker**. L’oracle emploie le même plafond de gestes et distingue sa propre limite de 160 000 états. Son état se déduplique sans orientation des héros dans ce fragment sans réflecteur. L’orientation y change le marqueur affiché, tandis que la direction du geste détermine le mouvement et la visée.

## Comparaison appariée

| Lot | Référence dbed4b56 | Candidat 03654f7c | Gestes consommés | Verdict |
| --- | ---: | ---: | ---: | --- |
| Développement, trois familles, deux mondes par famille | 4/6 | 5/6 | 164 → 150 | Gain dans un monde à un poids. |
| Réserve, trois familles absentes du développement | 1/6 | 1/6 | 210 → 210 | Aucune nouvelle victoire. Quatre trajectoires changent sur six. |
| Deux nouveaux câblages à polarités opposées | 0/2 | 0/2 | 72 → 72 | Trajectoires identiques. L’oracle a certifié les deux nouveaux besoins composés. |

Les deux mondes libres et les deux mondes où l’appui est créé par immersion sont gagnés par les briques existantes, avec empreintes identiques entre les moteurs. Un monde où l’ouverture résulte du relâchement est gagné par les deux en 30 gestes. Le premier monde à un poids passe de 36 gestes sans victoire à **22 gestes avec victoire**, pour un minimum de 15. Le premier écart est au geste 5. Le candidat pousse la charge sur la commande. Au geste 6, la porte s’ouvre. Le poids reste en place jusqu’à l’arrivée des deux héros. Dans le bras qui ajoute seulement la lecture des destinations couvertes, la trajectoire change mais l’ouverture reste transitoire et le monde reste perdu. Le second monde à un poids reste perdu.

Dans les deux mondes de réserve à deux poids, la référence ne presse jamais deux commandes ensemble. Le candidat ouvre réellement les deux portes au **geste 17**. Au **geste 18**, il relâche un poids et referme les deux portes. Dans les deux mondes eau plus commande, il avance l’ouverture aux **gestes 6 et 6**, contre 18 et 19, sans produire l’appui. Les minima respectifs de 24 et 26 utilisent l’immersion et le changement d’état des portes. Le retrait de chacun de ces effets séparément fait disparaître la solution au budget.

Le seul nouveau code de production propose, en l’absence de but lisible, un groupe provisoire lorsque les coins visibles sont cohérents avec des portes masquées et que l’accent correspond à une commande observée. Il donne la priorité à un essai déjà disponible, poser un objet sur cette commande. Le groupe provisoire n’est pas mémorisé comme destination confirmée. Ce raccord utilise les capacités d’ancrage, d’acquisition et d’essai existantes.

## Faire émerger des besoins en combinant les lois

L’expansion physique a construit **54 mondes**, avec **18 signatures de loi** dédupliquées sur le type de terrain et la table de vérité des deux portes. **51 mondes** sont gagnables au budget. Trois sont écartés après recherche, zéro arrêt de recherche au plafond d’états. La nécessité des effets est évaluée séparément.

| Effets indispensables certifiés | Mondes |
| --- | ---: |
| Navigation à elle seule dans cette grammaire | 3 |
| Conversion en appui | 3 |
| Changer l’état des deux portes | 21 |
| Conversion en appui **et** changement d’état de chacune des portes | 24 |

Parmi les 24, le programme sélectionne deux signatures distinctes où les deux portes réagissent en sens opposé. Elles sont produites par le produit **eau × commandes indépendantes × polarités opposées**. Aucun cas correspondant ne figure dans le lot de développement. La recherche trouve des trajectoires de **21 et 22 gestes**. Dans le premier monde, les deux moteurs créent un appui et ouvrent une porte, puis restent avec une porte fermée au terme des 36 gestes. Dans le second, ils ne changent aucune des conditions mesurées.

Cela isole deux besoins de composition à éprouver. Il faut conserver **ensemble** un jeu de conditions jusqu’à ce que la traversée les ait consommées. Il faut aussi savoir représenter leur **identité et leur polarité**. Dans les circuits opposés, un monde peut avoir exactement un poids posé avec les deux portes ouvertes ou exactement un poids posé avec les deux portes fermées. L’occupation précise de chaque commande suffit à départager les deux états. Au prochain cycle, le test causal consiste à fournir à un moteur de diagnostic la relation datée « cette commande doit rester occupée et cette autre doit rester libre pendant le passage », puis retirer séparément l’une des deux obligations après l’ouverture. Si ces essais réutilisent P09/P10, le besoin relève d’un contrat natif commun. Ils ne fournissent pas encore de preuve qu’une seizième primitive soit nécessaire.

La grammaire actuelle est volontairement bornée à deux acteurs et au fragment physique déclaré. Sa différence avec une énumération de recettes se mesure par des effets indispensables découverts après génération. Pour passer à de grands volumes, il reste à faire varier aussi le nombre d’acteurs, la perte de visibilité, la durée et le transfert de la fonction d’appui. Les compteurs de lois et d’effets indispensables doivent rester séparés du nombre de cartes. Le rejeu de la grammaire reproduit exactement le reçu SHA-256 1ae93ea6b434bad69b4046a8fd689b5acfb349a6f91dc6e829b46e67c6077941.

## Reproduction avec Node 24

    node scripts/sic-independent-world-cycle.mjs certify development dev.plan.json 2
    node scripts/sic-independent-world-cycle.mjs certify reserve reserve.plan.json 2
    node scripts/sic-independent-world-cycle.mjs native reserve reserve.base.json 2 reserve.plan.json dbed4b56
    node scripts/sic-independent-world-cycle.mjs native reserve reserve.active.json 2 reserve.plan.json
    node scripts/sic-independent-world-cycle.mjs grammar reserve grammar.json
    node scripts/sic-independent-world-cycle.mjs challenge reserve challenge.base.json 2 grammar.json dbed4b56
    node scripts/sic-independent-world-cycle.mjs challenge reserve challenge.active.json 2 grammar.json

Le candidat a passé TypeScript, huit tests du composeur et de révision, et dix tests ciblés du fournisseur natif. La campagne des 100 jeux est suivie séparément. Elle n’est pas un critère de validation de la générativité.
