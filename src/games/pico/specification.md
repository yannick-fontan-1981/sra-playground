# PicoKosmos · PICO

Les vingt dessins originaux d’Aymeric du Peloux sont conservés dans leur ordre et avec leur notice dans levels.ts. Voir la [spécification commune](../../../docs/creation-jeux-arc-agi-3.md).

Les actions 1 à 4 déplacent le pion bleu vers le haut, le bas, la gauche ou la droite. Une caisse peut être poussée seule vers une case libre. Mur, bord ou deuxième caisse laissent le plateau et l’historique intacts. Le sol des cibles reste visible sous le pion. Une caisse placée devient verte. Aucun budget de jeu ni échec automatique. Une impasse peut être annulée ou réinitialisée.

Annuler restaure le dernier déplacement du niveau. Recommencer le niveau conserve le crédit des niveaux précédents. Recommencer la série repart de 1. La dernière poussée crédite le niveau et affiche le plateau terminé avant le passage automatique au suivant. En entraînement par sélection directe ou en fin de série, le plateau terminé reste affiché avec WIN.

## Recherche et transfert

En mode manuel, Solve calcule depuis la position visible et Stop interrompt la recherche ou la lecture. Le worker lit les pixels et la géométrie. Chaque commande passe par le lecteur habituel. Une observation inattendue interrompt le plan. Aucun parcours du fichier YASC n’est chargé. Ce bouton ne mesure pas une réussite autonome de SIC.

La recherche TypeScript est une adaptation indépendante de techniques présentées par [Andrew Healey](https://healeycodes.com/introducing-the-worlds-strongest-sokoban-solver) pour [soksolv](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850). Les recherches peuvent travailler en parallèle dans SRA Agent. Le mode manuel utilise le même noyau séquentiel.

### Déclarer un autre modèle

Dans [portfolio.ts](../../gsa/portfolio.ts), un modèle expose une clé, un prédicat terminal, les transitions réalisables et plusieurs estimations. Deux états ne peuvent partager une clé que si les mêmes suites de décisions restent possibles et produisent les mêmes résultats. Inclure notamment les ressources consommables. Une estimation élevée retarde une piste. Seule une impossibilité démontrée justifie une valeur nulle. Une limite atteinte laisse la question ouverte. Le premier plan trouvé ne garantit pas le coût minimal.

Pour explorer depuis le but, fournir des états terminaux et des prédécesseurs associés à la décision **directe**. Les deux recherches se rejoignent sur une clé commune. Sans inverse fiable, omettre cette partie.

- [Poussées](../../gsa/push-portfolio.ts). La position exacte du pion peut être remplacée par sa composante accessible entre deux poussées libres de budget. Les marches sont recalculées après la jonction. Le calcul d’affectation de SIC réserve une destination distincte par charge. Les groupes immobiles hors cible sont éliminés dans le sens direct.
- [Transport statique GSA](../../gsa/static-transport.mjs). Passer `{ portfolio: true }` en huitième argument. Le trajet reconstruit doit respecter le budget de marche. Un plan trop long ne prouve pas l’absence de plan plus court.
- [Transferts entre supports](../../gsa/transport.mjs). Passer `{ portfolio: true }` dans les options. Ici les actions alignent des supports, les liens déclenchent des échanges et le budget restant fait partie de la clé. Aucune poussée ou marche n’est supposée. Le convoyeur peut réessayer les commandes élémentaires si les transferts groupés échouent.

Vérification ciblée avec Node 22.18 ou supérieur via `node --test tests/pico-portfolio.mjs`.

## Utilisation par SRA Agent

Depuis le niveau 1, choisir **SRA Agent**, puis **Run to next level**. La famille de planification [transport-portfolio](../../sic/transport-portfolio.ts) travaille dans le worker de raisonnement avec les images publiques et les quatre commandes de déplacement. Le bouton manuel Solve est indépendant.

Le [lecteur visuel](../../gsa/observed-transport.ts) recherche une grille régulière, un pion distinct, des emplacements et des charges. Il reconnaît le bord encore visible sous une charge placée. Les numéros de couleurs, les coordonnées absolues, le code du jeu, le numéro du niveau et les grilles du catalogue ne lui sont pas fournis comme critères de sélection. Les motifs de bord et de remplissage sont une hypothèse visuelle spécialisée. Une grille incompatible ou ambiguë laisse la main aux autres familles. Les actions directionnelles utilisent la convention publique haut, bas, gauche, droite.

Le plan entier est simulé dans le modèle TypeScript avant la première offre. Les séries sont limitées à 16 commandes, avec contrôle de la position du pion et des charges avant et après chaque action. Un retour contradictoire ferme la série et invalide le modèle pour cette disposition. Seul le crédit du jeu confirme la réussite.

Une impasse démontrée par épuisement des possibilités dans ce modèle demande au moteur de réinitialiser le niveau. Si la même position de reprise reste impossible, la famille refuse de boucler. Un arrêt sur limite de recherche ou de mémoire laisse la question ouverte.

### Stratégies TypeScript

Le calcul s’exécute dans le navigateur, sans serveur de résolution, exécutable Go ou requête JSON. L’agent conserve le nom de la recherche qui a fourni le plan.

1. [Recherche compacte](../../gsa/compact-transport.ts) pour au plus 30 positions utiles de charge et 256 cases traversables. La recherche inverse de Dijkstra part de toutes les positions libres du pion au but. Elle compte chaque poussée et chaque pas entre deux poussées, en gardant la position exacte du pion. Elle dispose au plus de 55 % des expansions et de 330 000 états développés. Si elle atteint cette limite, deux explorations par couches complètes partent de la position observée et de toutes les régions terminales. La plus petite frontière avance. Les limites de représentation déclenchent le passage au modèle général.
2. [Décomposition](../../gsa/factor-transport.ts) des réseaux de transport séparés. L’entrelacement vérifie l’accès du même opérateur à chaque étape. Si les plans partiels ne se combinent pas, la recherche globale reprend.
3. [Recherche générique](../../gsa/feature-search.ts) sur des états et des suites d’actions de types libres. Elle alterne les files de priorité et les groupes d’états de caractéristiques proches. Un modèle fournit les transitions, les caractéristiques et les clés. Seul un modèle disposant d’un inverse complet peut déclarer les racines inverses. Les modèles irréversibles gardent les files directes.

Le [modèle de poussées](../../gsa/transport-features.ts) propose des mouvements unitaires et des séquences sur une même charge. Il vérifie les paires de charges, les groupes immobiles et la possibilité d’affecter les charges restantes après immobilisation. Les ordres de remplissage, l’accès, les régions et la mobilité guident le choix des états.

| Priorité | Rôle dans cette adaptation |
| --- | --- |
| macro, novelty | Favoriser les actions conseillées et les faits nouveaux par groupe |
| fa2 | Alterner des ordres de remplissage dont un construit par évacuation vers des origines à usage unique |
| full, reverse | Approcher les destinations ou les origines par estimation de distance |
| pull, dive | Explorer les prédécesseurs et dégager les destinations initialement vides |
| hf | En mode dédié, consacrer le premier tiers du budget aux prédécesseurs puis viser un état bien connecté de cette exploration |
| hub-gen, hub-pull, toward | Retenir des états intermédiaires atteignables depuis le but et réorienter périodiquement la recherche directe |

Ces priorités partagent les états visités dans chaque sens. Quand la capacité de stockage est atteinte, la recherche générale peut repartir jusqu’à trois fois dans le budget initial. Elle conserve un préfixe exécutable et des suffixes issus des racines terminales, alterne les estimations et varie les priorités. Les racines complètes restent présentes. L’échec d’une tentative bornée ne justifie aucune réinitialisation.

### Impasses et zones enclavées

Le module [projection.ts](../../gsa/projection.ts) travaille sur des états et des transitions fournis par le modèle. Pour écarter une position, le modèle doit garantir que chaque solution réelle possède un chemin dans le problème simplifié. Un mouvement ignoré peut laisser la projection inchangée. Une limite atteinte donne un verdict indéterminé. Le test d’affectation de ressources distinctes utilise des masques de 30 destinations au maximum.

Dans [transport-zones.ts](../../gsa/transport-zones.ts), les charges sont interchangeables, les axes sont appariés et la marche entre deux poussées est libre. Pour chaque charge, le modèle calcule les composantes accessibles à l’opérateur après retrait des autres charges. Une première affectation tient compte du côté accessible dès le départ. Au-delà de 256 sites ou de 30 charges, le moteur omet cette table. Les expériences suivantes se règlent dans les options de recherche de transport.

| Option | Effet |
| --- | --- |
| sideMatching | Vérifier l’affectation selon le côté accessible à chaque état, dans les deux sens. En recherche directe, les charges définitivement garées peuvent aussi couper le passage. |
| projectionLimit | Borner le nombre d’états distincts par preuve. Par défaut, arrêter dès l’ouverture de la poche ou après 12 états. Les voies expérimentales peuvent continuer après ouverture pour chercher un placement, avec 24, 32 ou 48 états. Zéro désactive les preuves par exploration. |
| lazyCluster | Examiner les groupes de deux à cinq charges adjacentes au moment de développer un état. |
| linkedZones | Réunir les frontières de poches qui partagent une charge, y compris par transitivité. |
| diagonal | Chercher les chaînes diagonales de cases isolées et tester le placement des charges voisines et des extrémités. |
| pullZone | Vérifier en sens inverse si l’opérateur peut retrouver sa région de départ après retrait des charges étrangères à sa frontière. |
| corral | Essayer une poche seule (`frontier`), étendre une poche ou une paire à frontière commune (`grow`), essayer toutes les poches réunies (`maximal`) ou conserver tous les coups (`off`). |

La sélection impose une première poussée uniquement si la frontière doit changer. Après retrait de toutes les autres charges, la zone doit rester inaccessible et chaque première poussée viable de la frontière doit entrer dans la zone et être immédiatement exécutable sur la grille réelle. Parmi les zones certifiées, le moteur choisit celle qui offre le moins de premières poussées, puis la plus petite à égalité. Si aucune ne convient, les autres coups restent disponibles. Les recherches inverses conservent toutes leurs premières prises.

Le [réordonnancement des tâches](../../gsa/improve-schedule.ts) essaie de déplacer une opération plus tôt dans une séquence. Pour accepter un changement, le modèle doit exécuter toutes les étapes, payer un coût total inférieur et retrouver le même état au point de reprise, ressources comprises.

La réussite par recherche compacte ne mesure pas les autres stratégies. Les preuves bornées sur les paires et diagonales ont une couverture différente des tables et règles spécialisées amont. Les workers échangent des chemins vérifiés et gardent leurs caches de preuves séparés. La parité avec toutes les variantes amont reste à établir.

### Coordination de SRA Agent

#### Preuves d’impasse partagées

Le [coordinateur](../../gsa/search-coordinator.ts) distingue les chemins exécutables des [certificats d’impasse](../../gsa/deadlock-proofs.ts). Le second canal est activé par défaut pour les recherches expérimentales. Chaque session de recherche possède ses propres files. L’identité du problème inclut le graphe complet, les déplacements autorisés, les destinations, les charges et la position initiale de l’opérateur. Un modèle générique fournit un `proofScope` identique aux workers compatibles et un identifiant distinct par règle d’évasion. L’échange est facultatif. `proofMode` accepte `read`, `write` et `exchange` par voie, et `parallelTransport` accepte `proofSharing: false` pour les comparaisons.

Une recherche exhaustive dans un problème relâché peut publier les clés d’un ensemble fermé. Un dépassement de budget, une estimation ou l’absence de progression ne produisent aucun certificat. La clé inclut le côté accessible de l’opérateur. La recherche directe et la recherche inverse emploient des règles distinctes. Les preuves liées à une ouverture temporaire restent locales.

À la première utilisation, le destinataire vérifie avec ses propres transitions que l’ensemble ne mène à aucun objectif ni à aucune sortie. Il conserve uniquement les états atteints pendant cette vérification. Il peut ensuite fermer un prédécesseur en réutilisant cette preuve. Il ne retransmet pas un certificat incomplet qui dépend d’une preuve importée. Les envois sont bornés à huit certificats de 64 états et 2 048 caractères de clés chacun. La table garde au plus 64 certificats en attente et 512 états validés par worker.

Les compteurs `proofsSent`, `proofsAccepted`, `proofHits` et `proofsRejected` distinguent les transmissions, les validations, les utilisations et les rejets. Une validation compte comme première utilisation. Le nombre de transmissions seul ne mesure ni le nombre d’impasses éliminées ni un gain de vitesse.

Les sondes adaptatives réexaminent une projection indécise aux 8ᵉ, 64ᵉ et 512ᵉ consultations supplémentaires, avec des multiplicateurs de 4, 16 et 64 et un plafond de 4 096 états. Les groupes de charges peuvent inclure les contacts diagonaux. En sens inverse, une charge hors origine qui ne peut être tirée même après retrait des charges mobiles prouve une impasse. Les autres sondes vérifient l’accès à une origine vide ou au point d’appui nécessaire pour déplacer une charge isolée.

Le [coordinateur générique](../../gsa/search-coordinator.ts) reçoit des tâches clonables, une fabrique de workers et un prédicat de validation. Une tâche décrit le problème, sans transmettre de fonction. Le worker reconstruit ses règles, puis `serveSearch` pilote son générateur. Les messages contiennent uniquement une réservation, les progrès et des chemins. Pour un autre jeu, fournir un adaptateur de transitions et de coûts et une validation par rejeu. Les actions, les clés et les critères de victoire appartiennent au modèle.

Le [portefeuille de transport](../../gsa/parallel-transport.ts) lance deux à quatre workers selon la capacité déclarée du navigateur. Sur les petits graphes, deux recherches exactes partagent le travail avec jusqu’à deux recherches guidées. Le budget total des voies parallèles est de 600 000 développements au maximum. La recherche de coût minimal est prioritaire si elle termine dans sa part. Les autres solutions sont conservées après rejeu. Si les workers sont indisponibles ou ne donnent aucune réponse admissible, une recherche séquentielle séparée peut prendre le relais. Le nombre d’actions autorisées reste celui de l’agent.

Les recherches guidées d’un même problème peuvent échanger un préfixe depuis le départ et un suffixe exécutable vers le but. Le champ `channel` doit désigner le même espace de clés et les mêmes hypothèses. Une clé commune permet une jonction. Le modèle reconstruit les déplacements intermédiaires depuis les positions réelles. Un résultat n’est accepté qu’après vérification de chaque action. Le nombre de messages transmis ne mesure pas le nombre de jonctions réussies.

La réservation par défaut est de 192 Mio, dont 20 % restent initialement disponibles. Les files et les chemins sont estimés en octets par enregistrement. Une voie suspendue conserve sa frontière et demande une extension. Les voies qui terminent rendent leur réservation. Une voie qui utilise moins que prévu peut aussi restituer son excédent lors d’un point de contrôle. Si toutes attendent, le coordinateur refuse une demande pour permettre une reprise ou un arrêt sur budget. Une limite de stockage ne démontre jamais une impasse. Ces réservations ne bornent pas la mémoire totale de Chrome, qui inclut aussi les workers, les messages, les données temporaires et le graphe de connaissances.

### Variantes expérimentales

Le [bilan de vérification](verification.md) détaille les essais indépendants du niveau 17, le parcours continu et les écarts de portage encore ouverts.

Pour exclure les deux recherches compactes, charger [PicoKosmos en mode expérimental](/?game=PICO&level=1&transport=experimental). Vérifier la mention **Experimental TS**, puis choisir **SRA Agent** et **Solve All**. Une nouvelle session de raisonnement commence obligatoirement au niveau 1. Le choix d’un niveau isolé dans le lecteur sert à l’entraînement manuel. Pour revenir au portefeuille standard, recharger sans le paramètre `transport`.

Ce paramètre sélectionne la famille de recherche au démarrage du worker. Il fonctionne pour tout jeu reconnu par le modèle de transport. Les deux voies sur les petits graphes disposent chacune de 48 000 développements dans ce mode, réoptimisation comprise. Leurs 96 000 développements cumulés restent sous le budget du portefeuille standard. Elles s’échangent des chemins. Si elles ne renvoient aucun plan admissible, la famille décline la proposition sans lancer le solveur compact. Les autres familles indépendantes de SRA restent disponibles. Avec les quatre voies standard, les réservations sont de 324 000, 232 000, 22 000 et 22 000 développements.

Le test `node --test --test-name-pattern "independently earn level 17" tests/pico-parallel.mjs` lance chaque voie expérimentale **seule** dans un thread distinct. Il charge l’image publique du niveau 17, reconstruit les commandes et les exécute dans le jeu. Le test exige un crédit, WIN et au maximum 600 commandes, marches comprises. Les deux voies ne peuvent alors échanger aucun chemin.

#### Réduire le coût d’un plan

Pour vérifier séparément les onze priorités et les quatre configurations de relais, lancer `node scripts/check-pico-policies.mjs 17` sous Node 24. On peut ajouter des noms après le numéro de niveau pour réduire la sélection. Chaque essai lit une nouvelle image publique, active une seule priorité demandée et conserve les mécanismes complémentaires de cette priorité. Ainsi, `toward` construit sa cible par traction, les deux variantes de `hub` utilisent une approche directe et `hf` prépare son périmètre inverse. Le raffinement reste disponible. Les configurations de relais (relay, hub-race, plan-stream, factor-relay) disposent chacune de 60 000 développements, réoptimisation incluse. Le test appelle directement le moteur demandé, sans recours au planificateur standard. Une configuration de relais combine plusieurs recherches et peut terminer dès que l’une d’elles trouve un plan. Le script refuse tout résultat sans crédit ou au-delà de 600 commandes.

Le [raffinement de trajet](../../gsa/refine-witness.ts) part d’un plan exécutable. Le modèle fournit les projections d’un état, les transitions, leur prix et une clé qui distingue tous les coûts futurs. La recherche conserve uniquement les voisins qui partagent au moins une projection avec le plan. Un jeu de transport peut ignorer une charge à la fois. Un autre modèle peut, par exemple, ignorer une ressource ou un poste de travail. La recherche ordonne les états par coût cumulé et suppose des prix positifs ou nuls.

Dans le modèle de poussée, une marche réversible permet de comparer deux arrivées avec la même disposition. Si le premier trajet suivi de la marche jusqu’au second point d’arrivée ne coûte pas plus cher, le second trajet est redondant. Les déplacements entre poussées comptent dans le prix. Si une amélioration utilise encore plus de 70 % des actions disponibles, le mode expérimental reconstruit le voisinage autour du nouveau trajet, dans la limite de trois passes au total. Chaque passe débite le même budget et seule une amélioration stricte remplace le trajet. Le budget de mémoire est renégocié auprès du coordinateur. Une interruption conserve le plan initial, qui demeure soumis à la limite de commandes. Cette recherche locale ne démontre ni l’optimalité globale ni une impasse.

Les options de [featureSteps](../../gsa/feature-search.ts) modifient l’ordre de recherche. La version amont de référence est celle indiquée plus haut.

| Options TypeScript | Adaptation |
| --- | --- |
| accessNovelty | Ajouter les capacités de déplacement directionnel aux faits nouveaux |
| bestAncestor, unweightedHF, singleAdvisor | Regrouper par meilleur ancêtre, suspendre les pénalités directes pendant les trois premiers quarts du budget, ou privilégier un seul critère de progrès |
| hubRace | Alterner les cibles ordinaires avec des représentants de régions ou des ancêtres à mi-parcours |
| diveA | Départager les évacuations par encombrement et espaces entre charges |
| festivalOrder, planIndex | Choisir l’ordre de comparaison et le plan de remplissage de référence |
| fixedTarget | Maintenir la première cible inverse choisie |
| freeGoal, freeStart | Estimer la distance aux destinations ou aux origines encore libres |
| pairNovelty, jumpNewCell | Retenir les paires de faits inédites par groupe, ou visiter un nouveau groupe en priorité |
| reverseTypesEvery, reverseNovelty | Alterner les files inverses avec une file par type et une file de faits nouveaux à progression égale |
| reverseWalks | Explorer les successeurs d’une branche inverse après une stagnation. Le nombre de marches, leur longueur et la graine sont réglables |
| rootPullLimit | Tester chaque composante terminale par une exploration inverse bornée avant de la conserver |
| matchFirst, diveReturn | Privilégier le coût d’affectation ou alterner deux critères de retour après évacuation des jalons |
| corridorFlow, displacement, inefficient | Détecter une capacité de couloir insuffisante, évaluer les déplacements obligatoires de charges déjà placées ou pénaliser un stationnement gênant |

#### Relance après refus de mémoire

Pour activer la [relance](../../gsa/revive-search.ts) dans un client TypeScript situé dans `src/gsa`, passer `worker: () => new Worker(new URL('./reviving-worker.ts', import.meta.url), { type: 'module' })` à `parallelTransport`. Les recherches expérimentales peuvent repartir après un refus de mémoire en changeant leurs priorités et la graine de leurs marches inverses. Chaque nouvelle phase déduit les développements déjà effectués. Un échec sous 250 ms entraîne une attente exponentielle à partir de 20 ms, plafonnée à une seconde, avec trois relances par défaut. Le délai global du coordinateur reste applicable. Le budget porte sur une estimation des données de recherche. Le navigateur ne permet pas de reproduire le contrôle de la mémoire du processus Go.

#### Relais et plans de remplissage

Le mode `createRelayTransportPortfolio(limit, bytes, 'factor')` associe au moteur direct un [essai par composantes](../../gsa/component-trial.ts). Il recherche des plans locaux alternatifs pour les groupes de charges, avec les autres charges retirées ou immobilisées. Le [planificateur commun](../../gsa/component-schedule.ts) peut déplacer librement les petits groupes et doit exécuter chaque commande sur le graphe complet. Si une autre charge empêche d’atteindre le point d’appui, les deux groupes peuvent être réunis pour un nouvel essai. L’échec d’un ordonnancement ne prouve aucune impasse.

Deux calculs sont partagés entre les candidats issus d’une même position. La [mise à jour de l’affectation](../../gsa/assignment-family.ts) réutilise la solution du parent quand une seule ligne de coûts change. Si la liste des destinations change, le coût est recalculé. Le [calcul des régions](../../gsa/component-cuts.ts) traite en un parcours toutes les positions où replacer une charge après l’avoir soulevée. Il suppose un graphe simple non orienté.

Les [dépendances de trajet](../../gsa/route-dependencies.ts) relient les opérations qui utilisent une même ressource. Un passage doit rester libre jusqu’au dernier trajet qui le traverse. Une étape temporaire peut être créditée après le départ de la charge si son arrivée suivante est justifiée. Deux opérations indépendantes peuvent être créditées dans un autre ordre. Les priorités favorisent alors les placements disponibles ou la libération d’un passage. Cette information ne supprime aucune action légale.

Les [indications de remplissage](../../gsa/packing-guidance.ts) calculent les destinations accessibles à une charge en tenant compte des côtés où peut se placer l’opérateur. La perte de destinations due à un obstacle déplaçable augmente son coût estimé. Le plan anticipe aussi les zones qui deviendraient inutilisables après les placements suivants. Ces deux critères servent au classement et ne constituent pas une preuve d’impasse.

Avant la recherche, le relais [ferme les voies sans issue](../../gsa/close-leaves.ts) tant qu’elles ne contiennent ni une charge, ni une destination, ni le point de départ. La marche doit être réversible et le jeu doit permettre uniquement de pousser les charges. La vérification finale conserve les transitions d’origine.

Le mode `createRelayTransportPortfolio(limit, bytes, 'stream')` réserve une des deux recherches initiales à un [flux de plans](../../gsa/plan-stream.ts). Trois configurations construisent leur ordre par tranches. Seuls les ordres complets et distincts déclenchent une recherche. Les tranches commencent à 2 048 développements puis doublent. Le nombre d’objectifs occupés sur les préfixes publiés donne la priorité au tour suivant. Les budgets incluent la construction des ordres.

Les relais de transport donnent la priorité aux préfixes inédits, puis aux suffixes les plus longs avant toute nouvelle tentative. Chaque suffixe reçoit un essai. Une affectation tenant compte du côté de l’opérateur écarte les cibles inaccessibles dans le modèle à une charge. Les objectifs déjà occupés par des charges immobilisées servent à diversifier les essais, sans fusionner les états.

La fabrique TypeScript [createRelayTransportPortfolio](../../sic/relay-transport.ts) permet d’installer une autre famille de transport dans une configuration native. Elle emploie [deux recherches alternées](../../gsa/relay-portfolio.ts) dans un même thread. Chaque tranche double jusqu’à seize fois sa taille de départ. Les essais de relais utilisent un préfixe vérifié ou rejoignent la position de départ d’un suffixe vérifié. Les actions assemblées sont rejouées depuis l’origine. Cette fabrique est optionnelle et distincte des deux workers du mode expérimental.

Le [planificateur d’évacuation](../../gsa/packing-trial.ts) explore les déplacements inverses, réserve chaque origine une seule fois, vérifie l’accessibilité des groupes et conserve une affectation possible pour les charges restantes. Retirer une charge à son origine sert uniquement à construire un ordre de remplissage. Le plan final doit conserver toutes les charges. Les [preuves sur les branches fermées](../../gsa/closed-branches.ts) propagent les impasses entre prédécesseurs et laissent ouvertes les branches inexplorées. L’entrée `circularTransport` concerne les jeux qui imposent de quitter une position déjà complète puis de la rétablir.

Le planificateur peut aussi enchaîner plusieurs tractions d’une même charge, en distinguant les côtés accessibles à l’opérateur. Le mode pondéré alterne entre la meilleure position et les [files de chaque groupe](../../gsa/feature-cells.ts). Il favorise une évacuation, une réduction du nombre de régions ou l’accès à une traction jusque-là impossible. Le contrôle des [chaînes diagonales](../../gsa/diagonal-chain.ts) analyse les intervalles fermés après chaque poussée possible vers l’intérieur. Il s’applique aux déplacements directs du planificateur de remplissage et s’abstient au-delà de 24 cases intérieures.

Le troisième paramètre de `createRelayTransportPortfolio(limit, bytes, true)` sélectionne la [course entre cibles](../../gsa/hub-race.ts). Les positions intermédiaires sont regroupées par objectifs occupés et par nombre de charges dans chaque salle et dans les passages. Chaque suffixe est rejoué avant admission. Une cible encore inexplorée est prioritaire, puis les progrès par développement départagent les groupes. Une nouvelle tentative peut être prolongée si elle progresse encore dans la deuxième moitié de son budget. La clé de jonction vérifie la composante de l’opérateur. Comme pour les autres moteurs injectés par fonction, le portefeuille peut demander un plan général si la proposition échoue. Le paramètre d’URL `transport=experimental` suit un autre chemin, sans ce secours.

Pour utiliser un autre moteur dans SRA Agent, passer son nom comme troisième argument de `createRelayTransportPortfolio`. Les configurations suivantes sont optionnelles et ne changent pas la sélection automatique des deux workers expérimentaux.

| Nom | Mécanisme réutilisable | Application au transport |
| --- | --- | --- |
| `supply` | [Affectation des ressources disponibles](../../gsa/supply-search.ts) | Le nombre de charges sans destination distincte est réévalué à la sortie de la file. Une charge mal placée peut encore être libérée. |
| `supply-ring` | [Reprise après refus de mémoire](../../gsa/reverse-ring.ts) | Les phases impaires activent le calcul du déficit. Un préfixe rejoué peut fournir une autre racine. |
| `hub-beam` | [Génération de cibles par faisceau](../../gsa/hub-generator.ts) | Le classement utilise la mobilité, les régions accessibles et les cycles. Les suffixes proviennent de déplacements inverses réels. |
| `retarget` | [Réutilisation de la frontière](../../gsa/retarget.ts) | À chaque nouvelle cible, le moteur recalcule les priorités et conserve les chemins explorés depuis le même départ. La limite est de 16 384 états. |
| `anytime` | [Planification progressive](../../gsa/anytime-trial.ts) | Une recherche provisoire démarre pendant la planification. Un plan complet relance la recherche dans le budget restant. Un plan incomplet entraîne un second essai par meilleur coût. |
| `stream` | [Comparaison des ordres de placement](../../gsa/plan-stream.ts) | Les variantes peuvent retenir plusieurs destinations par charge, lever les restrictions de séparation ou affecter un état à la meilleure classe déjà rencontrée sur son chemin. |
| `B`, `D`, `E`, `F` | [Ordres inverses](../../gsa/pull-order.ts) | B et F utilisent une affectation de coût minimal. D et E additionnent les distances aux destinations accessibles. E et F pénalisent les cases hors cycle. |

Le modèle de réutilisation doit fournir des transitions indépendantes de la cible et une clé qui préserve les actions possibles. Les adaptateurs de transport utilisent les positions des charges et la composante accessible à l’opérateur. Une limite de mémoire, un faisceau tronqué ou l’échec depuis une racine secondaire ne fournissent aucune preuve d’impasse.

Le mode [Relay TS](/?game=PICO&level=1&transport=relay) de SRA Agent utilise [createRelayTeamPortfolio](../../sic/relay-team.ts). Par défaut, le worker `anytime` émet des preuves et le worker `retarget` les lit. Chaque entrée de `trials` choisit une variante, un poids de mémoire, un budget de recherche et une politique de partage (`read`, `write`, `exchange` ou `false`). Les workers ne s’échangent aucun chemin dans ce mode. La table de preuves est réservée aux recherches sur le modèle initial. Les essais vers des cibles intermédiaires et ceux qui changent de racine restent isolés. Le portefeuille rejoue les actions et respecte le plafond restant. Si les deux essais échouent, il s’abstient sans appeler le moteur compact.

Les workers peuvent aussi partager un surcoût pour un groupe de charges interdépendantes. Une exploration en largeur cherche la plus courte solution du groupe isolé. Le surcoût est la différence positive avec la somme des distances individuelles à la destination la plus proche. Seule une solution atteinte dans le budget donne une valeur. Ces indications sont stockées séparément des preuves et modifient uniquement l’ordre des priorités.

Dans Relay TS, le worker `retarget` dispose d’un cinquième de son budget pour les cibles intermédiaires. En cas d’échec ou de trajet trop long, il libère ce graphe puis consacre les quatre cinquièmes restants à la recherche directe expérimentale. Son résultat porte alors le nom `retarget-base`. Cette répartition séquentielle évite que les essais de cibles immobilisent de la mémoire pendant toute la recherche.

Ces adaptations ne reproduisent pas encore toutes les politiques du programme Go. En particulier, les essais de relais sont cadencés en développements dans un seul processus et les variantes de planification, de course entre cibles et de redémarrage n’ont pas toutes un équivalent vérifié. Les diagnostics et réglages propres au runtime Go ne sont pas utilisés dans le navigateur.

Les variantes sont combinables et certaines ne sont activées que sur des graphes de plus grande taille. Une solution trouvée par une autre voie peut interrompre leur travail.

Avec Node 24, lancer `node --test tests/pico-*.mjs`. Le fichier `pico-zones.mjs` compare les recherches directe et inverse aux déplacements élémentaires exhaustifs sur 600 petites grilles. Le fichier `pico-ten.mjs` vérifie les vingt crédits successifs en mode automatique et l’état final WIN. Il teste aussi le portefeuille général seul sur les dix premières grilles et chaque priorité sur la première. Pour la vérification dans le lecteur, ouvrir le niveau 1, choisir **SRA Agent** et cliquer une seule fois sur **Solve All**. Le sélecteur de niveau doit avancer sans intervention. À la fin, le compteur doit afficher 20 niveaux résolus.
