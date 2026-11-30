# SS10 à SS25 et les premières arènes communes

Le précédent banc avait validé la conservation d'une ouverture pendant des traversées largement séparées. Il avait produit 17 victoires sur 17 salles tandis que la dernière mesure de transfert restait à 1/128. Ce rapport prend les 128 niveaux comme source de besoins. Il vérifie ensuite ces besoins dans des salles nouvelles où les acteurs partagent le terrain et où certaines chaînes d'effets sont nécessaires pour gagner.

## Recensement par le code et les retours

L'audit charge indépendamment `src/core.ts`, `src/levels.ts` et `tests/witnesses.json` dans chacun des seize dossiers `experiments/sinking-star-ssXX`. Il compile chaque niveau et rejoue son parcours auteur dans `stepDetailed`. Les 128 parcours gagnent à leur dernier geste, après 15 969 commandes au total. L'audit recueille les objets présents, les états avant et après chaque phase, les identités de rôle déplacées, les lieux effectivement traversés et les changements de condition. Le CSV a une ligne par niveau. Il ne contient aucune commande de solution ni aucun plateau officiel. Un parcours gagnant atteste les effets observés sur ce parcours. Plusieurs solutions peuvent exister. Les obligations et les variantes ci-dessous restent des hypothèses pour les parcours officiels qui n'ont pas fait l'objet d'une contre-épreuve. [128 lignes par niveau](ss10-ss25-inventaire-128.csv) · [Audit reproductible](../../../scripts/audit-sic-custom4-problems.mjs) · [Détail des seize N1](ss10-ss25-n1-blocages-et-oracles.md)

| Type de problème dans le code | Ce que le moteur doit distinguer | Présence dans le recensement |
| --- | --- | ---: |
| Espace commun, occupation et congestion | Planifier des positions de travail et des cases libres. Reconnaître qu'un acteur arrivé peut devoir libérer le passage ou qu'un autre peut occuper son but. La victoire vérifie l'occupation de tous les buts et la survie. | 89 salles avec accès initial commun en ignorant les corps mobiles, 125 parcours avec une case visitée par plusieurs rôles, 61 avec départ d'un but déjà occupé |
| Rôle actif et corps passif | Sélectionner un acteur, apprendre la loi de sa commande, suivre qui bouge et qui cause le mouvement. Un corps transporté n'active pas de lui-même le pouvoir de son rôle. | 128 parcours avec changement d'acteur, 96 avec acteur déplacé passivement |
| Poussée simple, en chaîne et traction | Le Guerrier et le Marchand n'ont pas la même loi de poussée. Le Voleur entraîne le corps situé derrière lui. Distinguer le corps à transmettre de celui à garder comme appui, y compris miroir et autre acteur. | 100 poussée, 46 chaîne, 29 acteur poussé, 78 traction dont 32 miroir et 23 acteur |
| Aura et transport de voisinage | Inférer le champ du Barde sans perdre les objets et le terrain sous la surimpression. Décider quels corps avanceront, lesquels resteront bloqués, et si un support peut se déplacer. | 76 chant, dont 45 autre acteur déplacé, 29 support déplacé et 20 avec un voisin proche resté immobile pendant une phase de chant |
| Échange du Mage et réflexion des miroirs | Suivre les rayons, les premiers corps compatibles, les coudes et les obstacles. Un échange directionnel et la réflexion de l'action 5 ont des effets distincts. Certains épisodes modifient le miroir pour préparer une autre réflexion. Une boucle de rayon peut rendre la commande inadmissible. | 75 échanges, 31 coudés, 59 avec miroir déplacé, 56 réflexions, dont 42 déplacent un héros et 4 plusieurs |
| Eau, transformations et appui | Suivre la caisse qui devient terrain, conserver les deux rôles d'un assemblage, vérifier l'occupation d'une plaque flottante et la possibilité de la déplacer après son usage. Un appui hydraulique disparaît selon une autre condition qu'un pont créé par une charge. | 109 avec eau, 64 créations de support, 29 supports mobiles, 75 usages de support, 32 usages d'une plateforme conditionnelle |
| Pression, circuits et identité des poids | Représenter plusieurs circuits et leur seuil. Distinguer porte qui ferme sous pression et porte qui ferme au relâchement. Une même case peut être commande, porte, but ou contenir un corps qui masque sa fonction. | 115 niveaux à pression, 76 avec plusieurs circuits, 50 avec pression conjointe, 47 avec les deux polarités de porte, 35 avec un acteur masquant initialement une commande |
| Maintien, relève et réouverture | Placer un poids de relève ou changer d'acteur sans perdre une condition encore requise. Tester si une fermeture est momentanée, si le passage est déjà consommé et s'il faudra rouvrir pour un autre acteur. | 108 avec ouverture, 77 avec fermeture, 96 avec usage d'une porte après son ouverture, 76 relèves observées sans perte de pression, 46 relèves après relâchement |
| Cascade, danger et retour | Distinguer le geste volontaire du piston, de la réaction de plateforme et du combat de contact. Une fermeture pousse, écrase ou enlève un support utile ailleurs. Accorder séparément la survie, l'effet local et la satisfaction du but. | 52 niveaux avec piston, 25 avec combat, 1 écrasement dans un parcours gagnant, jusqu'à 5 phases dans un seul geste |
| Refus, phase invisible et restauration | Un clic de sélection, une commande refusée, une boucle de rayons et une mort ne font pas progresser le jeu de la même façon. Les trames intermédiaires peuvent départager des retours finaux identiques. Après undo ou reset, vérifier l'état restauré avant de conserver ou périmer une preuve. | Types attestés dans les noyaux. Un préfixe d'échec fourni dans `tests/failures.json` a été rejoué à part. |

Les comptes se recouvrent. Les 76 relèves comparent le rôle ou la catégorie de poids sur la commande et vérifient que les états de phase restent occupés. Elles ne distinguent pas deux caisses de même catégorie. Les 61 départs d'un but sont des choix observés sur les parcours auteurs. Les 397 ensembles distincts de labels d'un même geste décrivent le corpus et ne mesurent ni la diversité indépendante ni la nécessité. Les séquences témoins vont jusqu'à 410 commandes pour un niveau, avec cinq sous-phases au plus dans un geste. Le banc doit donc tester aussi la conservation des acquis pendant une longue préparation. [Sélection, pouvoirs, règles de contact et rendu dans le noyau SS25](../../../experiments/sinking-star-ss25/src/core.ts) · [Variante Marchand dans SS23](../../../experiments/sinking-star-ss23/src/core.ts)

Deux distinctions ressortent aussi de la lecture comparée des noyaux. Le Marchand pousse un seul corps vers une case libre. Le Guerrier transmet la poussée le long d'une chaîne. Une case libre en bout de chaîne peut donc suffire pour l'un et bloquer l'autre. De SS10 à SS15 le code de réflexion refuse à la première obstruction rencontrée. Depuis SS16 il agrège les rayons indépendamment bloqués avant de refuser le geste global. La même loi physique appelle alors des degrés d'information différents pour identifier l'obstacle et réviser le plan. [Réflexion dans SS15](../../../experiments/sinking-star-ss15/src/core.ts) · [Réflexion dans SS16](../../../experiments/sinking-star-ss16/src/core.ts)

## Nouveau générateur et admission causale

Le générateur construit ses cartes avec des zones de sol reliées, des coupures d'eau, des positions de travail, des corps mobiles et des affectations entre plaques et portes. Il utilise la physique SS25 et la règle de poussée du Marchand issue de SS23 via le noyau de laboratoire. Les cartes, parcours et mécanismes de résolution du moteur SIC ne servent pas d'entrée au générateur. Les rôles changent entre les salles et certains changements rendent une interaction annoncée contournable. [Générateur](../../../scripts/sic-shared-arenas.mjs) · [Physique de laboratoire](../../../scripts/sic-roster-worlds.mjs)

Une salle doit avoir une composante initiale de sol commune à tous les acteurs. Le chercheur hors ligne trouve une victoire, puis le jeu natif rejoue réellement le témoin jusqu'au score. Deux acteurs doivent utiliser successivement au moins trois mêmes cases sur ce témoin. Pour chaque obligation annoncée, le chercheur retire du graphe toutes les transitions qui réalisent l'effet, puis explore les autres itinéraires. Si un détour gagne, la salle n'atteste pas l'obligation. Si le plafond d'exploration est atteint, le verdict est inconclusif. Le contrôle d'ordre essaye aussi de réaliser le second effet avant le premier ou dans le même geste. Les salles dont la qualification réussit exigent deux familles d'effets et un témoin les réalise à des moments distincts. Seuls deux cas établissent en plus une contrainte d'ordre dans la fenêtre testée.

Les bornes du chercheur sont 32 gestes et 90 000 états examinés par recherche. La salle à quatre acteurs monte à 48 et 280 000. Le graphe teste les déplacements, la réflexion quand elle existe et les choix d'acteur. La preuve porte sur ces commandes, ces bornes et ces ablations. Les échecs de plafond et les retours stationnaires ne sont pas décomptés comme des victoires. [Qualificateur](../../../scripts/qualify-sic-shared-arenas.mjs) · [Chercheur hors ligne](../../../scripts/sic-shared-arena-search.mjs)

| Famille | Strictement admises / candidates | Interaction vérifiée |
| --- | ---: | --- |
| Charge, pression, porte | 4/6 | Créer l'appui et changer l'état de la porte |
| Appui créé et plateforme conditionnelle | 1/5 | Créer un appui et changer l'état de la plateforme |
| Préparation optique | 3/7 | Réfléchir et créer un appui. Un cas prouve aussi que la traction est préalable à la réflexion |
| Déplacement d'un support existant | 2/5 | Déplacer un support et modifier l'état d'une porte sur le même trajet |
| Piston et réouverture | 3/5 | Déclencher le piston, fabriquer l'appui et rouvrir. Une salle fait travailler quatre acteurs |
| Deux coupures d'eau | 1/3 | Tirer, réfléchir et pousser pour créer deux appuis distincts |
| Contrôle des couloirs séparés | 0/1 | Rejet immédiat, malgré les accès indépendants aux buts |

Les 14 salles admises ont des témoins de 9 à 24 gestes et de 4 à 11 cases partagées. Le couple de salles à câblage inconnu est un essai séparé. Les deux vues initiales et les six premiers retours y sont strictement identiques. Au septième geste, la même commande rend une porte ouverte dans une salle, fermée dans l'autre. L'observation du changement de la porte après pression est la mesure qui départage ces deux mondes. Cette preuve ne présume pas que SIC saura lui-même choisir cette expérience.

### Une salle nouvelle avec deux coupures

```text
#############
#TM.#########
#....o#######
####1~.o~.gg#
#############
```

`T` est le Voleur, `M` le Marchand, `o` une charge, `1` le miroir, `~` l'eau et `g` les buts. Le Voleur doit placer la première charge sur le rayon avant qu'une réflexion puisse fabriquer le premier appui. Le Marchand fabrique l'autre appui par poussée. La victoire est rejouée en 24 gestes, sur neuf cases parcourues par les deux acteurs. Interdire séparément la création de l'un ou l'autre appui élimine toute victoire dans la fenêtre testée. Imposer la réflexion avant ou en même temps que la préparation échoue aussi. Une recoloration, une rotation ou un déplacement du même couple de mécanismes ne créerait aucune obligation de raisonnement supplémentaire.

Dans une variante avec Barde, un chant fournit un détour autour de la réflexion. Ailleurs une charge évite la plateforme conditionnelle. Ces variantes restent utiles comme contre-exemples à soumettre au générateur. Elles n'entrent pas dans le compte des preuves de nécessité.

Au total, 13 salles n'attestent pas l'obligation annoncée parce qu'une ablation admet un trajet ou manque de budget pour statuer. Trois recherches nominales atteignent leur plafond d'états et une épuise son horizon sans solution. Le contrôle négatif échoue en topologie. Les 37 811 732 transitions examinées additionnent les graphes nominaux, les contre-épreuves et le couple de câblages. Ce chiffre mesure le travail de vérification sur 34 scènes, dont le contrôle négatif et les deux câblages. Un même monde et une même transition peuvent y apparaître plusieurs fois.

## Rejeu du moteur actif

Le moteur actif est celui du relevé précédent, avec l'arbre source `27b602607b572ed03d7fdc8e0c2e5eb1de0a96d7`. Pour chacune des six familles, le banc choisit dans cet ordre le plus grand nombre d'acteurs, une contrainte d'ordre attestée, puis le témoin le plus long. Les deux circuits inconnus s'y ajoutent. Le service SIC reçoit uniquement les observations et commandes publiques. Chaque essai dispose de 64 commandes et de 180 secondes actives.

| Salle | Témoin de solvabilité | SIC public |
| --- | ---: | --- |
| Piston et réouverture à quatre acteurs | 24 | 64 gestes, budget épuisé |
| Deux coupures et deux appuis | 24 | 26 gestes, fin de partie |
| Préparation de la réflexion | 16 | 26 gestes, fin de partie |
| Plateforme conditionnelle | 18 | victoire en 40 gestes |
| Charge et porte à pression | 17 | victoire en 27 gestes |
| Déplacement du support avec Barde | 11 | 64 gestes, budget épuisé |
| Premier câblage | 13 | 64 gestes, budget épuisé |
| Second câblage | 17 | 64 gestes, budget épuisé |

SIC gagne 2/8. Dans la salle à quatre acteurs, 33 gestes sur 64 répètent exactement une observation, une commande et un retour déjà rencontrés. Les deux câblages produisent des retours différents au geste 15 du moteur et SIC change son choix entre les deux au geste 17. Cette sensibilité au retour ne lui permet de gagner aucune des deux salles. Elle ne suffit pas à établir qu'il a identifié le lien entre la plaque et la porte. Le résultat constitue une référence du banc. Le moteur source est inchangé et la dernière mesure officielle de SS10 à SS25 reste 1/128.

## Ce qui reste à entraîner

| Problème encore ouvert | Variation qui le rend mesurable | Résultat qui réfuterait le besoin supposé |
| --- | --- | --- |
| Identifier le circuit et la portée d'une règle | Générer des groupes de scènes initialement identiques. Échanger une dépendance et rendre une autre plaque atteignable selon le vrai retour. Répartir les variantes en familles réservées. | Une seule politique gagne aux mêmes coûts en ignorant toujours l'état de la porte. |
| Échanger les responsabilités de préparation, de maintien et de traversée | Imposer deux acteurs qui ne peuvent pas garder simultanément la plaque et faire le transport. Générer une relève continue et une relève avec fermeture tolérée. Contrôler la perte de rôle au retour de phase. | Une caisse immobile permet encore de gagner sans relève ou préserve la condition après son retrait. |
| Arbitrer entre plusieurs rayons, chemins et victimes possibles | Combiner un rayon coudé, un autre qui boucle, un acteur transportable et une charge qui bloque. Déplacer le miroir au cours de la préparation. | L'expérience discriminante ne modifie aucune décision ou le même lancer règle systématiquement les deux branches. |
| Conserver deux fonctions lors d'une superposition | Recouvrir une commande, un appui ou un corps sous une aura. Faire s'écarter l'aura après un déplacement. Contre-éprouver séparément les deux fonctions. | Une seule entité, même avec identité et fonction révisées de façon locale, prédit tous les retours utiles. |
| Revoir un sous-but après cascade ou échec | Introduire un écrasement évitable, une ouverture concurrente et une récupération par les actions du jeu. Demander la reprise du parent après une preuve devenue périmée. | Le succès ne dépend pas du suivi des effets distincts ou de l'invalidation sélective de la preuve. |
| Faire durer et recomposer les acquis | Enchaîner plusieurs ateliers au même niveau. Réattribuer les objectifs à rôles égaux, intervertir une dépendance, poser un problème où l'ordre correct change avec l'observation. Faire varier de 1 à 5 le nombre d'acteurs selon l'obligation testée. | La composition gagne sans lire l'interaction censée être indispensable. |

Les premières salles démontrent des obligations distinctes. Elles ne couvrent pas encore plusieurs circuits réellement nécessaires dans un même long parcours, les dangers suivis de récupération, ni une combinaison certifiée où cinq acteurs sont tous utiles. Pour passer à l'échelle, le générateur doit varier les graphes de dépendances entre effets. Il doit combiner les ordres permis, les obligations concurrentes, les voies de secours, les lois visibles et cachées et les portées de révocation. On compterait séparément les graphes causalement distincts, les salles certifiées par des contre-épreuves, et les réussites du moteur à égalité de budget sur une famille entière jamais utilisée pour l'entraînement. Produire plus de variantes visuelles d'un graphe ne ferait évoluer que le dernier test de robustesse perceptive.

## Reproduction

Avec Node 24, depuis la racine du dépôt, écrire les reçus détaillés dans un répertoire de travail local.

```sh
node scripts/audit-sic-custom4-problems.mjs inventaire.json inventaire.csv
node scripts/qualify-sic-shared-arenas.mjs qualify qualification.json
node scripts/qualify-sic-shared-arenas.mjs native sic.json qualification.json
node --test tests/sic-shared-arenas.test.mjs
```
