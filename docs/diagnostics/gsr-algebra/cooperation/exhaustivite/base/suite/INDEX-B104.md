# B104 · Regroupement des 396 contrats restants

[Base candidate](B103.md) · [Décompositions B3](../CARTE.md) · [Statuts B27](INDEX-B27.md) · [Dépendances B71](INDEX-B71.md) · [Sorties B72](INDEX-B72.md) · [Expressions B81](INDEX-B81.md)

Les 396 fiches se répartissent en 31 groupes et 69 combinaisons exactes de services et d’apports. Si un apport est déclaré, son ensemble complet détermine le groupe. Sinon, le groupe reprend les services internes ou la syntaxe. Les lignes gardent toutes leurs obligations secondaires. Les 47 traductions figurent en annexe.

## Obligations partagées

Les effectifs se recoupent. Les deux contrats purement syntaxiques sont comptés à part. Les intitulés de sortie des 136 énumérations et les 33 contraintes de recherche d’expressions reprennent les audits antérieurs.

| Dépendance | Fiches | Travail commun |
|---|---:|---|
| terme | 156 | Coder la syntaxe et les liaisons, prouver la substitution et borner les noms nécessaires. |
| liste | 136 | Fixer la sortie B72. Remplacer la liste par un certificat ou borner la génération et prouver son épuisement. |
| mesure | 118 | Spécifier unités, précision et propagation de l’erreur. Séparer calcul fini et accès à une valeur exacte. |
| trace | 113 | Conserver les versions et leurs parents. Justifier toute fusion par les futurs admissibles. |
| axiomes | 100 | Fixer théorie, fragment et vérificateur. Distinguer recherche de preuve et décision totale. |
| pli | 95 | Définir neutre, multiplicité, ordre et précision. Réduire l’accumulation sur la représentation retenue. |
| fixe | 70 | Construire le support, le transformateur monotone et les verdicts des deux polarités. |
| lire | 25 | Définir le canal et le passé accessible. Tester deux mondes donnant les mêmes lectures. |
| langue | 23 | Fixer les conventions partagées. Construire deux interprétations ou un critère de désambiguïsation. |
| loi | 14 | Expliciter les invariances. Départager deux lois compatibles ou prouver leur indiscernabilité. |
| controle | 13 | Donner objectif, budget, droits et règle des ex æquo. Certifier le choix sur les options réalisables. |
| agir | 10 | Fixer effets, permissions, réinitialisation et coût. Construire une politique ou un témoin d’impossibilité. |
| syntaxe | 2 | Déclarer types, positions et liaison. Vérifier le transport sans calcul caché. |

## Calcul interne et représentation · 163

| Groupe | Signature | Fiches | Avec liste | Avec trace |
|---|---|---:|---:|---:|
| [GI01](#gi01) | liste | 46 | 46 | 0 |
| [GI02](#gi02) | fixe | 24 | 0 | 0 |
| [GI03](#gi03) | trace | 20 | 0 | 20 |
| [GI04](#gi04) | liste + terme | 19 | 19 | 0 |
| [GI05](#gi05) | fixe + trace | 16 | 0 | 16 |
| [GI06](#gi06) | liste + trace | 11 | 11 | 11 |
| [GI07](#gi07) | terme | 9 | 0 | 0 |
| [GI08](#gi08) | fixe + liste + terme | 3 | 3 | 0 |
| [GI09](#gi09) | terme + trace | 3 | 0 | 3 |
| [GI10](#gi10) | fixe + liste | 2 | 2 | 0 |
| [GI11](#gi11) | fixe + liste + trace | 2 | 2 | 2 |
| [GI12](#gi12) | fixe + terme + trace | 2 | 0 | 2 |
| [GI13](#gi13) | liste + terme + trace | 2 | 2 | 2 |
| [GI14](#gi14) | syntaxe | 2 | 0 | 0 |
| [GI15](#gi15) | fixe + liste + terme + trace | 1 | 1 | 1 |
| [GI16](#gi16) | fixe + terme | 1 | 0 | 0 |

## Apports à spécifier · 233

| Groupe | Signature | Fiches | Avec liste | Avec trace |
|---|---|---:|---:|---:|
| [GA01](#ga01) | mesure | 60 | 18 | 9 |
| [GA02](#ga02) | axiomes + mesure | 50 | 2 | 1 |
| [GA03](#ga03) | axiomes | 49 | 7 | 5 |
| [GA04](#ga04) | langue | 21 | 1 | 9 |
| [GA05](#ga05) | lire | 13 | 7 | 13 |
| [GA06](#ga06) | controle | 12 | 6 | 4 |
| [GA07](#ga07) | loi | 11 | 4 | 2 |
| [GA08](#ga08) | agir + lire | 8 | 4 | 8 |
| [GA09](#ga09) | langue + mesure | 2 | 0 | 0 |
| [GA10](#ga10) | loi + mesure | 2 | 1 | 1 |
| [GA11](#ga11) | agir + axiomes + lire + mesure | 1 | 0 | 1 |
| [GA12](#ga12) | agir + lire + mesure | 1 | 0 | 1 |
| [GA13](#ga13) | controle + mesure | 1 | 0 | 0 |
| [GA14](#ga14) | lire + loi | 1 | 0 | 1 |
| [GA15](#ga15) | lire + mesure | 1 | 0 | 1 |

## Repères déjà traduits · 47

| Groupe | Signature | Fiches | Avec liste | Avec trace |
|---|---|---:|---:|---:|
| [GT01](#gt01) | Traductions B23 | 47 | 0 | 0 |

## GI01

**liste** · 46 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [B05](../../../INVENTAIRE.md#famille-b) | Comparer bord, centre et parties | liste | — | témoin | Rechercher l’alignement avant la comparaison des parties. |
| [C01](../../../INVENTAIRE.md#famille-c) | Associer deux observations | liste | — | famille | Apparier les observations et conserver les ex æquo. Autoriser des arrivées et disparitions. |
| [C02](../../../INVENTAIRE.md#famille-c) | Occultation et réapparition | liste | — | famille | Conserver les trajectoires masquées compatibles. |
| [C03](../../../INVENTAIRE.md#famille-c) | Transformation et saut discontinu | liste | — | décision | Distinguer transformation et remplacement. |
| [C04](../../../INVENTAIRE.md#famille-c) | Ambiguïté d’identité | liste | — | témoin | Exhiber deux attributions admissibles. |
| [C08](../../../INVENTAIRE.md#famille-c) | Persistance de propriétés cachées | liste | — | relation | Prédire après permutation des apparences. |
| [F06](../../../INVENTAIRE.md#famille-f) | Ensembles minimaux incompatibles | liste | — | témoin | Conflit minimal par inclusion. |
| [G02](../../../INVENTAIRE.md#famille-g) | Sélection, projection et regroupement | liste | — | relation | Conserver les clés de groupe après projection. |
| [H03](../../../INVENTAIRE.md#famille-h) | Chemins avec obstacles mobiles | liste | — | témoin | Actualiser les obstacles à chaque transition. |
| [H08](../../../INVENTAIRE.md#famille-h) | Action de groupe et réduction par symétrie | liste | — | relation | Préserver buts et transitions sous l’action du groupe. |
| [H09](../../../INVENTAIRE.md#famille-h) | Isomorphisme et motifs de graphes | liste | — | témoin | Bijection et préservation dans les deux sens. |
| [K04](../../../INVENTAIRE.md#famille-k) | Décision conditionnelle au résultat | liste | — | témoin | Brancher seulement sur les réponses accessibles. |
| [L03](../../../INVENTAIRE.md#famille-l) | Abduction de prémisses manquantes | liste | — | témoin | Ajouter des prémisses autorisées sans conclure à leur vérité. |
| [L05](../../../INVENTAIRE.md#famille-l) | Diagnostic par ensembles minimaux de défauts | liste | — | témoin | Trouver les retraits expliquant plusieurs anomalies. |
| [L08](../../../INVENTAIRE.md#famille-l) | Prédictions nouvelles d’une explication | liste | — | témoin | Prédiction discriminante avant consultation du retour. |
| [M01](../../../INVENTAIRE.md#famille-m) | Déterminants et conditions suffisantes observées | liste | — | famille | Énumérer les déterminants dans les attributs admis. |
| [N04](../../../INVENTAIRE.md#famille-n) | Division et fusion de catégories | liste | — | témoin | Explorer les partitions d’un ensemble fini et isoler les séparations utiles. |
| [N05](../../../INVENTAIRE.md#famille-n) | Catégorie fonctionnelle indépendante de la forme | liste | — | relation | Conserver l’équivalence des effets. |
| [O03](../../../INVENTAIRE.md#famille-o) | Réinstancier un rôle connu | liste | — | témoin | Valider les nouveaux témoins locaux. |
| [O05](../../../INVENTAIRE.md#famille-o) | Aligner des structures de tailles différentes | liste | — | témoin | Tester les obligations des éléments laissés libres. |
| [O06](../../../INVENTAIRE.md#famille-o) | Analogie de structures relationnelles | liste | — | témoin | Préserver relations et relations d’ordre supérieur pertinentes. |
| [P01](../../../INVENTAIRE.md#famille-p) | Déclencher une cohérence sur des faits reliés | liste | — | témoin | Une égalité d’effectifs ne garantit pas le couplage. |
| [P09](../../../INVENTAIRE.md#famille-p) | Détecter un objectif de substitution trompeur | liste | — | témoin | Construire les plans témoins puis comparer score et verdict. |
| [Q02](../../../INVENTAIRE.md#famille-q) | Affecter des acteurs à des cibles | liste | — | témoin | Injection ou bijection selon l’obligation. |
| [Q06](../../../INVENTAIRE.md#famille-q) | Satisfaction booléenne et apprentissage de conflits | liste | — | témoin | Conserver le conflit comme restriction des prochains essais. |
| [R03](../../../INVENTAIRE.md#famille-r) | Coordination entre acteurs dépendants | liste | — | témoin | Trajectoires couplées et ressources communes. |
| [R04](../../../INVENTAIRE.md#famille-r) | Arbre de plans conditionnels | liste | — | témoin | Une branche par réponse possible sur l’horizon. |
| [R06](../../../INVENTAIRE.md#famille-r) | Planification partiellement ordonnée | liste | — | témoin | Chercher un ordre partiel sans menace. |
| [S07](../../../INVENTAIRE.md#famille-s) | Simulation abstraite puis raffinement | liste | — | témoin | Chercher un chemin concret avant de raffiner. |
| [S10](../../../INVENTAIRE.md#famille-s) | Recherche locale et retour sur erreur | liste | — | témoin | Voisinage et règle de sortie locale. |
| [V06](../../../INVENTAIRE.md#famille-v) | Sous-modèles locaux et traduction | liste | — | témoin | Contrôler l’interface entre sous-modèles, sans supposer une bijection. |
| [V08](../../../INVENTAIRE.md#famille-v) | Choisir la granularité utile | liste | — | témoin | Chercher une granularité parmi les partitions admissibles. |
| [X07](../../../INVENTAIRE.md#famille-x) | Contre-exemple minimal et tests métamorphiques | liste | — | témoin | Réduire l’entrée en préservant le défaut. |
| [Y01](../../../INVENTAIRE.md#famille-y) | Coordonner des acteurs contrôlés par un décideur | liste | — | témoin | Actions compatibles sous décision commune. |
| [Y02](../../../INVENTAIRE.md#famille-y) | Reconnaissance de plans et d’intentions | liste | — | témoin | Inférer un but plausible depuis une trace. |
| [Y06](../../../INVENTAIRE.md#famille-y) | Décision collective et communication | liste | — | témoin | Partager seulement les informations transmissibles. |
| [Z11](../../../INVENTAIRE.md#famille-z) | Raisonnement par modèles et génération de mondes | liste | — | famille | Énumérer les modèles dans une taille bornée. |
| [AA06](../../../INVENTAIRE.md#famille-aa) | Alignement injectif avec rôles libres | liste | — | témoin | Autoriser les rôles libres justifiés. |
| [E2-01](../../E2.md) | Satisfiabilité d’une classe | liste | — | témoin | Chercher une interprétation avec témoin, sous borne de taille. |
| [E3-03](../../E3.md) | Fermeture d’un ensemble d’attributs | liste | — | relation | Intersection des attributs des témoins. |
| [E3-04](../../E3.md) | Treillis de concepts formels | liste | — | famille | Organiser les concepts fermés par inclusion. |
| [E4-02](../../E4.md) | Acceptation sceptique et crédule | liste | — | décision | Comparer les extensions maximales admissibles. |
| [E8-08](../../E8.md) | Stabilité d’une affectation | liste | — | témoin | Exclure une paire bloquante selon ses préférences. |
| [E14-05](../../passe-2/E14.md) | Linéarisabilité d’une histoire | liste | — | témoin | Ordre séquentiel compatible avec les temps réels. |
| [E25-02](../../passe-3/E25.md) | Inventer un opérateur en fonction d’un contrat | liste | — | témoin | Filtrer les tables par un contrat algébrique. |
| [E25-04](../../passe-3/E25.md) | Inventer une distinction qui répare une composition | liste | — | témoin | Énumérer les partitions avant de retenir la moins fine admissible. |

## GI02

**fixe** · 24 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A07](../../../INVENTAIRE.md#famille-a) | Sous-types, héritage et exceptions de type | fixe | — | — | Héritage transitif puis exceptions prioritaires. |
| [E07](../../../INVENTAIRE.md#famille-e) | Chaînage avant jusqu’au point fixe | fixe | — | — | Règles positives sur une base finie. |
| [E09](../../../INVENTAIRE.md#famille-e) | Règles récursives et négation stratifiée | fixe | — | — | Ordre des strates et absence de cycle négatif. |
| [H01](../../../INVENTAIRE.md#famille-h) | Voisinage, alignement et connexité | fixe | — | — | Chemins dans le voisinage choisi. |
| [I08](../../../INVENTAIRE.md#famille-i) | Automates et mémoire minimale du passé | fixe | — | — | Raffiner selon les continuations observables. |
| [I09](../../../INVENTAIRE.md#famille-i) | Sémantique temporelle des buts | fixe | — | — | Sémantique temporelle sur graphe fini. |
| [J08](../../../INVENTAIRE.md#famille-j) | Inertie et effets indirects en cascade | fixe | — | — | Préservation par défaut puis propagation monotone. |
| [N08](../../../INVENTAIRE.md#famille-n) | Abstraction par équivalence de comportement | fixe | — | — | Bisimulation sous observations pertinentes. |
| [P04](../../../INVENTAIRE.md#famille-p) | Préserver une continuation après une action | fixe | — | — | Conserver une continuation après le préfixe. |
| [P08](../../../INVENTAIRE.md#famille-p) | Objectifs de maintien, d’évitement et de connaissance | fixe | — | — | Préserver, éviter ou connaître sur une durée donnée. |
| [Q04](../../../INVENTAIRE.md#famille-q) | Domaines et propagation de contraintes | fixe | — | — | Propager les exclusions sur les domaines finis. |
| [R02](../../../INVENTAIRE.md#famille-r) | Recherche avant sur transitions | fixe | — | — | Explorer les successeurs et retrouver les prédécesseurs témoins. |
| [R10](../../../INVENTAIRE.md#famille-r) | Reconnaissance des impasses et irréversibilité | fixe | — | — | États hors de toute continuation gagnante connue. |
| [X06](../../../INVENTAIRE.md#famille-x) | Vérification exhaustive sur modèle fini | fixe | — | — | Clôture des états puis recherche d’une violation. |
| [Y05](../../../INVENTAIRE.md#famille-y) | Raisonnement stratégique et jeux adversariaux | fixe | — | — | Gagner pour toutes les réponses adverses admises. |
| [E2-06](../../E2.md) | Temps ramifié | fixe | — | — | Distinguer toujours possible et inévitable. |
| [E2-07](../../E2.md) | Connaissance commune | fixe | — | — | Contrôler la clôture des accès de tous les agents. |
| [E3-11](../../E3.md) | Plus petit et plus grand points fixes | fixe | — | — | Spécifier l’ordre et la monotonie. |
| [E4-01](../../E4.md) | Défense d’un argument attaqué | fixe | — | — | Accepter les arguments dont chaque attaque est défendue. |
| [E4-06](../../E4.md) | Coinduction par bisimulation | fixe | — | — | Fermer les paires dont les réponses se correspondent. |
| [E5-15](../../E5.md) | Observabilité et contrôlabilité | fixe | — | — | Séparer les états lisibles des états atteignables. |
| [E15-04](../../passe-2/E15.md) | Réduction mutuelle d’abstractions | fixe | — | — | Propager les restrictions en préservant la concrétisation. |
| [E15-15](../../passe-2/E15.md) | Temps → connaissance et choix des modalités | fixe | — | — | Comparer les ordres entre savoir et futur. |
| [E23-01](../../passe-3/E23.md) | Chemin respectant les dates | fixe | — | — | Chemins dans le graphe étendu aux instants. |

## GI03

**trace** · 20 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A05](../../../INVENTAIRE.md#famille-a) | Origine et portée d’une assertion | trace | — | — | Portée par épisode et source. |
| [C06](../../../INVENTAIRE.md#famille-c) | Création, destruction, fusion et scission | trace | — | — | Autoriser les filiations plusieurs à plusieurs. |
| [C07](../../../INVENTAIRE.md#famille-c) | Identité de groupe et relation partie-tout | trace | — | — | Garder le groupe à travers les changements de membres observés. |
| [D01](../../../INVENTAIRE.md#famille-d) | Mémoire épisodique indexée | trace | — | — | Restreindre aux épisodes disponibles à la date. |
| [D03](../../../INVENTAIRE.md#famille-d) | Paires de traces contrastées | trace | — | — | Maintenir les autres facteurs constants. |
| [D05](../../../INVENTAIRE.md#famille-d) | Rappel sous conditions | trace | — | — | Filtrer par les conditions d’application. |
| [D06](../../../INVENTAIRE.md#famille-d) | Attention guidée par une question | trace | — | — | Chercher les événements pertinents pour le but. |
| [I02](../../../INVENTAIRE.md#famille-i) | Contexte temporel construit | trace | — | — | Fenêtres temporelles sur l’historique. |
| [S06](../../../INVENTAIRE.md#famille-s) | Dominance et table de transpositions | trace | — | — | Mémoriser la clé de fusion suffisante et éliminer les dominés. |
| [S09](../../../INVENTAIRE.md#famille-s) | Recherche bidirectionnelle ou réutilisation de frontière | trace | — | — | Retrouver les frontières et leur intersection. |
| [X03](../../../INVENTAIRE.md#famille-x) | Retraits simples et croisés hors ligne | trace | — | — | Retraits simples et croisés à contexte constant. |
| [X04](../../../INVENTAIRE.md#famille-x) | Non-régression et contrôle des préfixes | trace | — | — | Contrôler les obligations sur chaque préfixe. |
| [X08](../../../INVENTAIRE.md#famille-x) | Détection de fuite et dépendance au futur | trace | — | — | Modifier le futur en gardant le préfixe. |
| [AA05](../../../INVENTAIRE.md#famille-aa) | Rappel de sous-épisodes pertinents | trace | — | — | Choisir les sous-épisodes pertinents. |
| [AA08](../../../INVENTAIRE.md#famille-aa) | Contre-analogie et mémoire des échecs | trace | — | — | Restituer aussi les cas défavorables. |
| [AB02](../../../INVENTAIRE.md#famille-ab) | Identifier le mécanisme et sa version | trace | — | — | Méthode et version exactes. |
| [AB04](../../../INVENTAIRE.md#famille-ab) | Apprendre un avantage par comparaison appariée | trace | — | — | Comparaison appariée de la méthode. |
| [E8-02](../../E8.md) | Obligation de réparation | trace | — | — | Déclencher l’obligation secondaire sans effacer la faute. |
| [E16-08](../../passe-2/E16.md) | LD · Annonce qui change sa propre vérité | trace | — | — | Réévaluer l’annonce après restriction des mondes. |
| [E16-10](../../passe-2/E16.md) | DX · Complétude d’une fenêtre distribuée | trace | — | — | Marqueurs, ordre et absence de trous dans les séquences. |

## GI04

**liste + terme** · 19 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [D04](../../../INVENTAIRE.md#famille-d) | Extraire une régularité de plusieurs épisodes | liste + terme | — | témoin · Lignes fixes | Tester sur un épisode retiré. |
| [F04](../../../INVENTAIRE.md#famille-f) | Défaut avec exception apprise | liste + terme | — | relation · Lignes fixes | Retirer les cas où une exception est établie. |
| [J02](../../../INVENTAIRE.md#famille-j) | Préconditions, effets et préservation | liste + terme | — | relation · Lignes fixes | Induire les gardes à partir des transitions observées. |
| [K09](../../../INVENTAIRE.md#famille-k) | Monde hors modèle | liste + terme | — | témoin · Expérience | Autoriser une extension du vocabulaire des causes. |
| [L04](../../../INVENTAIRE.md#famille-l) | Génération de causes latentes | liste + terme | — | témoin · Contexte | Variable latente et prédiction nouvelle. |
| [M05](../../../INVENTAIRE.md#famille-m) | Exceptions et sélection de procédures | liste + terme | — | témoin · Contexte | Vérifier la stabilité des exceptions. |
| [M10](../../../INVENTAIRE.md#famille-m) | Apprentissage de modèles d’action | liste + terme | — | relation · Lignes fixes | Séparer condition d’action et effet conditionnel. |
| [N01](../../../INVENTAIRE.md#famille-n) | Inventer un critère entre parties | liste + terme | — | témoin · Lignes fixes | Critère relationnel entre parties. |
| [P05](../../../INVENTAIRE.md#famille-p) | Inférer la règle de victoire parmi plusieurs | liste + terme | — | témoin · Expérience | Départager les critères par permutation. |
| [P06](../../../INVENTAIRE.md#famille-p) | Apprendre depuis des quasi-succès | liste + terme | — | témoin · Lignes fixes | Critère manquant à succès comparable. |
| [Q03](../../../INVENTAIRE.md#famille-q) | Affecter des symboles sous règles | liste + terme | — | famille | Conserver les substitutions compatibles avec tous les exemples. |
| [R05](../../../INVENTAIRE.md#famille-r) | Planification hiérarchique et décomposition | liste + terme | — | témoin | Raffiner les tâches et retrouver leur but. |
| [U02](../../../INVENTAIRE.md#famille-u) | Découvrir les arguments d’une opération | liste + terme | — | relation · Lignes fixes | Déterminer les paramètres réutilisables. |
| [U05](../../../INVENTAIRE.md#famille-u) | Synthèse de programmes depuis des exemples | liste + terme | — | témoin · Lignes fixes | Grammaire, exemples et horizon de l’exécution. |
| [U08](../../../INVENTAIRE.md#famille-u) | Synthèse guidée par contre-exemples | liste + terme | — | témoin · Lignes fixes | Réintroduire les contre-exemples dans la recherche. |
| [Z03](../../../INVENTAIRE.md#famille-z) | Programmes sur chaînes et langages formels | liste + terme | — | témoin · Contexte | Grammaire et reconnaissance de mots nouveaux. |
| [AB01](../../../INVENTAIRE.md#famille-ab) | Décrire le blocage indépendamment du jeu | liste + terme | — | témoin | Décrire le problème sans nom de jeu. |
| [E3-02](../../E3.md) | Interpolation entre deux théories | liste + terme | — | témoin · Preuve | Séparateur dans le seul vocabulaire commun. |
| [E25-08](../../passe-3/E25.md) | Inventer les conditions latérales d’une règle | liste + terme | — | témoin · Preuve | Chercher la garde exacte et changer de domaine d’essai. |

## GI05

**fixe + trace** · 16 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [D08](../../../INVENTAIRE.md#famille-d) | Oubli sélectif et récupération | fixe + trace | — | — | Masquer sans détruire la provenance. |
| [F01](../../../INVENTAIRE.md#famille-f) | Provenance des faits | fixe + trace | — | — | Identifier les feuilles de la justification. |
| [F02](../../../INVENTAIRE.md#famille-f) | Réfuter une explication par son retour | fixe + trace | — | — | Ne retirer une explication qu’en présence d’une prédiction contredite. |
| [F03](../../../INVENTAIRE.md#famille-f) | Révision limitée à un sujet et un épisode | fixe + trace | — | — | Limiter l’invalidation aux faits visés. |
| [F05](../../../INVENTAIRE.md#famille-f) | Justifications multiples et rétraction sélective | fixe + trace | — | — | Conserver toute autre dérivation indépendante. |
| [F07](../../../INVENTAIRE.md#famille-f) | Raisonnement non monotone et priorités | fixe + trace | — | — | Règle de priorité fournie sur les arguments. |
| [L02](../../../INVENTAIRE.md#famille-l) | Réexaminer une hypothèse après blocage | fixe + trace | — | — | Réouvrir l’alternative à la première contradiction. |
| [L06](../../../INVENTAIRE.md#famille-l) | Explication contrastive | fixe + trace | — | — | Localiser la différence de justification. |
| [V01](../../../INVENTAIRE.md#famille-v) | Réouvrir une lecture après une impasse | fixe + trace | — | — | Rouvrir un rôle après échec. |
| [W06](../../../INVENTAIRE.md#famille-w) | Détection des raisonnements circulaires | fixe + trace | — | — | Détecter un cycle sans justification externe. |
| [W07](../../../INVENTAIRE.md#famille-w) | Indépendance des preuves | fixe + trace | — | — | Ne pas déduire l’indépendance de la seule absence de lien connu. |
| [AA01](../../../INVENTAIRE.md#famille-aa) | Archivage d’épisodes avec provenance vérifiable | fixe + trace | — | — | Relier chaque résumé à ses sources. |
| [AA02](../../../INVENTAIRE.md#famille-aa) | Exclusion du jeu cible avant tout apprentissage | fixe + trace | — | — | Exclure la cible et ses dérivés. |
| [AA03](../../../INVENTAIRE.md#famille-aa) | Exclusion d’une famille entière | fixe + trace | — | — | Étendre l’exclusion à la famille. |
| [AB10](../../../INVENTAIRE.md#famille-ab) | Réévaluation après changement du moteur | fixe + trace | — | — | Réexaminer l’ancien conseil sur la nouvelle version. |
| [E14-14](../../passe-2/E14.md) | Sémantique d’une suppression concurrente | fixe + trace | — | — | Définir quelles occurrences la suppression a pu voir. |

## GI06

**liste + trace** · 11 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [O02](../../../INVENTAIRE.md#famille-o) | Rappel d’un rôle fonctionnel | liste + trace | — | témoin | Aligner la fonction plutôt que l’apparence. |
| [O04](../../../INVENTAIRE.md#famille-o) | Transmettre une commande sous conditions | liste + trace | — | témoin | Prévoir les effets avant poursuite. |
| [O08](../../../INVENTAIRE.md#famille-o) | Adaptation d’un cas mémorisé | liste + trace | — | témoin | Réparer le cas dans le modèle de destination. |
| [O09](../../../INVENTAIRE.md#famille-o) | Détection du transfert négatif | liste + trace | — | valeur | Comparer avec et sans souvenir. |
| [O10](../../../INVENTAIRE.md#famille-o) | Généralisation systématique | liste + trace | — | décision | Tester des combinaisons absentes des exemples. |
| [V04](../../../INVENTAIRE.md#famille-v) | Choisir entre changement de loi et état invisible | liste + trace | — | témoin | Séparer hypothèse de mémoire et changement de loi. |
| [Y03](../../../INVENTAIRE.md#famille-y) | Théorie de l’esprit et fausse croyance | liste + trace | — | relation | Limiter les faits à la perspective du décideur. |
| [AA04](../../../INVENTAIRE.md#famille-aa) | Indexation par motifs relationnels | liste + trace | — | relation | Chercher les motifs relationnels. |
| [AA07](../../../INVENTAIRE.md#famille-aa) | Projection sélective et adaptation | liste + trace | — | témoin | Ne projeter que les conditions applicables. |
| [AA09](../../../INVENTAIRE.md#famille-aa) | Composition de plusieurs souvenirs | liste + trace | — | témoin | Vérifier l’interface entre souvenirs. |
| [E6-09](../../E6.md) | Transfert sous observabilité réduite | liste + trace | — | témoin | Filtrer la politique par l’information cible. |

## GI07

**terme** · 9 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A02](../../../INVENTAIRE.md#famille-a) | Substitution et unification | terme | — | — | Termes finis libres et test d’occurrence. |
| [A09](../../../INVENTAIRE.md#famille-a) | Représentations équivalentes | terme | — | — | Normaliser les noms liés avant comparaison. |
| [M06](../../../INVENTAIRE.md#famille-m) | Anti-unification et généralisation structurelle | terme | — | — | Généraliser les désaccords avec partage des variables. |
| [N03](../../../INVENTAIRE.md#famille-n) | Conjonction, abstraction et prédicat intermédiaire | terme | — | — | Nommer une conjonction et contrôler ses variables libres. |
| [O01](../../../INVENTAIRE.md#famille-o) | Rejouer une relation sur de nouveaux sites | terme | — | — | Respecter les variables répétées. |
| [E3-01](../../E3.md) | Oubli logique exact | terme | — | — | Élimination propositionnelle par les deux valuations. |
| [E3-08](../../E3.md) | Substitution sans capture | terme | — | — | Renommage frais avant substitution. |
| [E7-01](../../E7.md) | Réification des règles de raisonnement | terme | — | — | Distinguer syntaxe citée et application. |
| [E8-05](../../E8.md) | Pertinence logique d’une implication | terme | — | — | Vérifier le partage des variables, condition nécessaire seulement. |

## GI08

**fixe + liste + terme** · 3 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [M07](../../../INVENTAIRE.md#famille-m) | Induction logique relationnelle récursive | fixe + liste + terme | — | témoin · Preuve | Tester chaque règle récursive par clôture. |
| [E25-01](../../passe-3/E25.md) | Diagnostiquer l’insuffisance du calcul disponible | fixe + liste + terme | — | témoin | Fermeture de l’espace expressif puis différence avec la cible. |
| [E25-10](../../passe-3/E25.md) | Évaluer la complétude relative d’une bibliothèque | fixe + liste + terme | — | décision | Comparer les fermetures finies à toutes les tables de l’arité choisie. |

## GI09

**terme + trace** · 3 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A06](../../../INVENTAIRE.md#famille-a) | Objets, propriétés et événements réifiés | terme + trace | — | — | Donner un identifiant à l’événement cité. |
| [V05](../../../INVENTAIRE.md#famille-v) | Versions, migration et retour arrière | terme + trace | — | — | Migration réversible avec identité des versions. |
| [E2-11](../../E2.md) | Niveaux de langage et citation | terme + trace | — | — | Représenter une phrase sans l’affirmer. |

## GI10

**fixe + liste** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [H02](../../../INVENTAIRE.md#famille-h) | Passage critique et composantes | fixe + liste | — | témoin | Tester le retrait des sommets ou arêtes. |
| [E4-03](../../E4.md) | Modèles stables avec négation cyclique | fixe + liste | — | famille | Calculer la clôture du programme réduit pour chaque candidat. |

## GI11

**fixe + liste + trace** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [R08](../../../INVENTAIRE.md#famille-r) | Réparation locale et reprise incrémentale | fixe + liste + trace | — | témoin | Réutiliser le préfixe encore justifié. |
| [W03](../../../INVENTAIRE.md#famille-w) | Localiser automatiquement la première rupture | fixe + liste + trace | — | témoin | Localiser le premier prérequis perdu. |

## GI12

**fixe + terme + trace** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [D09](../../../INVENTAIRE.md#famille-d) | Révision rétrospective des traces | fixe + terme + trace | — | — | Réappliquer les prédicats révisés aux faits d’époque. |
| [M09](../../../INVENTAIRE.md#famille-m) | Apprentissage à partir d’une démonstration expliquée | fixe + terme + trace | — | — | Généraliser les prémisses réellement utilisées. |

## GI13

**liste + terme + trace** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [N02](../../../INVENTAIRE.md#famille-n) | Construire une propriété historique | liste + terme + trace | — | témoin · Contexte | Créer une propriété de l’historique disponible. |
| [W08](../../../INVENTAIRE.md#famille-w) | Apprentissage du choix de stratégie | liste + terme + trace | — | témoin · Expérience | Comparer les méthodes sur familles réservées. |

## GI14

**syntaxe** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A01](../../../INVENTAIRE.md#famille-a) | Symboles, constantes, variables et types | — | — | — | Tables et étiquettes de type déjà fournies. |
| [A03](../../../INVENTAIRE.md#famille-a) | Prédicats à plusieurs arguments | — | — | — | Ordre et arité des positions. |

## GI15

**fixe + liste + terme + trace** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [M08](../../../INVENTAIRE.md#famille-m) | Apprentissage incrémental et dérive de loi | fixe + liste + terme + trace | — | témoin · Contexte | Distinguer nouvelle période et ancienne erreur. |

## GI16

**fixe + terme** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [E11](../../../INVENTAIRE.md#famille-e) | Raisonnement équationnel et congruence | fixe + terme | — | — | Fermeture par congruence sur termes donnés. |

## GA01

**mesure** · 60 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A08](../../../INVENTAIRE.md#famille-a) | Niveaux de description et unités | terme | mesure | — | Refuser les unités incompatibles. |
| [D07](../../../INVENTAIRE.md#famille-d) | Consolidation et compression | fixe + pli + trace | mesure | — | Mesurer la compression et conserver les exceptions. |
| [F09](../../../INVENTAIRE.md#famille-f) | Révision minimale et retour à une ancienne théorie | liste + pli + trace | mesure | témoin | Distance de changement et versions réversibles. |
| [G01](../../../INVENTAIRE.md#famille-g) | Comptage, ordre et extrema | pli | mesure | — | Compter par groupe et conserver les égalités. |
| [G04](../../../INVENTAIRE.md#famille-g) | Ensembles, multisets et multiplicité | pli | mesure | — | Compter les occurrences avant projection. |
| [G06](../../../INVENTAIRE.md#famille-g) | Congruences, parité et périodicité | pli | mesure | — | Opération compatible avec les classes de restes. |
| [G09](../../../INVENTAIRE.md#famille-g) | Suites, récurrences et fonctions par morceaux | pli + terme | mesure | — | Cas de base, récurrence et séparation des gardes. |
| [G10](../../../INVENTAIRE.md#famille-g) | Calcul combinatoire et dénombrement | liste + pli | mesure | valeur | Compter les objets distincts après contraintes. |
| [H04](../../../INVENTAIRE.md#famille-h) | Orientation et réflexion | liste + pli | mesure | témoin | Repère et transformations autorisées. |
| [H06](../../../INVENTAIRE.md#famille-h) | Repères locaux et changement de référentiel | pli | mesure | — | Transformer les coordonnées entre repères. |
| [H10](../../../INVENTAIRE.md#famille-h) | Géométrie métrique et visibilité | pli | mesure | — | Métrique, rayon et obstruction. |
| [I03](../../../INVENTAIRE.md#famille-i) | Estimation de phase et période | liste + pli + terme | mesure | valeur · Contexte | Séparer phase, période et effet d’une commande. |
| [I06](../../../INVENTAIRE.md#famille-i) | Horloges multiples et synchronisation | pli | mesure | — | Intersecter les fenêtres, tester les décalages. |
| [J01](../../../INVENTAIRE.md#famille-j) | Contribution à un critère observé | pli | mesure | — | Retour à même budget, même point de départ. |
| [J10](../../../INVENTAIRE.md#famille-j) | Lois quantitatives et dépendances qualitatives | liste + pli + terme | mesure | valeur · Lignes fixes | Sens et amplitude des variations dans les mêmes unités. |
| [K06](../../../INVENTAIRE.md#famille-k) | Probabilités et mise à jour bayésienne | pli | mesure | — | Normalisation de poids non négatifs. |
| [L07](../../../INVENTAIRE.md#famille-l) | Parcimonie et longueur de description | pli + terme | mesure | — | Fixer le codage pour comparer les descriptions. |
| [N07](../../../INVENTAIRE.md#famille-n) | Invention d’une variable d’état ou d’un compteur | liste + pli + terme + trace | mesure | témoin · Contexte | Mémoire auxiliaire et effet sur la prévision. |
| [P02](../../../INVENTAIRE.md#famille-p) | Composer un objectif et sa mesure | pli | mesure | — | Conserver l’identité du candidat évalué. |
| [Q05](../../../INVENTAIRE.md#famille-q) | Contraintes globales et couplage maximal | liste + pli | mesure | témoin | Taille du couplage et témoin d’insuffisance. |
| [Q08](../../../INVENTAIRE.md#famille-q) | Optimisation discrète et flot à coût minimum | liste + pli | mesure | témoin | Coûts et capacités sur un domaine discret. |
| [Q09](../../../INVENTAIRE.md#famille-q) | Noyau insatisfaisable et relaxation minimale | liste + pli | mesure | témoin | Comparer relaxation par inclusion et coût minimum. |
| [R07](../../../INVENTAIRE.md#famille-r) | Planification temporelle et ordonnancement | liste + pli | mesure | témoin | Contraintes de temps et exclusion de ressources. |
| [R09](../../../INVENTAIRE.md#famille-r) | Plan robuste, politique cyclique ou sous risque | fixe + pli | mesure | — | Séparer garantie finie, équité et risque. |
| [T02](../../../INVENTAIRE.md#famille-t) | Valeur de l’information | liste + pli | mesure | valeur | Valeur après réponse moins coûts de mesure et de retour. |
| [T06](../../../INVENTAIRE.md#famille-t) | Choix minimax d’une expérience | liste + pli | mesure | témoin | Borner la taille du pire ensemble résiduel. |
| [W01](../../../INVENTAIRE.md#famille-w) | Comparer deux budgets de réflexion | pli + trace | mesure | — | Comparer le gain marginal par coût. |
| [W04](../../../INVENTAIRE.md#famille-w) | Auto-évaluation et calibration | pli + trace | mesure | — | Comparer fréquence et confiance annoncée. |
| [Y07](../../../INVENTAIRE.md#famille-y) | Équilibre, négociation et incitations | pli | mesure | — | Contrôler les déviations unilatérales selon les gains. |
| [Z10](../../../INVENTAIRE.md#famille-z) | Apprentissage d’une stratégie par récompense différée | liste + pli + terme | mesure | témoin · Expérience | Crédit différé et hypothèses sur les récompenses. |
| [AB03](../../../INVENTAIRE.md#famille-ab) | Enregistrer le coût, les prérequis et la décision changée | pli + trace | mesure | — | Mesurer coût et effet sur le choix. |
| [AB05](../../../INVENTAIRE.md#famille-ab) | Apprendre les interactions entre méthodes | pli + trace | mesure | — | Retraits croisés et gain conjoint. |
| [AB06](../../../INVENTAIRE.md#famille-ab) | Séparer fréquence et fiabilité | fixe + pli + trace | mesure | — | Pondérer les groupes indépendants. |
| [E2-10](../../E2.md) | Dépendance et indépendance conditionnelle | pli | mesure | — | Vérifier la factorisation conditionnelle quand définie. |
| [E4-04](../../E4.md) | Fusion symétrique sous contrainte | pli | mesure | — | Distance aux sources et contraintes impératives. |
| [E5-03](../../E5.md) | Biais de sélection par effet commun | pli | mesure | — | Comparer avant et après conditionnement. |
| [E5-07](../../E5.md) | Incertitude du modèle et variabilité du monde | liste + pli | mesure | relation | Comparer les lois conjointes des répétitions. |
| [E5-12](../../E5.md) | Regret maximal et choix prudent | pli | mesure | — | Comparer chaque gain au meilleur de son scénario. |
| [E8-03](../../E8.md) | Cycle collectif de préférences | fixe + pli | mesure | — | Majorité par paire, recherche de cycle. |
| [E8-10](../../E8.md) | Cohérence dimensionnelle d’une loi inconnue | pli + terme | mesure | — | Résoudre les contraintes sur les exposants d’unités. |
| [E11-05](../../passe-2/E11.md) | Invariants projectifs | pli | mesure | — | Préserver le birapport quand défini. |
| [E11-08](../../passe-2/E11.md) | Subdivision par intersections | pli | mesure | — | Construire les intersections au bon niveau. |
| [E11-13](../../passe-2/E11.md) | Relèvement d’un chemin périodique | pli | mesure | — | Dérouler les phases avec borne sur les incréments. |
| [E14-02](../../passe-2/E14.md) | Reconstruction par horloges vectorielles | pli | mesure | — | Comparer les vecteurs et fusionner par maximum. |
| [E15-07](../../passe-2/E15.md) | Preuves multiples → poids probabiliste | fixe + pli + trace | mesure | — | Calculer sur les événements sources disjoints. |
| [E15-08](../../passe-2/E15.md) | Probabilité → nécessité logique | pli | mesure | — | Un événement de masse nulle peut rester possible. |
| [E19-03](../../passe-3/E19.md) | Transport parallèle dépendant du chemin | pli | mesure | — | Transporter le vecteur selon chaque arc. |
| [E20-02](../../passe-3/E20.md) | Agrégation markovienne exacte | pli | mesure | — | Égalité des probabilités vers chaque classe. |
| [E20-06](../../passe-3/E20.md) | Dépendance à l’âge d’une attente | pli | mesure | — | Comparer les attentes conditionnelles à âges différents. |
| [E20-07](../../passe-3/E20.md) | Compétition entre événements aléatoires | pli | mesure | — | Modèle de dépendance des horloges et premier événement. |
| [E23-07](../../passe-3/E23.md) | Agrégation sous contrainte logique | pli | mesure | — | Vérifier la cohérence après vote par proposition. |
| [E23-08](../../passe-3/E23.md) | Cascade d’information et observation des actions | liste + pli | mesure | relation | Tester ce que l’action révèle du signal privé. |
| [E23-10](../../passe-3/E23.md) | Seuil de diffusion et masse critique | fixe + liste + pli | mesure | témoin | Minimiser les graines et itérer le seuil. |
| [E23-12](../../passe-3/E23.md) | Valeur marginale d’une coalition | liste + pli | mesure | valeur | Contribution marginale sur les permutations. |
| [E24-01](../../passe-3/E24.md) | Marginales → couplage → existence d’un monde | pli | mesure | — | Chercher un couplage global des lois marginales. |
| [E24-02](../../passe-3/E24.md) | Indépendance → agrégation → prédiction | pli | mesure | — | Vérifier la factorisation jointe complète. |
| [E24-04](../../passe-3/E24.md) | Prédiction → sélection adaptative → garantie | pli | mesure | — | Recalculer la couverture sous sélection. |
| [E25-05](../../passe-3/E25.md) | Choisir entre puissance expressive et coût de preuve | fixe + liste + pli + terme | mesure | témoin | Mesurer coût des définitions et portée des conclusions. |
| [E26-03](../../passe-3/E26.md) | GSD · Rencontres stochastiques sur un espace partagé | pli | mesure | — | Extrêmes sur les couplages compatibles. |
| [E26-07](../../passe-3/E26.md) | GMD · Reconstitution de repères modulo symétrie | pli | mesure | — | Choisir des relèvements compatibles sur le cycle. |

## GA02

**axiomes + mesure** · 50 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [G05](../../../INVENTAIRE.md#famille-g) | Arithmétique entière, rationnelle et intervalles | pli | axiomes + mesure | — | Préciser domaine numérique et arrondi. |
| [G07](../../../INVENTAIRE.md#famille-g) | Algèbre linéaire et corps finis | pli + terme | axiomes + mesure | — | Corps, pivots et certificat de solution. |
| [G08](../../../INVENTAIRE.md#famille-g) | Conservation, bornes et monotonie | pli + terme | axiomes + mesure | — | Vérifier les invariants et bornes pour les transitions. |
| [J09](../../../INVENTAIRE.md#famille-j) | Dynamique autonome, équilibre et saturation | liste | axiomes + mesure | relation | Évolution sans commande et régime limite. |
| [K07](../../../INVENTAIRE.md#famille-k) | Incertitude imprécise et décision robuste | pli | axiomes + mesure | — | Borner le pire cas sur les scénarios admissibles. |
| [Q07](../../../INVENTAIRE.md#famille-q) | Théories combinées et contraintes numériques | pli + terme | axiomes + mesure | — | Partager les égalités et respecter les sortes des théories. |
| [S05](../../../INVENTAIRE.md#famille-s) | Heuristiques admissibles et bornes | terme | axiomes + mesure | — | Admissibilité de la borne pour chaque état concerné. |
| [Z07](../../../INVENTAIRE.md#famille-z) | Systèmes hybrides et dynamique continue | liste | axiomes + mesure | relation | Détecter aussi les événements entre mesures. |
| [AB07](../../../INVENTAIRE.md#famille-ab) | Estimer l’incertitude du rappel | trace | axiomes + mesure | — | Estimer l’incertitude et permettre l’abstention. |
| [E5-02](../../E5.md) | Récupérabilité d’une statistique | — | axiomes + mesure | — | Encadrer la statistique sur toutes les complétions. |
| [E7-08](../../E7.md) | Borne de complexité sur toute stratégie | pli + terme | axiomes + mesure | — | Borne sur toutes les stratégies de l’espace annoncé. |
| [E11-02](../../passe-2/E11.md) | Réalisation d’un réseau de distances | pli + terme | axiomes + mesure | — | Réalisation ou obstruction dans la dimension demandée. |
| [E11-03](../../passe-2/E11.md) | Rigidité et degrés de liberté | pli + terme | axiomes + mesure | — | Compter les déformations hors isométries. |
| [E11-09](../../passe-2/E11.md) | Enveloppe convexe et hyperplan séparateur | pli + terme | axiomes + mesure | — | Combinaison convexe ou séparation. |
| [E11-10](../../passe-2/E11.md) | Décomposition en régions de proximité | — | axiomes + mesure | — | Certifier des régions complètes de proximité. |
| [E11-11](../../passe-2/E11.md) | Espace des configurations d’un corps étendu | — | axiomes + mesure | — | Admissibilité de la pose du corps entier. |
| [E12-02](../../passe-2/E12.md) | Arrondi vers l’extérieur et certificat numérique | pli | axiomes + mesure | — | Arrondi dirigé préservant l’inclusion. |
| [E12-03](../../passe-2/E12.md) | Existence, nombre et isolement des racines | terme | axiomes + mesure | — | Isoler aussi les racines sans changement de signe. |
| [E12-05](../../passe-2/E12.md) | Limite et valeur atteinte | terme | axiomes + mesure | — | Distinguer limite et réalisation exacte. |
| [E12-06](../../passe-2/E12.md) | Continuité et module de précision | pli | axiomes + mesure | — | Relier précision d’entrée et erreur de sortie. |
| [E12-07](../../passe-2/E12.md) | Différentiabilité et analyse locale | terme | axiomes + mesure | — | Comparer les limites des pentes latérales. |
| [E12-08](../../passe-2/E12.md) | Accumulation continue avec erreur bornée | pli | axiomes + mesure | — | Borne d’erreur de quadrature sous régularité donnée. |
| [E12-10](../../passe-2/E12.md) | Horizon maximal de solution | terme | axiomes + mesure | — | Intervalle maximal d’existence et singularités. |
| [E12-11](../../passe-2/E12.md) | Stabilité et attraction | terme | axiomes + mesure | — | Stabilité et attraction à distinguer. |
| [E12-13](../../passe-2/E12.md) | Enveloppe des trajectoires accessibles | — | axiomes + mesure | — | Enveloppe continue et témoins d’atteinte. |
| [E12-14](../../passe-2/E12.md) | Accumulation de sauts en temps fini | terme | axiomes + mesure | — | Convergence des durées et règle de continuation. |
| [E12-15](../../passe-2/E12.md) | Sensibilité et conditionnement | pli | axiomes + mesure | — | Amplification des perturbations d’entrée. |
| [E15-14](../../passe-2/E15.md) | Séquence de transformations → budget d’erreur | — | axiomes + mesure | — | Propager l’erreur avec le gain de chaque étape. |
| [E16-07](../../passe-2/E16.md) | CX · Permutation d’une limite et d’une intégrale | terme | axiomes + mesure | — | Justifier l’échange limite-intégrale. |
| [E19-01](../../passe-3/E19.md) | Tester la géométrie par défaut angulaire | pli + terme | axiomes + mesure | — | Écart angulaire et hypothèse de courbure. |
| [E19-02](../../passe-3/E19.md) | Construire une géodésique dans une carte courbe | pli + terme | axiomes + mesure | — | Construire la géodésique de la métrique donnée. |
| [E19-07](../../passe-3/E19.md) | Distinguer retournement local et recouvrement global | — | axiomes + mesure | — | Contrôler aussi les collisions globales. |
| [E19-08](../../passe-3/E19.md) | Étirement anisotrope et changement de repère | pli + terme | axiomes + mesure | — | Analyser les valeurs propres du tenseur de déformation. |
| [E19-10](../../passe-3/E19.md) | Prolonger des contraintes de déformation | pli + terme | axiomes + mesure | — | Contraintes d’ancrage et unicité du minimum. |
| [E20-03](../../passe-3/E20.md) | Stationnarité, convergence et moyenne temporelle | pli | axiomes + mesure | — | Comparer loi invariante, convergence et moyenne sur trajectoire. |
| [E20-04](../../passe-3/E20.md) | Premier passage et temps moyen | pli | axiomes + mesure | — | Sommer les probabilités de première arrivée et leurs délais. |
| [E20-05](../../passe-3/E20.md) | Queue lourde et attente infinie | pli | axiomes + mesure | — | Somme infinie des probabilités de survie. |
| [E20-09](../../passe-3/E20.md) | Extinction par plus petit point fixe | pli + terme | axiomes + mesure | — | Plus petite solution réelle, au-delà de l’itération sur ensembles finis. |
| [E20-10](../../passe-3/E20.md) | Variation quadratique et règle de calcul | terme | axiomes + mesure | — | Convergence stochastique des variations, convention d’intégration. |
| [E20-12](../../passe-3/E20.md) | Bifurcation d’un équilibre | pli | axiomes + mesure | — | Séparer les régimes selon le paramètre. |
| [E20-13](../../passe-3/E20.md) | Cycle limite et section de retour | — | axiomes + mesure | — | Section de retour et attraction des orbites proches. |
| [E20-14](../../passe-3/E20.md) | Bassins d’attraction et séparatrice | terme | axiomes + mesure | — | Partition des conditions initiales par régime limite. |
| [E21-06](../../passe-3/E21.md) | Classes de cycles modulo les bords | pli + terme | axiomes + mesure | — | Construire les cycles et quotienter par les bords. |
| [E21-07](../../passe-3/E21.md) | Dualité et certificat d’optimalité | pli + terme | axiomes + mesure | — | Solution réalisable et borne duale égale. |
| [E21-13](../../passe-3/E21.md) | Différents modes de convergence | terme | axiomes + mesure | — | Distinguer les quantificateurs des modes de convergence. |
| [E21-15](../../passe-3/E21.md) | Construction sur un espace complet | terme | axiomes + mesure | — | Domaine complet ou construction d’une limite manquante. |
| [E23-04](../../passe-3/E23.md) | Consensus et quantité conservée | pli + terme | axiomes + mesure | — | Préservation de la somme en plus de l’accord. |
| [E23-05](../../passe-3/E23.md) | Polarisation par interaction sélective | pli | axiomes + mesure | — | Actualiser le voisinage en fonction des valeurs. |
| [E24-06](../../passe-3/E24.md) | Probabilités → exécution conditionnelle → budget global | pli | axiomes + mesure | — | Composer les garanties conditionnelles sur les préfixes. |
| [E26-18](../../passe-3/E26.md) | SMX · Échanger arrêt aléatoire et espérance | pli + terme | axiomes + mesure | — | Contrôler les contributions rares avant un passage à la limite. |

## GA03

**axiomes** · 49 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [E08](../../../INVENTAIRE.md#famille-e) | Résolution, réfutation et preuve par cas | terme | axiomes | — | Décharger toutes les branches, contrôler leur exhaustivité. |
| [E10](../../../INVENTAIRE.md#famille-e) | Preuve inductive ou par invariant | terme | axiomes | — | Base et étape pour toute taille admise. |
| [E12](../../../INVENTAIRE.md#famille-e) | Raisonnement hypothétique et décharge | terme + trace | axiomes | — | Aucun fait local ne s’échappe sans décharge. |
| [H11](../../../INVENTAIRE.md#famille-h) | Réduction d’un problème à un autre | terme | axiomes | — | Traduction, retour et préservation du verdict. |
| [K08](../../../INVENTAIRE.md#famille-k) | Identifiabilité et équivalence observationnelle | terme | axiomes | — | Prouver la portée de l’absence de test discriminant. |
| [N09](../../../INVENTAIRE.md#famille-n) | Changement de langage de description | terme | axiomes | — | Justifier la traduction dans le nouveau langage. |
| [U06](../../../INVENTAIRE.md#famille-u) | Boucles, branchements et conditions d’arrêt | terme | axiomes | — | Sémantique du programme et justification de l’arrêt. |
| [U09](../../../INVENTAIRE.md#famille-u) | Réécriture équationnelle et formes normales | terme | axiomes | — | Équivalence et conditions de normalisation. |
| [X05](../../../INVENTAIRE.md#famille-x) | Explication fidèle et certificat de décision | fixe + terme + trace | axiomes | — | Certificat rejouable avec faits disponibles à la décision. |
| [Z04](../../../INVENTAIRE.md#famille-z) | Preuve mathématique structurée | liste + terme | axiomes | témoin · Preuve | Produire et contrôler les lemmes. |
| [Z05](../../../INVENTAIRE.md#famille-z) | Types dépendants et logique d’ordre supérieur | terme | axiomes | — | Univers de types et règles de formation. |
| [Z06](../../../INVENTAIRE.md#famille-z) | Logiques de ressources et séparation | terme | axiomes | — | Comptabilité des ressources et règle de séparation. |
| [Z08](../../../INVENTAIRE.md#famille-z) | Calcul symbolique exact | terme | axiomes | — | Domaine d’expression et égalités admissibles. |
| [E2-13](../../E2.md) | Contraintes sur les modèles finis et infinis | terme | axiomes | — | Démontrer la frontière entre cardinal fini et infini. |
| [E3-10](../../E3.md) | Réécriture avec preuve de confluence | terme | axiomes | — | Joignabilité des branches et hypothèses de terminaison. |
| [E4-07](../../E4.md) | Préservation par homomorphisme | liste + terme | axiomes | décision | Les témoins peuvent être fusionnés. Écarter les conclusions reposant sur leur distinction. |
| [E4-12](../../E4.md) | Preuve compositionnelle par contrats | terme | axiomes | — | Compatibilité des garanties et hypothèses. |
| [E4-13](../../E4.md) | Conservativité d’une extension de théorie | terme | axiomes | — | Étendre chaque modèle ancien sans imposer un fait ancien nouveau. |
| [E5-11](../../E5.md) | Synthèse et preuve d’un plan paramétrique | liste + terme | axiomes | témoin · Preuve | Invariance et décroissance pour tout paramètre. |
| [E7-02](../../E7.md) | Synthèse d’une règle dérivée avec obligations | liste + terme | axiomes | témoin · Preuve | Recenser les prémisses non déchargées. |
| [E7-03](../../E7.md) | Vérification séparée d’une tactique inventée | fixe + terme + trace | axiomes | — | Validation indépendante des dépendances. |
| [E7-04](../../E7.md) | Validité et complétude d’une méthode | terme | axiomes | — | Vérifier les deux directions de correction et complétude. |
| [E7-07](../../E7.md) | Limite de décision par réduction | terme | axiomes | — | Réduction uniforme du problème de décision. |
| [E7-10](../../E7.md) | Décider, énumérer ou attendre | terme | axiomes | — | Identifier les garanties d’arrêt positives et négatives. |
| [E11-14](../../passe-2/E11.md) | Topologie selon la dimension | fixe + terme | axiomes | — | Certificat topologique sensible à la dimension. |
| [E12-09](../../passe-2/E12.md) | Existence et unicité d’une dynamique | terme | axiomes | — | Construction de solutions ou preuve d’unicité dans une classe. |
| [E14-07](../../passe-2/E14.md) | Sécurité d’un changement de configuration | terme | axiomes | — | Intersection durant la transition et état conservé. |
| [E14-09](../../passe-2/E14.md) | Consensus et hypothèses de progrès | liste + terme | axiomes | témoin | Hypothèses du modèle asynchrone et condition de progrès. |
| [E14-10](../../passe-2/E14.md) | Accord malgré équivoque | liste + terme | axiomes | témoin | Ensemble de fautes et garanties du canal. |
| [E14-11](../../passe-2/E14.md) | Convergence de répliques par fusion | terme | axiomes | — | Lois de fusion et hypothèses de livraison. |
| [E14-15](../../passe-2/E14.md) | Impossibilité de briser une symétrie anonyme | terme | axiomes | — | Induction sur la symétrie de chaque tour. |
| [E15-02](../../passe-2/E15.md) | Compatibilité des domaines de deux théories | terme | axiomes | — | Même cardinalité sur les sortes partagées. |
| [E15-03](../../passe-2/E15.md) | Échange disjonctif entre solveurs | terme | axiomes | — | Justifier la disjonction autorisée par la théorie avant de la communiquer. |
| [E15-11](../../passe-2/E15.md) | Hypothèses réciproques → preuve globale | fixe + terme + trace | axiomes | — | Base non circulaire pour les garanties réciproques. |
| [E19-05](../../passe-3/E19.md) | Obstruction à un dépliage isométrique | terme | axiomes | — | Comparer les invariants intrinsèques des surfaces. |
| [E19-09](../../passe-3/E19.md) | Compatibilité d’un champ de déformation | terme | axiomes | — | Comparer les dérivées croisées sous régularité requise. |
| [E20-08](../../passe-3/E20.md) | Information licite à l’arrêt | terme + trace | axiomes | — | Mesurabilité de l’arrêt et conditions du passage à l’espérance. |
| [E21-02](../../passe-3/E21.md) | Propriété universelle et factorisation unique | terme | axiomes | — | Factorisation pour toutes les flèches admissibles. |
| [E21-03](../../passe-3/E21.md) | Naturalité entre traductions | terme | axiomes | — | Commutation pour toute application admise. |
| [E21-04](../../passe-3/E21.md) | Recollement local et unicité | terme | axiomes | — | Accord sur les intersections et recollement global. |
| [E21-05](../../passe-3/E21.md) | Exactitude et obstruction algébrique | terme | axiomes | — | Comparer noyau et image et traiter tout entier de l’exemple. |
| [E21-08](../../passe-3/E21.md) | Compacité logique et limite de finitude | terme | axiomes | — | Passer des fragments finis à la satisfiabilité du premier ordre. |
| [E21-09](../../passe-3/E21.md) | Théorie incomplète et indépendance effective | terme | axiomes | — | Vérifier les hypothèses de force et d’effectivité de la théorie. |
| [E21-11](../../passe-3/E21.md) | Construction diagonale contre une énumération | terme | axiomes | — | Construire l’objet diagonal et exhiber son désaccord pour tout indice. |
| [E21-12](../../passe-3/E21.md) | Structure induite par un adjoint | terme | axiomes | — | Justifier l’équivalence des deux contraintes pour toutes les entrées. |
| [E23-03](../../passe-3/E23.md) | Connexité conjointe et propagation répétée | liste + terme | axiomes | décision | Propagation sous hypothèses de mémoire et répétition. |
| [E25-06](../../passe-3/E25.md) | Distinguer admissibilité et dérivabilité | terme | axiomes | — | Distinguer admissibilité vacante et dérivation. |
| [E25-09](../../passe-3/E25.md) | Préserver les preuves lors d’un changement de calcul | terme | axiomes | — | Expansion terminante de toute preuve utilisant l’abréviation. |
| [E26-31](../../passe-3/E26.md) | MXI · Composer des extensions conservatrices | terme | axiomes | — | Renommage des symboles auxiliaires et extension simultanée. |

## GA04

**langue** · 21 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [O07](../../../INVENTAIRE.md#famille-o) | Transfert intermodal | liste + terme | langue | témoin | Deux codages et une sémantique commune. |
| [Z01](../../../INVENTAIRE.md#famille-z) | Analyse syntaxique et sémantique compositionnelle | terme | langue | — | Du texte à des lectures structurées. |
| [Z02](../../../INVENTAIRE.md#famille-z) | Référence, contexte et dialogue | terme + trace | langue | — | Lier les référents au contexte et clarifier. |
| [E8-01](../../E8.md) | Implicature annulable | fixe + terme + trace | langue | — | Annuler l’implicature et préserver l’assertion. |
| [E13-03](../../passe-2/E13.md) | Présupposition et projection | terme + trace | langue | — | Projeter uniquement les présuppositions non satisfaites localement. |
| [E13-04](../../passe-2/E13.md) | Réparation du contexte présupposé | fixe + terme + trace | langue | — | Accommoder un témoin compatible ou demander une précision. |
| [E13-05](../../passe-2/E13.md) | Accessibilité des référents de discours | terme + trace | langue | — | Garder les antécédents accessibles. |
| [E13-08](../../passe-2/E13.md) | Monotonie des quantificateurs généralisés | terme | langue | — | Tester l’inclusion dans la position pertinente. |
| [E13-09](../../passe-2/E13.md) | Lecture collective et distributive | terme | langue | — | Distinguer le groupe des prédications individuelles. |
| [E13-10](../../passe-2/E13.md) | Force illocutoire et engagement | terme + trace | langue | — | Séparer engagement et réalisation. |
| [E13-11](../../passe-2/E13.md) | Résolution sémantique d’une question | terme | langue | — | Restituer les alternatives non éliminées. |
| [E13-12](../../passe-2/E13.md) | Lecture intentionnelle et existence | terme + trace | langue | — | Ne pas exporter un témoin seulement intentionnel. |
| [E13-14](../../passe-2/E13.md) | Ellipse et reconstruction des liaisons | terme | langue | — | Garder les liaisons possibles dans l’ellipse. |
| [E13-16](../../passe-2/E13.md) | Aspect lexical et achèvement | fixe + terme | langue | — | Distinguer début, activité et achèvement. |
| [E22-01](../../passe-3/E22.md) | Traduire une distinction absente de la source | terme | langue | — | Conserver les lectures perdues en traduction. |
| [E22-02](../../passe-3/E22.md) | Conserver la source de savoir à travers la traduction | fixe + terme + trace | langue | — | Préserver la source indirecte. |
| [E22-04](../../passe-3/E22.md) | Concordance négative interlinguistique | terme | langue | — | Déterminer la portée de la négation logique. |
| [E22-05](../../passe-3/E22.md) | Équivalence asymétrique de traduction | terme | langue | — | Comparer les implications dans les deux sens. |
| [E22-07](../../passe-3/E22.md) | Alternance des langues et portée locale | terme | langue | — | Sélectionner les conventions locales par segment. |
| [E22-09](../../passe-3/E22.md) | Engagement public et terrain commun | terme + trace | langue | — | Accord explicite ou simple mention. |
| [E22-13](../../passe-3/E22.md) | Question en discussion et focalisation | terme | langue | — | Déterminer les alternatives exclues sous focalisation. |

## GA05

**lire** · 13 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [B01](../../../INVENTAIRE.md#famille-b) | Décomposer la scène en composantes | fixe + trace | lire | — | Voisinage et critère d’appartenance fournis. |
| [B02](../../../INVENTAIRE.md#famille-b) | Inférer la grille et les motifs | liste + terme + trace | lire | témoin · Contexte | Comparer les pas et origines de grille possibles. |
| [B03](../../../INVENTAIRE.md#famille-b) | Lire une légende et son domaine | liste + trace | lire | décision | Tester le lien entre signe et objet. |
| [B04](../../../INVENTAIRE.md#famille-b) | Confronter deux indices | trace | lire | — | Acquérir les deux indices puis chercher une contradiction. |
| [B06](../../../INVENTAIRE.md#famille-b) | Segmentations concurrentes | liste + terme + trace | lire | famille · Contexte | Conserver plusieurs partitions concurrentes. |
| [B07](../../../INVENTAIRE.md#famille-b) | Séparer interface, décor et entités actives | trace | lire | — | Tester ce qui change sans effet sur le monde. |
| [B08](../../../INVENTAIRE.md#famille-b) | Définir un nouveau capteur symbolique | liste + terme + trace | lire | témoin · Lignes fixes | Grammaire de propriétés mesurables et test réservé. |
| [B09](../../../INVENTAIRE.md#famille-b) | Regrouper par mouvement commun | trace | lire | — | Regrouper par déplacement compatible. |
| [S02](../../../INVENTAIRE.md#famille-s) | Valider chaque prédiction réelle | trace | lire | — | Vérifier avant de poursuivre. |
| [S08](../../../INVENTAIRE.md#famille-s) | Planification continue et horizon glissant | liste + trace | lire | témoin | Recalculer à horizon glissant. |
| [T05](../../../INVENTAIRE.md#famille-t) | Conception active d’un capteur | liste + terme + trace | lire | témoin · Expérience | Changer de capteur selon les hypothèses concurrentes. |
| [X01](../../../INVENTAIRE.md#famille-x) | Vérification en ligne | trace | lire | — | Signaler la première discordance avant commande. |
| [X09](../../../INVENTAIRE.md#famille-x) | Comparaison indépendante entre simulateur et réalité | liste + trace | lire | valeur | Comparer par horizon sur données réservées. |

## GA06

**controle** · 12 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [D10](../../../INVENTAIRE.md#famille-d) | Mémoire prospective | trace | controle | — | Réactiver une intention quand sa garde devient vraie. |
| [S03](../../../INVENTAIRE.md#famille-s) | Exploration bornée de trajectoires | liste | controle | relation | Signaler l’épuisement du budget. |
| [S04](../../../INVENTAIRE.md#famille-s) | Changer le budget d’une recherche bloquée | trace | controle | — | Comparer les gains à coût contrôlé. |
| [S11](../../../INVENTAIRE.md#famille-s) | Stratégie de recherche en temps limité | liste | controle | témoin | Conserver un plan valide à l’interruption. |
| [T01](../../../INVENTAIRE.md#famille-t) | Expérience qui change la décision | liste | controle | témoin | Séparer les décisions utiles et pas seulement les modèles. |
| [T09](../../../INVENTAIRE.md#famille-t) | Expérience sûre sous budget irréversible | fixe + liste | controle | témoin | Préserver la possibilité de conclure sous budget. |
| [W02](../../../INVENTAIRE.md#famille-w) | Arbitrer entre approfondir et agir | liste | controle | décision | Préserver un budget pour agir. |
| [W05](../../../INVENTAIRE.md#famille-w) | Routage des questions entre capacités | liste | controle | témoin | Router selon les prérequis manquants. |
| [W09](../../../INVENTAIRE.md#famille-w) | Gestion des coûts et famine des sous-problèmes | trace | controle | — | Surveiller l’ancienneté des tâches délaissées. |
| [Y08](../../../INVENTAIRE.md#famille-y) | Normes, permissions et engagements | — | controle | — | Séparer permission et possibilité. |
| [Z12](../../../INVENTAIRE.md#famille-z) | Contraintes de sécurité et de préférence | — | controle | — | Maintenir les obligations impératives. |
| [AB09](../../../INVENTAIRE.md#famille-ab) | Gestion des coûts du rappel | trace | controle | — | Comparer coût de rappel et gain attendu. |

## GA07

**loi** · 11 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [I05](../../../INVENTAIRE.md#famille-i) | Effets différés et attribution temporelle | trace | loi | — | Distinguer retard et nouvelle cause. |
| [J04](../../../INVENTAIRE.md#famille-j) | Causes concurrentes d’un changement | liste | loi | décision | Distinguer cause directe et mécanisme intermédiaire. |
| [J05](../../../INVENTAIRE.md#famille-j) | Causalité structurelle et intervention | — | loi | — | Remplacer un mécanisme au lieu de filtrer ses effets. |
| [J06](../../../INVENTAIRE.md#famille-j) | Contrefactuel individuel | — | loi | — | Conserver la même cause latente dans les deux scénarios. |
| [J07](../../../INVENTAIRE.md#famille-j) | Causes conjointes et causes redondantes | liste | loi | relation | Distinguer causes substituables et conjointes. |
| [N06](../../../INVENTAIRE.md#famille-n) | Invention d’une relation de dépendance | liste + terme | loi | témoin · Expérience | Construire et tester la relation explicative. |
| [V03](../../../INVENTAIRE.md#famille-v) | Réviser la structure causale | fixe + trace | loi | — | Modifier le mécanisme et réexaminer ses conséquences. |
| [E5-05](../../E5.md) | Identifiabilité d’un effet causal | — | loi | — | Deux modèles observationnellement égaux, effets distincts. |
| [E6-02](../../E6.md) | Analogie d’un objet vers un mécanisme composé | liste | loi | témoin | Former des rôles composites avant l’alignement. |
| [E6-05](../../E6.md) | Compatibilité entre niveaux d’abstraction causale | — | loi | — | Même classe et intervention, même image abstraite. |
| [E6-07](../../E6.md) | Certificat de non-transportabilité | — | loi | — | Deux prolongements en désaccord hors support. |

## GA08

**agir + lire** · 8 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [J11](../../../INVENTAIRE.md#famille-j) | Séparer action, attente et réaction du monde | trace | agir + lire | — | Comparer attente, geste et réaction spontanée. |
| [M03](../../../INVENTAIRE.md#famille-m) | Découverte expérimentale de lois | liste + terme + trace | agir + lire | témoin · Expérience | Choisir le cas qui sépare les règles. |
| [T03](../../../INVENTAIRE.md#famille-t) | Essai différentiel | trace | agir + lire | — | Faire varier un facteur contrôlé. |
| [T04](../../../INVENTAIRE.md#famille-t) | Enquête à plusieurs étapes | liste + trace | agir + lire | témoin | Préparer les conditions d’une mesure ultérieure. |
| [T07](../../../INVENTAIRE.md#famille-t) | Plan factoriel et effets d’interaction | liste + trace | agir + lire | relation | Plan croisé pour identifier les interactions. |
| [U01](../../../INVENTAIRE.md#famille-u) | Prévoir et exécuter une procédure apprise | liste + terme + trace | agir + lire | témoin | Contrôle étape par étape de la procédure. |
| [X02](../../../INVENTAIRE.md#famille-x) | Rejeu extérieur à la décision | trace | agir + lire | — | Mode et point de départ comparables. |
| [AA10](../../../INVENTAIRE.md#famille-aa) | Confirmation et rétention d’un nouveau cas | fixe + trace | agir + lire | — | Confirmer l’effet réel avant rétention. |

## GA09

**langue + mesure** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [Z09](../../../INVENTAIRE.md#famille-z) | Représentation graduelle des propriétés | pli + terme | langue + mesure | — | Choisir la sémantique du degré. |
| [E22-11](../../passe-3/E22.md) | Raisonnement sur le choix des mots du locuteur | pli + terme | langue + mesure | — | Probabilités de choix des mots sous les intentions. |

## GA10

**loi + mesure** · 2 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [E6-06](../../E6.md) | Transport causal avec recomposition | liste + pli + trace | loi + mesure | valeur | Mécanismes stables et couverture des strates. |
| [E24-03](../../passe-3/E24.md) | Sélection → agrégation → intervention | pli | loi + mesure | — | Comparer les strates à distribution de référence constante. |

## GA11

**agir + axiomes + lire + mesure** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [T08](../../../INVENTAIRE.md#famille-t) | Répétition avec bruit et arrêt statistique | pli + trace | agir + axiomes + lire + mesure | — | Risque statistique et politique d’arrêt. |

## GA12

**agir + lire + mesure** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [AB08](../../../INVENTAIRE.md#famille-ab) | Exploration et correction du biais de sélection | pli + trace | agir + lire + mesure | — | Contrôler le biais d’exposition. |

## GA13

**controle + mesure** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [P07](../../../INVENTAIRE.md#famille-p) | Contraintes dures, objectifs souples et priorités | pli | controle + mesure | — | Contraintes impératives avant préférences. |

## GA14

**lire + loi** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [E5-01](../../E5.md) | Modèle du processus de visibilité | trace | lire + loi | — | Décrire le processus qui masque le signal. |

## GA15

**lire + mesure** · 1 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [K05](../../../INVENTAIRE.md#famille-k) | Modèle de bruit et d’erreur de lecture | pli + trace | lire + mesure | — | Vraisemblance des erreurs à étalonner. |

## GT01

**Traductions B23** · 47 fiches

| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |
|---|---|---|---|---|---|
| [A04](../../../INVENTAIRE.md#famille-a) | Rôles relatifs au contexte | — | — | — | Lier la propriété à l’acteur et au contexte. |
| [C05](../../../INVENTAIRE.md#famille-c) | Séparer instance et rôle | — | — | — | Abstraire l’identité en gardant le rôle. |
| [D02](../../../INVENTAIRE.md#famille-d) | Mémoire relationnelle | — | — | — | Joindre sur le même épisode et témoin. |
| [E01](../../../INVENTAIRE.md#famille-e) | Conjonction et jointure avec égalités | — | — | — | Réutiliser une colonne ou imposer son identité. |
| [E02](../../../INVENTAIRE.md#famille-e) | Disjonction des moyens, conjonction des besoins | — | — | — | Conserver la portée des alternatives. |
| [E03](../../../INVENTAIRE.md#famille-e) | Variables partagées et témoins | — | — | — | Projeter après avoir lié le même témoin. |
| [E04](../../../INVENTAIRE.md#famille-e) | Quantification universelle et existentielle | — | — | — | Respecter l’ordre des quantificateurs. |
| [E05](../../../INVENTAIRE.md#famille-e) | Négation explicite et monde ouvert | — | — | — | Deux sources de preuve, niées séparément. |
| [E06](../../../INVENTAIRE.md#famille-e) | Implication, équivalence et nécessité | — | — | — | Nécessité relative aux mondes accessibles fournis. |
| [F08](../../../INVENTAIRE.md#famille-f) | Paraconsistance locale | — | — | — | Restreindre les règles à la propagation des soutiens explicites. La paire de bits seule ne fixe pas la logique. |
| [G03](../../../INVENTAIRE.md#famille-g) | Différence et intersection de descriptions | — | — | — | Différence et intersection à schéma égal. |
| [H05](../../../INVENTAIRE.md#famille-h) | Contacts et positions relatives | — | — | — | Coordonnées relatives et convention de contact. |
| [H07](../../../INVENTAIRE.md#famille-h) | Inclusion, chevauchement et frontières | — | — | — | Déclarer le traitement de la frontière. |
| [I01](../../../INVENTAIRE.md#famille-i) | Ordre et antériorité | — | — | — | Passé et relation de précédence déjà représentés. |
| [I04](../../../INVENTAIRE.md#famille-i) | Durées et intervalles qualitatifs | — | — | — | Comparer les extrémités selon l’ordre fourni. |
| [I07](../../../INVENTAIRE.md#famille-i) | Ordre partiel et indépendance d’événements | — | — | — | Comparer les deux ordres et toute sortie pertinente encodée dans les états. |
| [J03](../../../INVENTAIRE.md#famille-j) | Effets dépendants du rôle | — | — | — | Conserver les rôles avant le changement. |
| [K01](../../../INVENTAIRE.md#famille-k) | Ensemble de mondes compatibles | — | — | — | Restreindre une relation de mondes candidats fournie, sans en fabriquer de nouveaux. |
| [K02](../../../INVENTAIRE.md#famille-k) | Prévision manquante | — | — | — | Séparer inconnu, réfuté et non modélisé. |
| [K03](../../../INVENTAIRE.md#famille-k) | Action commune à plusieurs mondes | — | — | — | Domaine de mondes non vide et résultats admissibles. |
| [L01](../../../INVENTAIRE.md#famille-l) | Comparer des explications proposées | — | — | — | Ordre de préférence donné sur les explications fournies. |
| [M02](../../../INVENTAIRE.md#famille-m) | Exemples positifs et contre-exemples | — | — | — | Paires d’exemples positifs et négatifs fournies. |
| [M04](../../../INVENTAIRE.md#famille-m) | Domaine de validité | — | — | — | Déclarer le domaine couvert et les exceptions. |
| [P03](../../../INVENTAIRE.md#famille-p) | Créer des sous-buts nécessaires | — | — | — | Préimage puis vérification d’une condition commune à tous les producteurs admis. |
| [Q01](../../../INVENTAIRE.md#famille-q) | Unifier des valeurs liées | — | — | — | Égalités imposées entre valeurs déjà liées. |
| [R01](../../../INVENTAIRE.md#famille-r) | Régression de buts positifs | — | — | — | Préimage existentielle sur transition connue. Tester aussi les suppressions. |
| [S01](../../../INVENTAIRE.md#famille-s) | Composer plusieurs effets | — | — | — | Conserver les conditions intermédiaires nécessaires. |
| [U03](../../../INVENTAIRE.md#famille-u) | Préconditions et applicabilité | — | — | — | Vérifier arguments et gardes de l’appel. |
| [U04](../../../INVENTAIRE.md#famille-u) | Concurrence entre procédures | — | — | — | Garder les concurrents non départagés à priorité donnée. |
| [U07](../../../INVENTAIRE.md#famille-u) | Macros hiérarchiques avec effets garantis | — | — | — | Vérifier les gardes aux états intermédiaires. |
| [V02](../../../INVENTAIRE.md#famille-v) | Comparer plusieurs modèles sur le même retour | — | — | — | Comparer les prédictions sur les mêmes retours. |
| [V07](../../../INVENTAIRE.md#famille-v) | Détecter que toute la famille est fausse | — | — | — | Chaque candidat de la famille donnée échoue quelque part. |
| [Y04](../../../INVENTAIRE.md#famille-y) | Logique épistémique dynamique | — | — | — | Mise à jour sur des relations d’accès et événements explicitement fournis. |
| [E2-04](../../E2.md) | Accessibilité entre mondes | — | — | — | Restreindre la nécessité aux mondes accessibles. |
| [E2-08](../../E2.md) | Connaissance distribuée | — | — | — | Croiser les mondes permis par chaque vue. |
| [E3-07](../../E3.md) | Résiduation de relations | — | — | — | Maximalité par inclusion sous la composition. |
| [E4-05](../../E4.md) | Révision contre mise à jour du monde | — | — | — | Séparer sélection du passé et changement du monde. |
| [E5-09](../../E5.md) | Ordre des mises à jour simultanées | — | — | — | Utiliser le même instant de lecture pour la variante synchrone. |
| [E5-14](../../E5.md) | Frontière des compromis | — | — | — | Éliminer les options strictement dominées. |
| [E6-04](../../E6.md) | Compatibilité de composition | — | — | — | Traduction des identités et des compositions. |
| [E6-12](../../E6.md) | Cohérence d’un cycle de traductions | — | — | — | Accord des chemins sur le domaine commun. |
| [E14-03](../../passe-2/E14.md) | Coupe globalement cohérente | — | — | — | Deux préfixes et le lien envoi-réception fournis. Retourner aussi les messages en transit. |
| [E14-04](../../passe-2/E14.md) | Terminaison répartie | — | — | — | Test de passivité globale sur une coupe certifiée, sans tâches spontanées. |
| [E14-12](../../passe-2/E14.md) | Conservation d’un invariant après fusion | — | — | — | Graphe de fusion et invariant fournis, chercher une violation. |
| [E15-13](../../passe-2/E15.md) | Approximation → transfert d’un verdict | — | — | — | Distinguer approximations hautes et basses. |
| [E21-01](../../passe-3/E21.md) | Bonne définition sur un quotient | — | — | — | Vérifier l’indépendance du représentant. |
| [E25-03](../../passe-3/E25.md) | Extraire un calcul relationnel depuis des témoins | — | — | — | Éliminer les objets intermédiaires des triplets étiquetés. |
