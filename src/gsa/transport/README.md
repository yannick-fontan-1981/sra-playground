# Recherche de transport pour SRA Agent

Cette implémentation TypeScript reprend les stratégies de [soksolv, révision 8664be2](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850). L’[article d’Andrew Healey](https://healeycodes.com/introducing-the-worlds-strongest-sokoban-solver) présente la recherche d’origine. Le code de production reçoit une observation et calcule un plan dans le navigateur ou sous Node. Il fonctionne sans binaire Go, service de résolution, fichier de solutions ou accès au catalogue de niveaux.

## Brancher un jeu

L’interface [TransportProblem](world.ts) décrit un réseau fini. Un opérateur se déplace sur les arêtes. Pour entrer sur un sommet occupé, il faut pouvoir transférer sa charge par le même port vers un sommet libre. Les charges sont interchangeables. Chaque destination reçoit une charge. Un port est apparié à un port inverse. Les arêtes absentes valent `-1`. Les indices de sommet et de port commencent à zéro. Les commandes retournées par le solveur commencent à **un**.

Exemple avec trois relais sur une ligne de transmission. L’opérateur occupe le premier, la charge est sur le deuxième et doit atteindre le troisième.

```ts
import { searchGraph } from './observed.ts'

const decision = await searchGraph({
  edges: [[1, -1], [2, 0], [-1, 1]],
  opposite: [1, 0],
  start: { player: 0, boxes: [1] },
  goals: [2],
}, 16, { settings: { strategy: 'full', nodes: 2048 } })

// decision.moves vaut [1] si la commande est disponible.
```

Pour un agent, fournir un [NetworkObserver](../../sic/native-transport.ts) à `createNativeV6Runtime` via `transportNetwork`. L’observateur transforme les lignes publiques en `{ problem, commands }` ou renvoie `undefined` en cas d’ambiguïté. Chaque port doit avoir sa propre commande publique. Des clics portant le même identifiant peuvent être distingués par leurs coordonnées. Le modèle doit inclure toutes les informations qui déterminent les prochaines transitions. Un réseau dont les règles changent à chaque mouvement nécessite une représentation de ces changements ou une autre famille de recherche.

Le champ facultatif `transportOptions` de `createNativeV6Runtime` configure la recherche dans cette instance de SRA. Par exemple, `transportOptions: { settings: { strategy: 'reverse', nodes: 4096, procs: 1 } }` sélectionne la voie inverse pour le réseau fourni. L’appelant peut aussi fournir une fabrique de workers avec `worker` et recevoir le bilan de chaque calcul avec `observe`. Le mode expérimental du lecteur réserve la sélection à FA2. Une reprise du suffixe déjà vérifié ne déclenche pas un nouveau calcul.

La [famille de transport](../../sic/transport-portfolio.ts) vérifie l’offre, annonce au plus 16 gestes et compare les retours au plan. Une modification de la disposition, de la commande associée à un port ou de l’état attendu invalide le suffixe mémorisé. L’agent peut alors réexaminer la situation. Le contrat autorise un nombre quelconque de paires de ports réciproques. Des raccourcis géométriques tels que les diagonales demandent une grille dont la géométrie a été vérifiée.

Pour les jeux à grille déjà décrits par un `PushSpace`, utiliser [searchObserved](observed.ts). Cette fonction vérifie également le plan avec les transitions publiques de la grille. Le [lecteur visuel](../observed-transport.ts) fournit le modèle par défaut de SRA Agent. Les tests de [transfert de rôles](../../../tests/pico-native-transfer.mjs) et de [commandes sur réseau](../../../tests/pico-network-agent.mjs) illustrent les deux interfaces.

### Interpréter la réponse

- `moves` contient le préfixe jouable jusqu’à la première victoire, y compris les déplacements de l’opérateur. `strategy` indique la recherche qui l’a produit. Le raffinement peut retirer des détours sans garantir la longueur minimale.
- `deadlock` demande une reprise. Il s’agit d’une impossibilité établie sur le modèle constaté. Le [contrôleur manuel](../../games/pico/control.ts) essaie l’annulation si elle est disponible, puis la réinitialisation. SRA Agent demande une réinitialisation et prévient la répétition sur la position de reprise.
- `undefined` signifie qu’il n’y a aucune offre. Une limite de temps, de mémoire ou de commandes atteinte laisse la solvabilité ouverte. Un état déjà gagné ne nécessite pas de commande.

## Stratégies

[options.ts](options.ts) valide les paramètres. [defaults.ts](defaults.ts) donne leurs valeurs initiales. [native-lane.ts](native-lane.ts) relie chaque famille à son exécution. Les noms `festb` et `festx` désignent respectivement `hub-gen` et `hub-pull`.

| Sélection | Fonction et spécialisations | Sources |
| --- | --- | --- |
| `all` | Sélection des voies applicables, poids de mémoire, concurrence, jonctions et reprises | [portfolio](portfolio.ts), [état](portfolio-state.ts), [ordonnancement](scheduler.ts) |
| `reverse` | Tirages depuis les buts, groupes de départ, files par classes, nouveauté, marches, affectation, approvisionnement et stockage différentiel | [reverse](reverse.ts), [supply](supply.ts), [pull-frames](pull-frames.ts) |
| `full` | Recherche directe, coûts d’affectation, mouvements simples et groupés, accès, dépendances et réouverture des chemins | [full](full.ts), [packing](packing.ts), [distances](distances.ts) |
| `macro`, `novelty` | FESS, cellules de caractéristiques, conseils de mouvement, ordre de placement, fenêtres, nouveauté, plans alternatifs et amélioration progressive | [macro](macro.ts), [frontier](frontier.ts), [policy](policy.ts), [tree](tree.ts), [rank](rank.ts) |
| `pull`, `toward`, `hf` | FESS inverse, périmètres, cible révisable, approche directe pondérée ou non, mémoire de l’arbre et offres entre voies | [fess](fess.ts), [toward](toward.ts), [hf](hf.ts), [slices](slices.ts), [perimeter](perimeter.ts) |
| `hub`, `hub-gen` | Génération inverse de cibles, accessibilité, sélection par classes, poches, essais en concurrence et reprise après inactivité | [hub-gen](hub-gen.ts), [générateur](hub-generator.ts), [réservoir](hub-pool.ts), [couverture](hub-reach.ts) |
| `hub-pull`, `hub-strata`, `tfwd` | Strates de candidats, stratégie de base et challengers, reprise de cible et rejeu de cibles externes | [hub-pull](hub-pull.ts), [strates](strata.ts), [lecture](hub-io.ts), [sonde](hub-probe.ts) |
| `fa2` | Recherche par événements, plan fixe ou progressif, rotation des stratégies, flux `b`, `bf`, `fsbf`, dédoublonnage et temps accordé selon les progrès | [fa2](fa2.ts), [pilotage](event-ring.ts), [événements](event-policy.ts), [zones](event-zones.ts) |
| `dive` | Plongées inverses, retours, couples de recherches, sélection et partage des créneaux | [dive](dive.ts), [interleave](interleave.ts) |
| `factor` | Composantes de charges, projets partiels, ordonnanceur, assemblage et vérification physique | [factor](factor.ts), [travaux](factor-jobs.ts), [assemblage](factor-schedule.ts) |
| `pathdiag` | Diagnostic d’un trajet fourni, comparaison des mouvements disponibles et retenus | [path-diagnostic](path-diagnostic.ts), [path-replay](path-replay.ts) |

## Ce que les stratégies partagent

- [Plan de base](plan-basic.ts), [deuxième génération](plan-v2.ts), [Plan4](plan-four.ts), [obligations](obligations.ts) et [ordre de placement](placement.ts) déterminent les dépendances, les destinations temporairement réservées, les retraits et les stationnements. [Extraction](extraction.ts) et [articulations](articulation.ts) retrouvent les côtés accessibles après un transfert.
- [Salles](rooms.ts), [fragments](room-fragments.ts) et [paires](room-pairs.ts) séparent les pertes par fragment de FESS des pertes par paire de salles de Festival. Les couloirs voisins d’une modification peuvent s’ouvrir, fusionner ou se scinder. Le traitement conserve les passages sans rapport avec la modification.
- [L’affectation incrémentale](../assignment-family.ts) recherche un seul chemin d’augmentation quand une seule charge change de place. À coût égal, elle choisit une destination libre et applique les variations de prix en fin de recherche. Les requêtes sœurs réutilisent la même affectation. [Les tables de distance](distances.ts) regroupent les coûts par position au premier usage. Les plongées gardent les tables directe et inverse séparément et comptent les deux dans leur budget mémoire.
- [Contrôles](checks.ts), [affectation](distances.ts), [Hall](hall.ts), [zones](zones.ts), [recherche inverse](inverse-zones.ts), [corrals](corrals.ts) et [sous-ensembles](subsets.ts) testent la possibilité de poursuivre. Les vérifications par paires utilisent les [régions compactes](packed-region.ts) ou les [lignes de mots binaires](row-reach.ts) quand le graphe le permet. Une hausse de coût et un blocage prouvé ont des effets distincts.
- [Réduction](residual.ts), [sous-problèmes](subproblem.ts), [relais](relay-store.ts), [réfutation](refute.ts) et [raffinement](refinement.ts) construisent ou raccourcissent des chemins. Après une jonction, le [rejeu](world.ts) vérifie les commandes sur le problème initial. Un témoin technique plus long peut inclure une boucle après le premier gain. Seul le préfixe jouable est proposé à SRA Agent.

### Workers et mémoire

Les mêmes générateurs s’exécutent en coopération dans un seul environnement ou en parallèle dans [des workers](lane-worker.ts). L’[ordonnanceur](scheduler.ts) conserve l’affinité des recherches suspendues. Le navigateur utilise des modules Web Worker. Sous Node, l’[adaptateur](../../../scripts/transport-pool.mjs) utilise les threads de travail. L’interface observée démarre par défaut avec 512 Mio, 48 000 unités de recherche par voie, 90 secondes et au plus trois workers. Chaque planificateur peut compter séparément ses expansions préparatoires.

Le [gestionnaire mémoire](memory.ts) suit les poids, les réservations, les prêts, les refus, les restitutions et les nouvelles attributions. Il ne réduit pas une réservation déjà accordée à une voie active. La libération intervient au point de suspension ou à la sortie. [Les reprises](renewal.ts) distinguent le travail relançable de la fin définitive. Les octets suivis par le moteur et la mémoire totale du processus sont des mesures différentes. L’isolation JavaScript, la fréquence de collecte et les API du navigateur limitent les mesures physiques.

Les voies offrent des chemins par [contacts](contacts.ts) et partagent des informations via [Sharing](sharing.ts). Les preuves ont un périmètre de validité. Un destinataire doit pouvoir vérifier localement que l’ensemble de situations proposé est fermé et sans but accessible. Le [contrôle des preuves](../deadlock-proofs.ts) distingue acceptation, réemploi et rejet. Les pénalités restent consultatives. L’[historique borné](proof-history.ts) sert aux voies ayant démarré ou repris plus tard.

## Reproduire les contrôles

Sous Node 24, à la racine du dépôt, avec les dépendances installées, exécuter les commandes suivantes selon le périmètre souhaité.

```sh
npm run test:transport
npm run gsa:parity
npm run gsa:parity -- reverse full
npm run gsa:check-pico -- 17 experimental
npm run gsa:check-pico -- 1-20 both
npm run gsa:transport -- -strategy reverse -nodes 18000 -trace collection.xsb 1
npm run gsa:verify -- collection.xsb 1 < solution.lurd
```

Les arguments numériques de la ligne de commande suivent les conventions de Go. Par exemple, `-nodes 1_024` et `-nodes 0x400` fixent le même budget. Un zéro initial indique l’octal, donc `-nodes 010` demande huit expansions. Les rapports admettent des exposants binaires comme `-plan4-frac 0x1p-3`. Les durées composées sont additionnées à la nanoseconde avant conversion en millisecondes. Les options passées directement à SRA restent numériques. La graine conserve ses 64 bits et les compteurs doivent être des entiers représentables sans perte en JavaScript.

Le [contrôle de parité](../../../scripts/check-transport-parity.mjs) exécute chaque stratégie avec ses paramètres figés, sans lancer le programme amont. La [référence](../../../tests/transport-reference.json) indique la révision Go et l’empreinte de la collection. Chaque ligne attendue contient le niveau, la fin de recherche, les expansions annoncées, les nœuds de la voie, les états mémorisés, les heuristiques initiale et minimale, le meilleur nombre placé, les marches et poussées réunies, les poussées seules et l’empreinte SHA-256 du trajet LURD complet ou `null`. Lorsqu’un profil déclare des chemins de compteurs dans `fields`, les colonnes suivantes reprennent ces valeurs dans l’ordre indiqué depuis `stats.portfolio`. Les variantes Festival B, D, E et F distinguent ainsi l’exploration inverse de l’approche dirigée. La génération de cibles est mesurée sans exiger de solution. Le contrôle exécute aussi le préfixe physique. L’empreinte reste dans les tests. Pour HF, la ligne de référence provient de l’approche directe si elle a été lancée, sinon de la recherche inverse.

Pour une autre collection XSB, fournir `--suite chemin.json --collection chemin.xsb`. L’empreinte de la collection porte sur `JSON.stringify(readCollection(texte))`. L’option `--reports dossier` compare également les rapports amont archivés sous le nom `<profil>-<niveau>.json`. La progression ex æquo est signalée. Les valeurs nulles des compteurs numériques facultatifs peuvent être omises. Les améliorations sont comparées sans leur horodatage. Les mesures dépendantes de la machine et les échantillons périodiques sont exclus. Les arguments du programme de référence sont les paramètres communs, ceux du profil puis le chemin XSB et le numéro de niveau à partir de 1.

Les [diagnostics](diagnostics.ts) et le [format d’échange](interchange.ts) couvrent entre autres les traces de sélection, les cibles, les audits de chemins et le rejeu des plans. Le rapport conserve les compteurs au niveau où la recherche les produit. Les diagnostics CPU et mémoire sous Node utilisent V8. Les horloges, l’ordre d’arrivée de plusieurs chemins gagnants et les profils d’allocation dépendent de l’environnement. Les résultats reproductibles à budget fixe et les observations du lecteur font l’objet de [contrôles distincts](../../games/pico/verification.md).
