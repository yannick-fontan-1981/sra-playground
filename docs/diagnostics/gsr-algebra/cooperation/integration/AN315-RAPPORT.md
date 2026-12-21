# AN313–315 · Où le modèle du monde échoue-t-il ?

**Diagnostic hors ligne sur les archives des 137 jeux.** GSA collecte les contradictions et les relie à deux explications concurrentes dans un graphe d’enquête. Les définitions des nouveaux concepts et la révision des catégories restent à construire. Aucune nouvelle partie ni décision SIC. Le repère historique de 147/923 victoires et les 56 capacités appelées n’ont pas été remesurés.

## AN313 · Protocole figé avant la recherche

Le [manifeste](AN313.json) du commit `a6504c9` identifie chaque source, groupe, épisode, exclusion et budget. Le [rejeu](an313.mjs) vérifie les reçus du pilote GSA, puis les empreintes des perceptions et des commandes. Les intervalles d’actions sont indexés à partir de zéro, fin exclue. Sur 8 722 actions, 148 transitions changent de niveau, de crédit ou de statut terminal. Il reste 8 574 actions sur 269 épisodes. Chaque interruption coupe le suivi.

| Partition | Groupes | Jeux | Jeux avec question | Questions |
|---|---:|---:|---:|---:|
| Développement | 48 | 102 | 64 | 811 |
| Validation | 16 | 19 | 11 | 111 |
| Confirmation historique | 16 | 16 | 11 | 224 |
| Ensemble | 80 | 137 | 86 | 1 146 |

Un groupe entier appartient à une seule partition. Les groupes de DIM2, SKBN et SS18 restent en développement. Les autres suivent l’ordre des empreintes du numéro de groupe avec le préfixe AN313/v1/. Ces parties ont déjà servi aux diagnostics historiques. La confirmation prospective demandera des épisodes inédits.

La [projection destinée à la découverte](an313-input.mjs) vérifie l’archive et réserve l’accès aux épisodes de développement. Elle livre au maximum quatre grilles, trois actions antérieures et la commande en attente. Elle exclut les sorties du juge, le retour futur, la règle AN312, ses attributs dérivés, le jeu et le niveau. Les 66 préfixes prolongés restent accessibles, même si la suite est illisible. Le juge reçoit les résultats séparément. Cette interface fixe la discipline expérimentale, sans isoler un processus ayant accès aux fichiers. Aucun apprentissage dans ces trois lots.

## AN314 · Les dix erreurs renvoient à quatre scènes

[Rejeu](an314.mjs) · [Preuves et questions](AN314.json) · [Expérience initiale](AN312-RAPPORT.md)

Sur 66 branches, le suivi perd les signatures des trois repères dans neuf branches DIM2, cinq au deuxième pas et quatre au troisième. La disparition de la signature de forme et de couleur ne tranche pas entre changement d’apparence, occultation et perte de l’objet. Sur SS18, le repère bouge une fois et le déplacement conditionnant le test manque deux fois. Ces douze branches ne reçoivent aucune note.

| Jeu | Prévisions AN312 exactes | Grilles distinctes avant le geste | Grilles en erreur |
|---|---:|---:|---:|
| DIM2 | 16/16 | 7 | 0 |
| SKBN | 16/16 | 10 | 0 |
| SS18 | 12/22 | 9 | 4 |

Sur SS18, pour la même commande et le même déplacement attendu (−4, +1), on observe aussi (−4, −1) ou (−5, 0). Chaque échec a un succès comparable, en privilégiant un préfixe commun. Les dix rapprochements réutilisent des témoins. Quatre questions restent après regroupement par grille de départ. L’hypothèse la plus économique à tester est qu’une distinction observable manque au modèle. Cette comparaison ne permet pas d’identifier sa cause. Ces branches sont comptées séparément des trajectoires natives.

## AN315 · Les contradictions deviennent des questions

[Tableau par jeu](AN315.json) · [Graphes de développement](AN315-trees.gz) · [Graphe d’enquête](../../../../../src/gsa/knowledge-gaps.mjs) · [Analyse](an315.mjs)

Le rejeu utilise Logos, MotionTree, WorldGraph et les reçus AN297. Pour chaque signature unique suivie sans interruption, il fige le dernier déplacement observé avec la même commande, coordonnées comprises. Il conserve aussi le dernier passage par la même grille avec cette commande. Les observations sans antécédent (81 677), les signatures perdues (11 721) ou devenues ambiguës (1 230) restent hors score. Ce sont des occurrences de composants, plusieurs par action. Une signature unique n’établit pas à elle seule l’identité physique.

| Prévision sur les 36 809 réponses comparables | Positions exactes | Somme des distances de Manhattan |
|---|---:|---:|
| Immobilité | 33 916 | 20 541 |
| Inertie | 34 964 | 26 863 |
| Dernière réponse individuelle | 35 435 | 20 627 |
| Réponse individuelle avec arrêt si la boîte sortirait de la grille | 35 553 | 14 552 |

Le témoin de bord gagne 118 positions exactes. Parmi les 2 893 réponses réellement mobiles, les deux derniers témoins n’en prévoient que 2 047, soit 70,76 %. Publier désormais cette strate à côté du score global. Les mesures agrégées décrivent des observations corrélées.

Sur 1 374 erreurs individuelles, 229 prévisions sortent du cadre et 18 rapprochements sont redondants. Les clés de répétition incluent le contexte visible, la commande, les positions, l’antécédent et, selon la question, l’histoire ou les repères. La vérification des retours à une même scène apporte une contradiction supplémentaire. Sur les 1 686 questions relationnelles AN297, 1 046 sont compatibles, 200 illisibles, 68 hors cadre, 276 sans le mouvement préalable attendu et 78 sans repère fixe vérifié. Il reste 18 contradictions.

| Question ouverte | Occurrences | Jeux | Épreuve suivante |
|---|---:|---:|---|
| Une relation visible ou un événement passé modifie-t-il la réponse ? | 1 127 | 86 | Tester des propriétés construites sur des contextes comparables |
| Une liaison supposée échoue-t-elle malgré le mouvement et le repère attendus ? | 18 | 8 | Varier le partenaire et vérifier la réponse individuelle |
| Le passé distingue-t-il deux retours visuellement identiques ? | 1 | 1 | Comparer histoires et répétitions contrôlées |

Les familles de questions peuvent recouvrir les mêmes événements. Les 1 146 questions sont des pistes locales, sans prétention d’indépendance ni d’unicité conceptuelle. Sur 33 autres jeux, aucun écart intérieur retenu. Sur 18, aucune piste individuelle comparable. La couverture concerne le mouvement de composants traçables.

**SS11, niveau 2.** Aux indices 85 et 136, les six champs publics et le clic (12, 36) sont identiques. Les deux grilles antérieures sont également identiques deux à deux. Les trois commandes précédentes diffèrent. La signature suivie part de (25, 39) et arrive en (13, 36) ou (12, 37). Les deux grilles résultantes diffèrent de deux cellules. Une fonction déterministe de la grille courante et du clic ne peut reproduire les deux sorties. Historique, état latent, hasard et identité physique restent à départager. Un seul contraste parmi 1 021 retours comparables, sans preuve de causalité.

Le graphe d’enquête conserve sa racine initiale puis les composants, le contre-exemple, l’observation d’appui quand elle existe, deux hypothèses non testées et l’expérience proposée. L’appui individuel définit la prédiction par répétition et ne vaut pas validation indépendante. Les liens de transport conservent le mouvement du conducteur et le repère. Seuls les graphes de développement sont exportés. Cette couche distincte préserve l’ontologie et le joueur existants.

## Vérification et reprise

Depuis la racine, Node 24 et PowerShell. Les scripts sans option comparent les sorties recalculées aux fichiers enregistrés.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an312-verify.mjs"
node "$lab/an313.mjs"
node "$lab/an314.mjs"
node "$lab/an315.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

### Lancer AN316–318

> Reprends feat/gsa-world-models après contrôle de la tête distante et des AGENTS.md. Lis AN315-RAPPORT.md et AN313-348-PLAN.md. Lance AN316 à AN318. Construis des expressions typées depuis les observations de développement via an313-input.mjs, sans fournir la loi AN312, ses dérivés ni les étiquettes du juge. Respecte AN313.json, profondeur 4 et 4 096 expressions par cible. Commence par les quatre scènes SS18, garde SS11 comme test des limites du présent. Réutilise Logos et les modules existants. Compare au témoin de bord, à l’individuel et aux relations permutées, publie la strate mobile et les abstentions. Vérifie les 137 jeux sans ajuster sur les familles réservées. Conserve séparément découverte, validation et confirmation. Aucun cas particulier dans le moteur, aucune décision SIC, fusion ou publication du site. Sauvegarde sur GitHub et réévalue le chantier.

[Plan des 36 lots](AN313-348-PLAN.md)
