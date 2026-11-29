# Cycle 3 · Passer d’un appui au geste d’un autre acteur

Sur le moteur expérimental `4c144fc2`, SS08 est passé de cinq à six niveaux résolus depuis N1. Les cinq premières victoires coûtent toujours 32, 51, 59, 66 et 33 commandes. N6 se termine en 46 commandes. Le moteur dispose de 160 commandes et de 180 secondes actives par niveau dans les deux bras. Le départ est autonome et chaque commande est autorisée par SIC.

## Ce qui s’est passé sur le jeu

L’indication de Yannick a orienté le diagnostic vers les caisses, l’échange et le miroir. Le moteur reçoit les observations et les commandes publiques. Il retrouve les acteurs, leur capacité de poussée ou d’échange, les surfaces liées au contrôleur et les destinations. La production ne reçoit ni numéro de niveau, ni coordonnées de solution, ni suite de commandes à reproduire.

La première divergence physique arrive au premier geste de N6, après 241 commandes communes. La référence tente un contact. Le candidat sélectionne le mage. Au deuxième geste de N6, il joue `ACTION3`. Le retour réel confirme l’échange du mage avec une caisse et laisse l’autre acteur à sa place. À ce stade, le niveau reste ouvert. Un premier essai qui donnait toujours priorité au nouveau plan s’était même arrêté en N4. Une autre tentative de préparer une longue suite avant d’exploiter le premier échange avait perdu N5. Ces essais ont conduit à protéger les plans qui fonctionnaient et à distinguer un échange immédiatement disponible d’une préparation spéculative.

Le deuxième obstacle est apparu après la libération. Au geste 23 de N6, la pose des acteurs, le réflecteur et les appuis correspondaient à la projection. Une marque éloignée des corps avait disparu quand l’acteur avait quitté la commande. Au geste 24, la même marque était revenue à la reprise de l’appui. Le moteur la comptait parmi les charges transportables et réfutait à tort ses mouvements. Le nouveau contrôle exige deux changements inverses sur le même site, liés à deux retours réels. Il vérifie les deux apparences et les autres corps. La planification peut alors traiter cette marque comme un obstacle lié à la commande. La dernière réflexion confirmée amène un curseur en position pour sa destination pendant que l’autre la conserve. Le geste suivant donne la sixième victoire officielle.

### Contrôles sur le moteur natif

| Même plafond de 160 gestes et 180 secondes actives par niveau | Résultat depuis N1 | Gestes sur N6 |
|---|---:|---:|
| Politique précédente | 5/6 | 160, plafond de gestes |
| Candidat complet | **6/6** | **46, victoire** |
| Seule offre d’échange précoce retirée | 5/6 | 160, plafond de gestes |
| Seul apprentissage de l’obstacle distant retiré | 5/6 | 105, plafond de temps |
| Seul regroupement des gestes retiré | **6/6** | **46, victoire** |

La qualification a reproduit le sixième passage deux fois avec l’empreinte cumulée `9a5e768e7b4aceb9d2d389c3ceab41d3170668342b0d9cb26c2f90f57a87636f`. Les deux contrôles de transfert natif conservent toutes leurs trajectoires gagnantes. SS06 reste à 5/5 en 242 gestes et SS07 à 8/8 en 549 gestes. Aucun niveau supplémentaire n’était visé sur ces deux jeux. Le retrait d’un composant s’exécute sur une copie en mémoire de la source de l’expérience. [Instrument des trois retraits](../../../scripts/sic-withdraw-handoff.mjs)

## Comment la boucle élargit sa recherche

Le moteur virtuel emploie le même modèle local de transition que le planificateur natif. Un épisode a deux acteurs, des charges, un réflecteur, un terrain, des commandes et deux destinations. La génération construit une paire de destinations atteignable par un témoin physique. Seules les destinations sont remises au planificateur. Le coût de sélection d’un autre acteur compte comme un geste. La vérification des familles réservées rejoue la suite choisie dans le modèle virtuel et vérifie les deux positions finales.

L’entrée normale recalcule d’abord la boucle antérieure sur la graine 133729. Elle exige un plateau mesuré, avec échecs reconduits, même politique et aucune réparation au dernier tour. Ici les 18 variantes de phase laissent les 272 échecs antérieurs ouverts. Ce constat déclenche automatiquement la recherche de nouvelles articulations. La boucle part de sept effets observables, dont tenir l’appui, déplacer une charge, échanger, réfléchir, déplacer le bénéficiaire, sortir d’une composante du terrain et atteindre une destination. Elle assemble des suites, puis ouvre des alternatives et des conjonctions quand la couverture stagne. Une étape de raisonnement change l’ordre d’exploration. Les déplacements qu’elle suggère doivent toujours être admis par le modèle. Les variantes sont d’abord départagées sur un petit ensemble commun, puis un ensemble de développement élargi. Les familles réservées servent à accepter un résultat ou à déclencher le cycle suivant. Le classement utilise les cas de développement. [Boucle et générateurs](../../../scripts/sic-handoff-curriculum.mjs) · [Recherche sur les actions et les sous-buts](../../../src/sic/relay-handoff-search.ts)

| Cycle | Politiques évaluées au premier tri | Signatures de décision observées | Décision |
|---|---:|---:|---|
| Suites, alternatives et conjonctions | 5 210 | 345 | Les cas de départ sont trop faciles. La politique initiale est retenue. |
| Rejeu sur des échecs de développement et des réussites coûteuses | 5 232 | 568 | Prioriser l’échange gagne 37 cas sur 128 en développement, puis perd des victoires sur les deux familles réservées. |
| Changer de démarche après épuisement de la première recherche | 5 222 | 18 | L’échange suivi du déplacement gagne quatre cas réservés et en perd un. Promotion refusée. |
| Conserver le trajet déjà trouvé et rechercher un raccord plus court vers une même pose | 5 210 | 1 | La politique de départ reste en tête. Aucun gain de transfert. |
| Regrouper les gestes de même acteur quand leurs effets commutent | 2 | 2 | Même couverture et baisse du coût sur les deux familles réservées. |

Les 20 876 évaluations cumulent les cinq cycles. L’union des descriptions effectivement soumises contient **9 603 variantes distinctes**, en ne comptant qu’une fois une même suite réutilisée dans plusieurs cycles. Un deuxième passage instrumenté a reproduit le reçu complet à l’octet près. Les premières présélections portent sur 12 ou 16 situations communes, et les finalistes de ces tours sont classés sur 128 situations supplémentaires. Au dernier cycle ces nombres passent à 128 puis 512. La colonne des signatures distingue les réponses par leur premier geste et leur coût de résolution, échec compris, sur le premier tri de chaque cycle. Plusieurs descriptions peuvent donc produire le même comportement. La génération des programmes, le classement et le passage entre cycles sont automatiques. Les opérateurs de la grammaire, le regroupement d’actions et le contrôle de la marque distante ont été écrits pendant ce chantier.

Le regroupement conserve une suite qui fonctionne, essaie d’avancer une commande d’un autre tour, puis simule chaque action intermédiaire. Il faut retrouver exactement les deux acteurs, les charges, le réflecteur et les appuis à la fin du segment. S’il y a ambiguïté, contradiction ou coût supérieur, l’ordre d’origine reste disponible. Ce mécanisme permet d’économiser des sélections tout en gardant la suite du raisonnement valide.

## Transfert à budget égal

Pour la politique retenue, les deux bras disposent de 11 gestes et 80 développements d’état par situation. Les premières familles séparées de 1 000 situations donnent 980 et 998 victoires dans chaque bras. Le regroupement économise respectivement 150 et 130 gestes. Une nouvelle exécution sur une autre graine retrouve la même politique.

| Nouvelle série générée | Avant | Après | Gestes économisés sur les victoires communes | Développements d’état supplémentaires |
|---|---:|---:|---:|---:|
| Passage commandé, 10 000 situations | 9 789 | 9 789 | 1 501 | 10 757 |
| Deux pièces décalées, 10 000 situations | 9 950 | 9 950 | 1 171 | 8 688 |

Aucune victoire perdue ni gagnée dans ces deux séries. Les gestes passent de 96 784 à 94 112 sur les réussites communes, soit 2,76 % d’économie. En contrepartie, la recherche développe 19 445 états supplémentaires au total, dans la même enveloppe par épisode. Ces terrains construits mesurent le transfert dans le simulateur partagé. Les jeux natifs et leurs retours officiels fournissent une mesure distincte. SS09–SS25 sont restés sous scellés pendant le développement et les comparaisons ciblées.

Sur les 20 000 tirages, 19 989 configurations initiales restent distinctes après avoir neutralisé la translation du plateau, son orientation et les noms des commandes. Le contrôle conserve la disposition relative des deux acteurs, des charges, du miroir, des appuis, de la commande et des destinations. Parmi les 19 739 réussites communes, 2 659 demandent moins de gestes, 17 080 gardent le même coût. Aucun trajet réussi ne s’allonge. Le gain individuel est d’un ou deux gestes. Ces deux familles couvrent deux géométries de terrain et les mêmes mécanismes physiques.

## Reproduction

Depuis la racine du dépôt, Node 24 permet d’exécuter la boucle, puis de lancer des parties séparées depuis N1. Chaque destination de sortie doit être neuve.

```powershell
node scripts/sic-handoff-curriculum.mjs --seed 298371 --cycles 5 --out formation.json
node scripts/sic-handoff-curriculum.mjs --mode schedule --seed 904523 --count 10000 --out transfert.json
node scripts/sic-phase-native.mjs --handoff --training formation.json --games SS08:6,SS07:8,SS06:5 --actions 160 --ms 180000 --out jeux.json
node --test tests/sic-handoff-curriculum.test.mjs tests/sic-phase-training.test.mjs
```

Pour reproduire le retrait de la lecture de l’obstacle distant dans un nouveau processus PowerShell, lancer les commandes suivantes. Les autres interventions prennent les valeurs `opportunity` pour l’échange et `scheduling` pour le regroupement des gestes.

```powershell
$env:SIC_HANDOFF_WITHDRAW='barrier'
$env:NODE_OPTIONS='--import=./scripts/sic-withdraw-handoff.mjs'
$env:SIC_RESUME_PEER='1'
$env:SIC_COMPARISON_ACTION_CAP='160'
$env:SIC_COMPARISON_TIME_CAP_MS='180000'
node scripts/check-sic-chronological.mjs SS08 6 retrait.jsonl 1 sic
```

Le [reçu compact](cycle-03-articulations-recu.json) rattache les budgets, les essais virtuels et les niveaux natifs aux versions testées. Le rejeu comparatif règle explicitement `resumePeerAfterSupport` pour chacun des deux bras. Le commit `7f7d0050` l’active ensuite par défaut dans le moteur natif de la branche expérimentale. La campagne historique des 107 jeux garde son périmètre antérieur.

## Activation sur le moteur expérimental

Sur `7f7d0050`, trois parties fraîches depuis N1, avec les plafonds de comparaison et les options de raisonnement laissées à leur valeur par défaut, reproduisent les empreintes de tous les niveaux de SS08 (6/6, 287 gestes), SS06 (5/5, 242 gestes) et SS07 (8/8, 549 gestes). Le retrait du seul échange précoce reproduit aussi les six empreintes du contrôle initial et l’arrêt à 5/6 après 401 gestes. TypeScript passe. Le premier contrôle de continuité a validé ses 28 tâches sur la version où l’option était explicite. Sur le SHA activé par défaut, les 28 tâches passent également, dont la réconciliation finale des séries jouées. Le run dure 16 min 36 s. Dans cette campagne standard, le groupe SS08 va jusqu’au cinquième niveau. Le sixième est vérifié par les parties ciblées ci-dessus. [Continuité avant activation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46222261542) · [Continuité du moteur activé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46223475810)
