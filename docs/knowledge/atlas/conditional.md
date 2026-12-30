# AC7 · La question qui rend la suivante utile

**Résultat synthétique.** Un plan de deux lectures suffit à conclure dans les seize hypothèses. Avec un plafond de 32 branches, la recherche par les lectures indispensables le construit pour chacun des 720 ordres de présentation. La recherche directe récursive le trouve dans 288 ordres. Une fois la même déduction ajoutée au calcul direct, celui-ci réussit aussi les 720 ordres et coûte moins de temps. Ces 720 ordres portent sur **un même problème**.

[Protocole](conditional-protocol.md) · [Mesures des permutations](conditional.json) · [Mesures de durée](cost-index.json) · [Implémentation](../../../src/gsa/knowledge/atlas/inquiry.mjs) · [Témoins et vérification](../../../scripts/knowledge/atlas/conditional.mjs) · [Tests](../../../tests/knowledge/atlas/conditional.test.mjs)

## Ce que la barre apporte

Deux mobiles partent des cases (0,0) et (0,1). Ils avanceraient tous deux d’une case à droite. Une barre couvre les deux destinations. Chacun peut avoir pour cible sa case actuelle ou celle d’arrivée. Un seul objectif reste à satisfaire. Faut-il conserver la barre ou la dégager ?

L’exemple fournit les hypothèses de mouvement, les buts candidats et la liste des lectures possibles. Aucune solution par scénario n’est inscrite au registre. On demande l’effet `team.retention`. Dans chaque monde supposé, la recherche remonte à quatre calculs.

| Question | Relation retrouvée | Calculs distincts |
|---|---|---:|
| Où irait chacun sans la barre ? | `world.control.followers` | 1 |
| Où s’arrête-t-il en sa présence ? | `world.control.shield` | 1 |
| Laquelle des deux positions satisfait sa cible ? | `reasoning.projection.counterfactual` | 4 |
| Le gain ou la perte concerne-t-il encore le but ouvert ? | `mobilization.continuity.hold` | 8 |

Les 64 applications potentielles se ramènent à 14 évaluations. La réponse peut être partagée à arguments identiques, chaque scénario garde ses propres appuis. Retirer la mutualisation épuise 32 branches au huitième scénario. Retirer la condition de blocage laisse une prémisse ouverte. Les deux témoins de calcul utilisent la même décomposition physique et le même partage.

## La logique de la première question

Sur les huit scénarios de base, connaître l’identité du mobile encore concerné n’améliore pas la proportion de décisions justes attendue après une seule mesure. Elle reste à 1/2. Lire le but de gauche ou de droite la porte à 3/4. Le classement par utilité immédiate commence donc par un but. Il ne peut alors conclure avec certitude que dans quatre cas sur huit, même en choisissant la deuxième mesure selon la première réponse.

Prenons un monde dans lequel gauche doit rester, droite avancer et seul le but de gauche compte. Si le mobile concerné devient celui de droite, il faut dégager la barre. Si le mobile concerné reste celui de gauche mais que son but devient d’avancer, il faut également dégager la barre. Sur ces deux paires de mondes, **une seule lecture différente** permet chaque fois de faire la distinction. Les deux lectures indispensables de ce premier monde sont donc « qui compte ? » et « que veut la gauche ? ». Dans le monde symétrique les deux lectures indispensables sont « qui compte ? » et « que veut la droite ? ».

Avant toute observation, le même premier choix doit convenir aux deux mondes. Puisque deux lectures seulement sont disponibles, l’intersection des exigences impose de lire d’abord qui compte. Le résultat permet de choisir le seul but utile. La règle est valable chaque fois que les lectures sont déterministes, leur répertoire reste accessible et leur coût unitaire est identique.

1. `mobilization.relevance.partition` calcule pour chaque sonde les paires qu’elle sépare et dont les conclusions s’opposent.
2. `mobilization.attention.bottleneck` repère les oppositions qui n’ont qu’un moyen de distinction. Ce moyen doit figurer sur les deux chemins correspondants.
3. Lorsqu’un scénario exige autant de lectures que de places restantes, `reasoning.deduction.intersection` retrouve les lectures communes à tous ces scénarios. L’exploration garde les autres possibilités tant qu’aucune contrainte ne les élimine.
4. Chaque réponse ouvre une sous-question avec un budget réduit. On s’arrête dès que toutes les hypothèses restantes impliquent la même conclusion. Une mesure inattendue invalide cette branche. Une comparaison sans moyen disponible reçoit un témoin explicite. Une recherche interrompue garde le statut de budget épuisé.

Le choix du problème, son horizon et cette méthode de recherche ont été fournis par l’expérimentateur. Les liaisons physiques, les paires nécessaires, les questions retenues, leur ordre conditionnel et les conclusions sont calculés sur l’instance. `follow` ne consomme que les résultats déjà lus. Un contrôle extérieur par `reasoning.projection.actionTree` vérifie qu’aucune bifurcation ne précède son indice, y compris l’arrêt de l’enquête.

## Une meilleure information instantanée peut détourner de la solution

Dans le second contrôle, l’éclairage peut être absent. Trois lectures supplémentaires donnent sous éclairage le nombre de buts de maintien, ou la sélection avec le but d’un côté. Ces lectures ont une valeur immédiate positive de 1/8 chacune sur la distribution uniforme. Elles ne donnent aucune information dans le noir. Aucune paire choisie à l’avance ne permet de conclure avec certitude dans plus de huit des seize cas. Le choix glouton adaptatif conclut aussi dans huit cas.

| Recherche adaptative | 8 hypothèses, 3 sondes | 16 hypothèses, 6 sondes | Branches totales sur 16 |
|---|---:|---:|---:|
| Directe récursive, ordre fourni | 6/6 | 288/720 | 18 à 32 |
| Directe récursive, valeur immédiate d’abord | 6/6 | 0/720 | 32 |
| Requêtes inversées et lectures indispensables | 6/6 | 720/720 | 27 |
| Calcul direct de la même contrainte | 6/6 | 720/720 | 27 |

Le dénominateur est le nombre d’ordres des sondes. Un succès exige un arbre correct pour **toutes** les hypothèses. Tous les autres résultats de la recherche directe sont des dépassements du budget. L’ordre des scénarios et les codes des réponses sont contrôlés séparément.

La méthode inversée consomme 14 branches physiques, six partitions, une recherche de moyens uniques, trois intersections et trois essais de question. Chaque essai direct vaut une branche. Les variantes directes mémorisent les sous-problèmes. Le classement initial est gratuit en branches pour le témoin classé. Sur le petit problème, la recherche directe peut réussir dès 18 branches et la méthode inversée en dépense 24.

### Limite de la comparaison

Un essai n’a pas le même coût machine qu’une partition. Pour chaque ordre des six sondes, l’inversion examine 720 couples de lignes et lit 32 lignes pour les trois questions de l’arbre. Le témoin direct dans l’ordre fourni lit en moyenne 142,27 lignes pour ses essais. Le témoin classé en lit 168 et examine 216 lignes supplémentaires pour son classement. L’avantage porte sur la capacité à conclure sous le plafond de branches, **aucune accélération en millisecondes n’est démontrée**.

Sur 240 mesures après 36 échauffements et rotation des colonnes, le calcul avec l’atlas prend 1,25 ms en médiane et 1,97 ms au 95e percentile. La même contrainte calculée directement prend 0,16 et 0,24 ms. Le chronométrage comprend les 16 simulations et la construction de l’arbre. La machine, la compilation et le coût de validation des données sont détaillés dans le [relevé](cost-index.json). Les temps varient avec la charge. Ce cas donne une raison de conserver la **déduction** dans le patrimoine et d’envisager un calcul spécialisé si elle est sollicitée souvent.

## Contrôles de validité

Sur les 256 fonctions binaires possibles des trois indices, le nombre minimal de lectures est zéro pour deux fonctions, un pour six, deux pour 54 et trois pour 194. Aux quatre horizons, les verdicts concordent avec la programmation dynamique indépendante de `mobilization.inquiry.decisionTree` et la recherche directe. L’ablation de chacune des trois lectures de base donne une paire impossible à distinguer. Une seule lecture disponible pour la barre ne suffit jamais à garantir la réponse dans les huit mondes. Aucun de ces contrôles ne dépense de geste.

La simulation n’établit pas que ces sondes existent dans un jeu, que le pilote saurait former les bonnes hypothèses ni que le choix changerait une victoire. Il appartient à HID de tester une éventuelle traduction dans une situation autorisée. La procédure reste désactivée dans le pilote.
