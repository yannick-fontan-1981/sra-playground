# P09 — composer plusieurs offres natives depuis la situation

## Résultat et portée

Le candidat gelé obtient **60/60 réussites au premier cycle, puis 60/60 sur les nouvelles familles du second**, contre **40/60 dans chacun des deux cycles pour le runtime figé**. Il apporte donc **40 gains, aucune perte**, sur 120 situations distinctes. Le rejeu des 60 situations du premier cycle retrouve les mêmes décisions et commandes dans les deux bras, et les 60 réussites du candidat. Les compteurs sont recalculés depuis les reçus, pas seulement repris des résumés des runners. Sources : [résultats](results.json), [rapport détaillé compressé](report.json.gz), [comparaison avec l’agrégat CI](comparison-with-ci.json).

Il s’agit d’**exécutions natives sur des terrains construits** : `V6AgentService`, runtime SIC réel, autorité, WHY/ACT, tickets, gardes des propriétaires, acquisitions et scellements sont effectivement exécutés. Le terrain confirme officiellement chaque victoire. Ce lot ne compte aucune victoire supplémentaire sur le pack strict et ne constitue pas un résultat externe sur SS09–SS25.

Le résultat porte sur la composition de lois locales accessibles. Une commande opaque est réellement acquise au L1 par P05 ; les autres effets sont décrits par des inscriptions publiques. Les fenêtres P14 sont fournies par ces observations. Un refus officiel révèle explicitement le nouveau but. L’épreuve ne prétend donc pas mesurer l’apprentissage de périodes cachées, la découverte de toutes les lois physiques ou l’inférence d’un but entièrement caché.

## Révisions, graines et budgets

| Élément | Valeur |
| --- | --- |
| Base demandée, sur `experiment/sic-ss08-recursive-access` | `a4c62cc70ea41f1046983212e0ae4e61c54a7927` |
| Branche isolée | `feat/sic-p09-native-compositions-20261128` |
| **SHA exécuté et gelé avant C2** | **`6aca6b24da3799845cd74c407d73e5127938f898`** |
| Commit des outils de validation postérieurs | `f44d203f6cc6165f1e07f435a4dfcf3b3b83cb07` |
| Graine C1 / C2 | `26112809` / `26112909` |
| Quota | 6 familles × 10 situations par cycle |
| Graine du prochain échec | `26113009`, un cas séparé |
| Plafond par épisode, identique entre bras | 96 commandes, 12 000 états de recherche, 160 ticks du jeu |
| Temps actif natif | 60 secondes par niveau, dans les deux bras |
| Préfixe natif | au plus 16 commandes, chacune gardée avant son exécution |

Le [run GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46209101323) exécute C1, C2 et le rejeu sur ce même SHA. Chaque famille dispose d’un runner indépendant ; les trois passages et les épisodes d’une famille restent séquentiels. Les outils de validation ajoutés après le gel ne rejouent aucun épisode natif de SIC et ne changent ni le sujet, ni les fournisseurs, ni le générateur, ni la transition physique, ni l’oracle. Le rapport distingue explicitement le SHA d’exécution du SHA du validateur. Le commit de livraison est celui contenant ce bilan ; il n’est pas présenté comme un nouveau candidat mesuré.

## Ce qui a changé dans SIC

Le composeur abstrait de la base disposait déjà d’une recherche sur effets. Le défaut mesuré se trouvait dans son raccord à l’arbitrage natif : plusieurs propriétaires pouvaient proposer des gestes localement admissibles, sans que P09 construise leur ordre commun jusqu’au but.

`NativeFamily.effectOffers` permet maintenant à un propriétaire de fournir plusieurs offres, chacune portant **une commande native et sa proposition d’origine**. Le raccord facultatif `NativeV6RuntimeConfiguration.effectComposition` recueille ces offres, compose leurs préconditions et leurs écritures depuis les faits observés, puis remet chaque geste au propriétaire qui le justifie. Il utilise le `composePlan` existant ; aucune démarche de l’inventaire n’est choisie par identifiant.

La recherche peut préparer une interrogation officielle dont le retour est encore inconnu. Elle ferme le préfixe à cette interrogation, puis reconstruit la suite depuis le retour réel. Le garde `before` est réexécuté juste avant chaque geste ; le verdict `after` du propriétaire conserve son autorité ; `record` acquiert chaque commande réellement jouée une seule fois. Un changement de portée, de but, une contradiction, une limite ou un changement de niveau interrompt la continuation. Les autres propriétaires reçoivent le retour public sans doubler l’acquisition du propriétaire exécutant.

Les corrections de C1 et des contre-exemples de contrat portent également sur les confirmations incompatibles avec la projection, le changement des conditions du but sous un identifiant inchangé, les refus du propriétaire, la révocation d’une preuve P05, les lois publiques modifiées sous une même référence et l’identité temporelle des états de recherche. Cette dernière correction évite qu’un chemin d’une commande mais de 19 ticks élimine un chemin de deux commandes et deux ticks, alors que seul le second permet de terminer sous le plafond.

Le raccord reste **activé explicitement**. Les anciens fournisseurs du pack ne deviennent pas automatiquement des producteurs de contrats multi-effets. La continuité vérifie leur non-régression ; elle ne prouve pas leur migration vers cette nouvelle interface.

## Contrat de chaque effet

Toutes les offres générées, les plans et les reçus conservent les champs suivants. Le [contrat du banc](../../../experiments/sic-p09-compositions/CONTRACT.md) précise leur sémantique.

| Champ | Obligation et contrôle |
| --- | --- |
| `requires` | Conditions à satisfaire avant le geste ; contrôlées sur l’observation courante |
| `maintains` | Faits à préserver au départ, dans chaque trame intermédiaire et à l’arrivée |
| `writes` | Changements finaux complets, y compris les pertes d’acquis et suppressions |
| `confirmation` | Retour observable nécessaire pour acquérir l’effet ; une projection seule ne suffit pas |
| `scope` | Portée de validité, notamment le niveau ; une preuve d’une autre portée ne suffit pas |
| `evidence` | Références aux retours P05 ou inscriptions effectivement consommées |
| `reopen` | Sous-buts et suffixes dépendants à rouvrir si le retour contredit l’offre |
| `duration`, `window`, `during` | Durée, intervalle admissible et éventuels effets intermédiaires |
| `proposal`, propriétaire | Commande d’origine, garde, vérification du retour et acquisition native |

Dans cette interface fermée, `writes` énumère les modifications finales ; un fait non écrit conserve sa valeur finale. `maintains` impose en plus sa conservation pendant l’action. Cette hypothèse est déclarée, plutôt que déduite du seul silence d’un retour.

Exemple du premier écart causal : les cinq offres du plan sont, dans l’ordre construit, réutiliser le contrôle acquis, préparer l’accès, préparer le récepteur tant que l’outil est libre, charger l’outil, puis soumettre. Les préconditions, confirmations, preuves et suites à rouvrir de chaque offre figurent dans [first-causal.json](first-causal.json). La portée commune est `p09-panel:level:2` ; les invariants intermédiaires de ce cas sans temps sont vides. Les cas temporels et les tests de contrat exercent les invariants intermédiaires non vides.

## Génération, oracle et séparation des observations

Le [générateur](../../../experiments/sic-p09-compositions/generator.mjs) change les dépendances réelles : longueur des préparations de 1 à 10, embranchements, consommation des ressources, destructions, retours de déplacement et suites ouvertes par refus. Les positions des boutons et la commande opaque positive varient aussi, sans servir à choisir le plan. Les signatures causales excluent les noms, le placement et la graine, mais conservent les bornes numériques des fenêtres. Les deux cycles contiennent **120 signatures distinctes**. L’audit structurel décrit plus bas neutralise séparément les valeurs numériques du temps.

Le L1 joue une contre-attente stationnaire, essaie les commandes opaques et transfère les témoins acquis au L2. Les trois ou quatre gestes de calibration sont facturés dans le plafond de 96. Le fournisseur P05 utilise le `P05AcquisitionLedger` existant et ses conditions de réemploi. Les quatre propriétaires natifs du banc lisent uniquement le paquet public de 64 × 64 pixels, palette 0–15. Ils ne reçoivent ni graine, ni identité de cas, ni commande positive privée, ni solution.

L’[oracle](../../../experiments/sic-p09-compositions/oracle.mjs) possède une transition indépendante de l’exécuteur et n’importe pas le composeur. Deux contrôles sont conservés : une solution physique minimale après la calibration fixée, et une politique qui choisit ses actions uniquement depuis les observations publiques. Cette seconde politique est réellement exécutée sur le terrain, avec comparaison des transitions et trames intermédiaires à la transition indépendante.

Les **120 situations** ont un certificat de solvabilité physique et un certificat de politique publique sous les plafonds. Chaque geste natif des deux bras est ensuite audité : commande, index dans le plan, ticket, préconditions, fenêtre, trames, confirmation, acquisition et retour officiel. Les 180 paires d’épisodes comprenant le rejeu passent cet audit. Sur les 120 situations initiales, le candidat atteint le minimum de commandes de l’oracle après la calibration fixée ; cela ne constitue pas une garantie générale d’optimalité de P09.

## Cycle 1 : premier écart causal et correction

Le cas **`p09-c1-f2-v01`**, graine `26112809`, isole le défaut d’ordre. Les deux bras ont exactement le même préfixe public. Au **geste 6**, tick 1 du L2, le figé charge l’outil parce que cette offre P05 est admissible. Or la préparation du récepteur exige encore `tool_loaded = false`. Le chargement détruit cette possibilité ; le figé s’arrête après sept gestes sans famille transférée applicable.

P09 choisit d’abord l’accès P07, prépare ensuite le récepteur, puis charge l’outil P05 et contacte le récepteur P13. Le préfixe L2 est assemblé depuis cinq offres de trois propriétaires : **P05 → P07 → P07 → P05 → P13**. La victoire est confirmée après neuf gestes au total et 15 états examinés. Le problème corrigé est donc la composition de priorités et de préconditions, et non une reconnaissance visuelle manquante ou un geste non gardé.

| Famille C1 — 10 cas chacune | Dépendance décisive | Figé | Candidat | Gestes figé / candidat | Révisions candidat |
| --- | --- | ---: | ---: | ---: | ---: |
| `delayed_access_revision` | Acquisition, pont, fenêtre de passage, puis refus et préparation supplémentaire | 10/10 | 10/10 | 180 / 180 | 10 |
| `untimed_dependencies` | Préparer le récepteur avant de charger l’outil | 0/10 | 10/10 | 110 / 130 | 0 |
| `exclusive_modes` | Charger puis livrer dans des modes incompatibles | 10/10 | 10/10 | 143 / 143 | 0 |
| `alternative_prerequisite` | Obtenir la clé par le chemin qui conserve la réserve | 0/10 | 10/10 | 108 / 118 | 0 |
| `destructive_side_effect` | Relever le pont après le chargement qui l’abaisse | 10/10 | 10/10 | 131 / 131 | 0 |
| `official_goal_revision` | Après refus, remplacer l’acteur arrivé par le cargo demandé | 10/10 | 10/10 | 150 / 140 | 10 |
| **Total C1** | | **40/60** | **60/60** | **822 / 842** | **20** |

Le nombre de gestes total du figé peut être inférieur parce qu’il s’arrête en échec. Il ne doit pas être interprété isolément comme une meilleure efficacité.

## Cycle 2 : nouvelles familles et transfert

Le code est gelé avant ces mesures. Les mécanismes changent au-delà des noms et positions : dépendances parallèles à réunir, aller-retour, extraction d’une ressource dans un mode exclusif, permis consommant une ressource conservée, acquis détruit par un transport et réorientation après refus.

| Famille C2 — 10 cas chacune | Dépendance décisive | Figé | Candidat | Gestes figé / candidat | Révisions candidat |
| --- | --- | ---: | ---: | ---: | ---: |
| `timed_fork_join` | Préparer deux porteurs, les joindre, traverser pendant la fenêtre | 10/10 | 10/10 | 171 / 171 | 0 |
| `untimed_return_dependency` | Aller au moulin, transformer, revenir à l’atelier puis ajuster | 10/10 | 10/10 | 150 / 150 | 0 |
| `exclusive_resource_transfer` | Chauffer, extraire une capsule, refroidir puis livrer | 10/10 | 10/10 | 151 / 151 | 0 |
| `alternative_shared_resource` | Réparer l’accès, réserver le jeton au permis, transporter le cargo | 0/10 | 10/10 | 110 / 140 | 0 |
| `destructive_transport` | Réengager le verrou après le déplacement qui le détruit | 10/10 | 10/10 | 140 / 140 | 0 |
| `official_receiver_revision` | Extraire, orienter, renvoyer et soumettre après refus | 0/10 | 10/10 | 960 / 161 | 10 |
| **Total C2** | | **40/60** | **60/60** | **1 682 / 913** | **10** |

Deux transferts rendent le changement de sous-buts explicite. Dans `p09-c1-f4-v01`, P09 conserve la réserve jusqu’au but et termine en sept gestes. Dans `p09-c2-f4-v01`, il la conserve pendant la réparation puis **consomme le jeton pour acquérir le permis**, avant de transporter le cargo : dix gestes et 17 états examinés. La règle transférée n’est donc pas « ne jamais consommer une ressource » ; le composeur suit les dépendances du nouveau but.

Dans `p09-c1-f6-v01`, le refus oblige à livrer le cargo à la place de l’acteur. Dans `p09-c2-f6-v01`, le refus exige un spécimen orienté. Le second plan extrait le spécimen, le tourne, **réutilise l’ancien effet d’envoi déjà disponible avant le refus**, puis soumet. Le candidat termine en 12 gestes et 193 états examinés ; le figé alterne extraction et renvoi jusqu’à 96 gestes. Le premier écart entre eux se situe au geste 12 : P09 soumet alors que le figé extrait encore un spécimen déjà correctement livré et orienté.

Ces transferts utilisent le même algorithme gelé. Chaque épisode repart toutefois au L1 et réacquiert son contrôle : aucun transfert de mémoire d’un épisode C1 vers un épisode C2 n’est revendiqué.

L’[audit structurel indépendant](../../../experiments/sic-p09-compositions/audit-transfer.mjs), ajouté côté évaluation, neutralise les noms de faits et de valeurs, les positions, les étiquettes P05/P07/P14/P13 et les valeurs numériques du temps. Les 60 signatures de C2 diffèrent de toutes celles de C1. Ses tests vérifient l’invariance au renommage et la sensibilité au recâblage d’un embranchement en chaîne, à nombres de nœuds et d’arêtes constants. Des signatures WL différentes établissent ici une différence structurelle ; des signatures égales n’auraient pas prouvé l’isomorphisme. [Rapport reproductible](structural-transfer.json).

## Plans, preuves retirées et nouveauté face à l’inventaire

Sur les deux cycles, P09 construit **153 plans**, dont **151 réunissent plusieurs propriétaires**, avec **115 signatures causales de plans distinctes**. Il exécute **1 330 commandes composées**, dont **1 177 continuations** d’un préfixe déjà choisi, et en confirme **1 300**. Les 30 révisions correspondent aux retours contradictoires des familles concernées. Une confirmation signifie que le retour respecte le contrat annoncé ; elle ne signifie pas nécessairement qu’une nouvelle information a été obtenue.

Les 40 gains ont un plan sensible à une preuve effectivement consommée. L’ablation repart de la même observation, de la même mémoire des fournisseurs et du même budget, retire le retour positif P05 cité par le plan, puis le restaure. **40/40 gains changent de plan et retrouvent le plan initial après restauration.** Le retrait entraîne ici l’absence de proposition. Les essais ne jouent aucun geste supplémentaire et ne modifient pas le ticket original.

Avec le contrôle temporel supplémentaire `p09-c1-f1-v01`, le total est **41 cas, 42 interventions** : 41 retraits de preuve P05 et un retrait de l’inscription du passage temporel. Cette dernière intervention retire l’inscription entière, fenêtre et conditions de maintien incluses ; elle n’isole pas un seul tick ou prédicat. L’ablation P05 démontre la consommation d’une preuve acquise mais n’isole pas la clause propre au gain P09 : le figé possède lui aussi cette acquisition. Les clauses de réserve, de permis et de but révisé n’ont pas été ablatées séparément.

Les 120 épisodes ont un ordre projeté de propriétaires absent des 98 exemples projetés, mais seulement **sept ordres distincts** après compression des répétitions adjacentes. Les 98 démarches autorisent explicitement reprises, répétitions et suspensions ; elles ne fournissent pas 98 graphes causaux exécutables. Le rapport conserve donc `universalNoveltyEstablished: false`. La preuve utile est la construction depuis les clauses actuelles, les nouveaux graphes et les gestes vérifiés, accompagnée de cette comparaison descriptive limitée.

L’analyse des imports de la nouvelle politique couvre 11 modules et ne trouve aucun import d’inventaire, de générateur, d’environnement privé ou d’oracle. Elle concerne les fournisseurs et le composeur ajoutés, et ne généralise pas ce constat à tous les modules historiques de SIC.

## Mesures distinctes du temps et du travail

| Mesure cumulée | C1 | C2 | Rejeu C1 |
| --- | ---: | ---: | ---: |
| Gestes candidat | 842 | 913 | 842 |
| Ticks du jeu candidat | 852 | 933 | 852 |
| États de recherche candidat | 12 488 | 15 216 | 12 488 |
| Maximum d’états par cas | 1 590 | 1 779 | 1 590 |
| Maximum de gestes par cas | 23 | 22 | 23 |
| Maximum de ticks par cas | 24 | 24 | 24 |
| Retours confirmés candidat | 610 | 690 | 610 |
| Temps mural cumulé figé | 151,021 s | 363,152 s | 148,164 s |
| Temps mural cumulé candidat | 135,234 s | 150,508 s | 131,671 s |

Les temps muraux additionnent les épisodes exécutés sur plusieurs runners ; ils ne sont pas la durée écoulée du workflow. Les reçus conservent séparément `gameTicks`, `wallMs`, `executionMs` et `activeSeconds`. Le temps actif natif cumulé du candidat est de 131,265 secondes en C1 et 146,136 en C2. Ces mesures ne constituent pas une comparaison de performance chronométrique contrôlée ; les échecs précoces et les boucles du figé changent notamment la quantité de travail.

## Rejeu, contrats et continuité

Les **60 rejeux C1** réussissent et reproduisent les décisions et commandes des mesures C1 dans les deux bras. Les trois archives agrégées sont identiques octet pour octet entre la réconciliation CI d’origine et la qualification renforcée postérieure.

Le job de contrats du SHA évalué passe **854 tests, zéro échec**, et la vérification TypeScript ciblée `tsconfig.p09.json`. Les 33 tests ciblés ajoutés pour le raccord, le banc, l’oracle et les ablations passent ; neuf tests d’évaluation supplémentaires contrôlent ensuite les quotas, les compteurs reconstruits, les budgets, l’ablation détaillée et les signatures structurelles. [Validation et empreintes inchangées](validation.json).

La continuité protégée passe aussi : **26 cohortes, 27 parcours, 175 niveaux sur 175**, tous repartis du L1 avec `initialCompleted = 0` et un seul worker par parcours. Les reçus totalisent **8 479 gestes**, 4 891 continuations et 859 séries de plusieurs gestes ; le maximum est de 16. Chaque ticket exécuté possède un seul retour, et les scellements couvrent exactement les 8 479 commandes. Deux resets sont observés, un dans SS01 et un dans SS04.

Le contrôle CI final `npm run test:sic-continuity -- continuity/*.jsonl` réussit, ainsi que sa relecture locale des reçus, sans nouvel épisode. Les 26 empreintes des ZIP, manifestes et JSONL sont vérifiées. La campagne couvre les points de sortie déclarés : notamment SS08 jusqu’au L5, AR25 et HANO au L1. **27 parcours ne signifie donc pas 27 jeux intégralement gagnés**, et cette continuité ne constitue pas une preuve supplémentaire de nouvelles compositions P09. [Bilan de continuité](continuity.json), [reçus et manifestes archivés](continuity-receipts.tar.gz).

Le workflow complet se termine en **898 secondes**, soit 14 min 58 s depuis son démarrage ; les étapes de rejeu des cohortes cumulent 2 643 secondes sur plusieurs runners, avec un pic observé de huit cohortes en parallèle. Les [métadonnées du run](github-run.json) séparent ces durées des temps du jeu et des temps d’épisodes du banc. Tous les jobs requis, y compris contrats, réconciliation P09 et réconciliation finale de continuité, réussissent sur le SHA évalué.

## Prochain échec reproductible : une interrogation sans information

Le cas **`p09-next-counterexample-stationary-inquiry`**, graine **`26113009`**, ajoute à une situation résoluble une commande diagnostique admissible. Elle dure un tick, laisse les faits et le but inchangés, et renvoie un résultat accepté. L’oracle physique comme la politique fondée sur les observations terminent en **huit gestes**.

Le candidat choisit pourtant cette interrogation et l’exécute **92 fois au total**, jusqu’au plafond de **96 gestes / 96 ticks**, avec 918 états de recherche. Il enregistre 93 confirmations de contrat, aucune révision et aucune victoire. Le figé échoue lui aussi à 96 gestes. La première différence entre les deux bras est au geste 5 ; la **première répétition de l’interrogation déjà reconnue sans information est au geste 6**, tick 2 du L2.

Le manque restant est précis : une interrogation atteignable, courte et correctement confirmée conserve sa priorité alors qu’elle n’ouvre plus de connaissance ni de nouveau sous-but. Le prochain travail devra représenter l’épuisement d’une interrogation ou son gain d’information attendu, puis laisser passer le contact utile. Ce défaut demeure ouvert ; aucune correction sur ce cas n’est comptée dans C2.

Les [mesures du prochain échec](next-failure.json), son [reçu complet](next-failure-receipts.jsonl.gz) et son [rapport brut inchangé](next-failure-measurement.json.gz) sont livrés. Une anomalie d’en-tête du rapport brut est explicitée dans la synthèse : le lanceur gelé conserve les options générales par défaut (`26112809`, quota 10), alors que le générateur de contre-exemple produit effectivement un seul cas de graine `26113009`. L’identité du reçu et la commande ci-dessous font foi ; aucune mesure n’a été modifiée.

## Reproduction et fichiers livrés

Le [README](README.md) donne les commandes complètes. Pour reproduire exactement le sujet mesuré, créer un worktree au SHA `6aca6b24da3799845cd74c407d73e5127938f898`, installer avec Node 24 et `npm ci`, puis fournir un second worktree au SHA de base. Aucun accès à SS09–SS25 n’est nécessaire.

```bash
export SIC_P09_FROZEN_ROOT=/chemin/absolu/vers/le/worktree-a4c62cc7
node experiments/sic-p09-compositions/campaign.mjs --cycle 1 --out /tmp/p09-c1
node experiments/sic-p09-compositions/campaign.mjs --cycle 2 --out /tmp/p09-c2
node experiments/sic-p09-compositions/campaign.mjs --cycle 1 --no-ablation --out /tmp/p09-rejeu
node experiments/sic-p09-compositions/campaign.mjs --cycle 1 --case p09-c1-f2-v01 --out /tmp/p09-premier-ecart
node experiments/sic-p09-compositions/campaign.mjs --next-failure --seed 26113009 --per-family 1 --out /tmp/p09-prochain-echec
```

Pour refaire uniquement les contrôles indépendants depuis la branche de livraison, sans réexécuter SIC :

```bash
node experiments/sic-p09-compositions/audit-transfer.mjs \
  --source 6aca6b24da3799845cd74c407d73e5127938f898 --out /tmp/p09-transfert.json
node experiments/sic-p09-compositions/aggregate.mjs /chemin/vers/les-18-fragments \
  --execution-sha 6aca6b24da3799845cd74c407d73e5127938f898 --out /tmp/p09-qualifie
```

Les solutions et les états privés figurent uniquement dans les outils et reçus d’évaluation. Les archives C1, C2 et rejeu contiennent chaque plan, geste, ticket, trame intermédiaire, révision, certificat et ablation. Le manifeste du répertoire fournit leurs empreintes. La livraison reste sur la branche isolée ; aucune intégration sur `main` ni publication du Site n’est effectuée. SS09–SS25 restent réservés au test externe.
