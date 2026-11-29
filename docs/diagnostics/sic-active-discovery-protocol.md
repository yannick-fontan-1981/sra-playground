# Protocole de développement P04/P05 : expériences, effets et buts révisables

## Périmètre et point de départ

Le point de départ est `a4c62cc70ea41f1046983212e0ae4e61c54a7927` sur `experiment/sic-ss08-recursive-access`. Le chantier est isolé sur `experiment/sic-p04-p05-active-goals-20261128`.

Ce protocole porte sur des situations générées, des composants symboliques communs et une famille de production exécutée sur des pixels générés. Il ne charge ni jeu SS08–SS25, ni réserve de l’opérateur indépendant. Aucun résultat de cette campagne ne modifie le dernier score externe fourni, **0/136 sur SS09–SS25**. Il faut un nouveau rejeu externe pour annoncer un autre score.

Deux comparaisons distinctes sont conservées :

1. **Politique active contre ordre fixe**, dans le nouveau laboratoire. Les observations, la grammaire, l’apprentissage des effets, les interfaces publiques et les plafonds sont communs ; la sélection de l’expérience diffère. Ce bras à ordre fixe n’est pas le worker SIC complet figé.
2. **Famille native avant et après correction**, sur des mondes de pixels construits. Le comparateur charge le fichier `src/sic/observed-actor-composition.ts` exactement au SHA de départ dans un processus enfant, puis le fichier candidat. Il vérifie le premier transfert d’un but après placement refusé, la conservation des commandes mesurées et les transferts d’une preuve positive. Ce contrôle porte sur une famille de production ; il ne constitue pas une campagne de jeux natifs ni une qualification de tout l’agenda.

## Monde public et grammaire préalable

Chaque situation contient deux objets observables, deux destinations, un anneau de trois à sept sites, une sélection, un état distant, un appui et une réserve. Deux commandes opaques ont des liaisons physiques indépendantes de leur ordre d’affichage. Les actions publiques connues permettent de sélectionner un objet, changer l’appui, recharger, inspecter et demander le verdict officiel.

Les gestes et les inspections sont payants. Une inspection révèle les facteurs masqués pour son propre retour. Un champ absent reste inconnu. Le verdict `accepted` ou `rejected` provient seulement d’un `CHECK`, qui ne termine pas automatiquement l’expérience. L’occupation matérielle des destinations est enregistrée séparément.

La grammaire préalable est **finie, commune à toutes les familles et explicite**. Elle comprend les déplacements d’un sujet fixe ou sélectionné, les déplacements conjoints, les déplacements opposés, l’échange des deux objets, la bascule distante, les effets locaux et distants couplés, l’action conditionnée par l’appui et la consommation de réserve. Les règles de but candidates couvrent les appariements directs ou croisés, une destination occupée par l’un des sujets, les deux destinations occupées, avec ou sans condition sur l’état distant.

Le moteur ne reçoit pas l’index de la loi vraie, la règle de but vraie, la famille, la graine ou la solution. Il reçoit néanmoins cette grammaire : la réussite mesure une acquisition dans cet espace d’hypothèses, pas l’invention ouverte de toute mécanique possible. Le monde est déterministe, sans bruit perceptif et sans effet différé. Les observations sont déjà structurées en facteurs ; les tests de pixels utilisent un contrôle séparé.

Les lois effectives, les états complets et les solutions restent dans les objets de l’évaluateur. `publicSpec` en produit une copie filtrée. Le monde interactif ne fournit pas d’interface de lecture de son état privé. Un interpréteur indépendant rejoue les gestes et contrôle les retours ; son certificat physique ne prouve pas à lui seul l’identifiabilité sous observations partielles.

## Premier lot et diversité

La graine principale est **26112841**. La graine d’une famille vaut `(graine + 1009 × numéro de famille) >>> 0`.

| Famille | Quota | Graine | Différence étudiée |
|---|---:|---:|---|
| F1 | 10 | 26113850 | Commandes inconnues ou permutées, sens et pas |
| F2 | 10 | 26114859 | Récepteur fixe ou sélectionné |
| F3 | 10 | 26115868 | Effet local et changement distant couplés |
| F4 | 10 | 26116877 | Plusieurs objets changent simultanément |
| F5 | 10 | 26117886 | Facteurs et objectif partiellement visibles |
| F6 | 10 | 26118895 | Appui ou ressource nécessaire |
| F7 | 10 | 26119904 | Placement matériel correct et verdict négatif |
| F8 | 10 | 26120913 | Premier retour identique, contre-épreuve de sélection |

Les signatures mécaniques normalisent les noms, les couleurs, les permutations de commandes et d’objets, ainsi que les translations et réflexions de l’anneau. Les doublons sont exclus avant la comparaison des politiques. Les variantes d’apparence sont conservées comme transferts de la même mécanique et ne deviennent pas de nouvelles lignes du quota. Un échec du candidat reste un échec dans son quota ; il ne justifie pas le remplacement de la situation.

## Décisions et preuves conservées

P04 fige son choix avant l’exécution. Le journal conserve les hypothèses compatibles, la partition des retours publics prévue, la séparation garantie, le coût et, le cas échéant, le plan que la préparation peut rendre accessible. Une variable masquée ne peut créer artificiellement une séparation.

P05 conserve les facteurs effectivement changés, le retour qui établit le lien avec la commande, le contexte d’application et les hypothèses restantes. Un changement de plusieurs objets ne doit pas être réduit au premier objet observé. Un retour stationnaire sous un appui absent ne réfute pas universellement la commande.

Le registre de buts distingue le placement, la prédiction et le verdict. Un retour négatif élimine les hypothèses qui prédisaient une acceptation dans la situation effectivement testée. Il n’autorise pas à réfuter arbitrairement une clause particulière d’une conjonction. La carte des commandes correctement mesurées demeure disponible après cette révision.

La prédiction d’un cas nouveau doit être écrite **avant son premier verdict**. Les variantes de couleur et de position éprouvent la réutilisation d’une règle ; elles ne suffisent pas à démontrer une prédiction sur une configuration relationnelle nouvelle. Le rapport doit distinguer ces deux contrôles et identifier les cas sur lesquels une abstention reste nécessaire.

## Mesures et interprétation

Le bilan rapporte les cas physiquement résolubles, les buts officiellement atteints dans le laboratoire, les acquisitions justifiées, les prédictions de but et les éventuels rejets ou abstentions. Les contrôles sur pixels et les victoires de jeux natifs sont comptés séparément.

Tous les gestes publics sont facturés : commandes inconnues, sélection, appui, recharge, inspection et verdict. Le coût d’acquisition et le coût du consommateur P09 sont séparés, avec leur somme lorsque la comparaison exige un coût complet.

La première décision utile est la première dont le retour réduit effectivement les hypothèses compatibles ou réalise une préparation documentée qui débloque le plan. Le libellé choisi par le candidat ne suffit pas. Une expérience répétée doit retrouver la même préparation publique, la même commande, le même masque et les mêmes hypothèses compatibles sans information nouvelle ; une nouvelle sélection ou une nouvelle réserve peut rendre une répétition informative.

Le premier écart entre les politiques est conservé avec leurs observations identiques, leurs choix, les prévisions figées et les retours obtenus. Les résultats agrégés ne remplacent pas ce contre-exemple.

## Réemploi dans une autre mécanique

Le contrôle P09 utilise `composePlan` sans modification. La scène fixe, à partir de la géométrie publique, un support à atteindre avant de consulter les acquisitions du candidat. Le relais exige ensuite un armement, une charge, un chargement et une livraison tout en maintenant le support. Chaque geste de relais avance le monde physique d’un tick d’inspection payant.

Le planificateur reçoit les modèles encore compatibles et leurs références publiques. Il n’offre une commande que si les modèles s’accordent sur son effet courant et si les preuves requises sont présentes. Le consommateur ne retire pas les fausses acquisitions à l’aide de l’oracle avant de choisir. L’exécuteur physique ne reçoit que le geste public et n’est appelé qu’après la planification. Le rejeu compare les facteurs visibles, contrôle le support à chaque étape et exige un dernier retour complet.

Le consommateur reçoit la capsule figée au premier moment où chaque commande est entièrement identifiée dans la grammaire. Les usages ordinaires ultérieurs restent dans le journal mais ne deviennent pas silencieusement des remesures de remplacement pour l’ablation de cette capsule. L’ablation retire un seul nœud de retour, toutes ses copies et les acquisitions qui l’utilisent comme état avant ou après. Une autre preuve intacte ou un effet encore unanime dans le contexte demandé peut permettre un plan ; le bilan le distingue d’une réutilisation indue de la preuve retirée. La présence d’un plan symbolique seule ne compte pas comme livraison réussie.

## Reproduction et provenance

Depuis le SHA candidat publié, avec Node 24 :

```sh
npm ci --ignore-scripts --no-audit --no-fund
node --test tests/sic-active-lab.test.mjs tests/sic-active-oracle.test.mjs tests/sic-active-experiment.test.ts tests/sic-active-composition.test.mjs tests/sic-active-agent.test.mjs tests/sic-active-campaign.test.mjs tests/sic-goal-hypothesis-ledger.test.ts tests/sic-goal-transfer.test.ts
mkdir -p artifacts
node scripts/sic-active-native-comparison.mjs > artifacts/sic-active-native.json
node scripts/sic-active-campaign.mjs --per-family 10 --seed 26112841 --out artifacts/sic-active-development
```

Le commit de départ doit être présent dans les objets Git pour son `git show` ; il peut être récupéré par `git fetch --no-tags --depth=1 origin a4c62cc70ea41f1046983212e0ae4e61c54a7927`.

Le contrôle TypeScript reprend les options strictes du dépôt et cible les trois frontières de production modifiées, avec leurs dépendances :

```sh
node_modules/.bin/tsc --noEmit --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler --allowImportingTsExtensions --verbatimModuleSyntax --isolatedModules --strict --noUncheckedIndexedAccess --noFallthroughCasesInSwitch --skipLibCheck src/sic/active-experiment.ts src/sic/goal-hypothesis-ledger.ts src/sic/observed-actor-composition.ts
```

Le workflow `sic-active-discovery.yml` fige `${{ github.sha }}`, consigne la version Node, les graines, les empreintes des sources, les journaux et le temps mural jusqu’au dernier contrôle. Son checkout parcimonieux ne matérialise aucun répertoire de jeux. Il exécute une liste explicite de tests générés, sans parcourir tous les tests du dépôt. Un seul job suffit pour ce premier lot de 80 cas ; le parallélisme configuré n’est pas présenté comme un pic observé d’une grande campagne.

Les résultats vérifiés et leurs limites sont publiés dans un bilan distinct. La branche isolée ne vaut ni intégration sur `main`, ni déploiement du Site, ni nouvelle évaluation externe. La qualification avant intégration exige encore les contrôles natifs et de continuité applicables au périmètre autorisé.
