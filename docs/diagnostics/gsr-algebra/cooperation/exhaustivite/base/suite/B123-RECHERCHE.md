# B123 · Réduire une recherche booléenne à E07 + S

[B119 · Audit GI01](B119.md) · [B120–B122 · Constructions sans énumération exhaustive](B120-B122.md) · [B123 · Limites](B123.md) · [B124 · Consolidation](B124.md)

## Résultat et statut

Le [programme](gi01-recherche.mjs) génère ses valuations, évalue le circuit fourni, extrait le premier modèle et certifie l'épuisement par des règles positives fixes. **E07 + S suffisent pour ce contrat formel**, en mode décision avec témoin ou en mode famille explicite. Aucun énumérateur de candidats ni vérificateur de satisfiabilité n'est appelé dans l'hôte.

Il s'agit d'une **réduction uniforme conditionnelle démontrée** : ses entrées sont des circuits booléens finis correctement formés et les sorties ont les conventions précisées ci-dessous. Cela ne démontre ni l'intégralité de Q06, E2-01 ou Z11, ni la nécessité de S pour une simple décision SAT. La recherche peut être exponentielle. Le résultat retire un service de calcul supplémentaire, pas ce coût.

## Contrat formel

L'entrée est une liste ordonnée de n variables distinctes, éventuellement vide, et un circuit acyclique fini de g portes. Les portes admises sont variable, constante 0 ou 1, ET et OU binaires, NON unaire. Chaque porte possède une adresse déjà fournie. Une porte de sortie est désignée. La liste des variables donne un ordre de numération, avec le premier élément comme bit de poids faible. L'ordre sert à sélectionner un témoin déterministe ; il n'est pas une propriété sémantique découverte.

Deux sorties sont définies.

1. **Premier modèle.** Retourner la valuation satisfaisante de plus petit numéro dans cet ordre, ou un certificat qu'aucune valuation ne satisfait le circuit.
2. **Famille explicite.** Retourner chaque valuation satisfaisante avec un identifiant distinct et annoncer la complétude seulement après avoir atteint et évalué la dernière valuation.

Le théorème sans budget termine pour toute entrée admissible, puisque l'espace des valuations est fini. L'exécutable reçoit `maxCandidates`, nombre maximal d'adresses de valuations à matérialiser. Une interruption donne `unknown` lorsque aucun modèle n'a encore été établi ; elle peut aussi donner `satisfiable` avec famille incomplète lorsqu'un modèle a déjà été établi. Ces deux affirmations portent sur des sorties différentes et ne se contredisent pas.

## Construction algébrique

Le vocabulaire et les arités des règles de `searchRules` sont fixes, indépendamment de n, g ou du nombre de solutions. Les variables liées, la jointure, l'union des conséquences et la clôture simultanée sont E07. La seule création d'adresse est `+q`, c'est-à-dire S(q).

### Initialisation et évaluation

À l'adresse initiale 0, chaque variable reçoit explicitement le bit 0. `Seen(q)` autorise l'évaluation des constantes à q. Les valeurs des variables viennent de `Bit(q,i,b)`. Une porte ET ou OU joint les valeurs de ses deux entrées et la table constante de l'opération. Une porte NON utilise la table explicite `{(0,1),(1,0)}`.

**NON booléen n'est pas C.** Le programme transforme un bit connu en son opposé. Il ne transforme pas le silence d'une relation en fait négatif. Aucune règle ne contient de prémisse d'absence.

L'induction sur l'ordre topologique du circuit montre que, pour toute valuation construite, chaque porte dérive exactement sa valeur et la porte de sortie dérive exactement l'un des certificats `Accept(q)` ou `Reject(q)`. Le programme ne traite pas une porte non évaluée comme fausse.

### Génération du successeur

La numération est calculée dans les relations. `Carry(q,i)` signifie que la retenue atteint le bit i ; `Keep(q,i)` signifie que la retenue s'est arrêtée avant i. Le premier bit reçoit une retenue. Une retenue sur 1 écrit 0 et se propage ; une retenue sur 0 écrit 1 et s'arrête ; les positions suivantes sont recopiées. Les bits écrits portent l'adresse S(q).

La génération exige un certificat positif `NotFinal(q)`, obtenu à partir d'un bit nul observé dans la valuation complète. La dernière valuation est reconnue par une conjonction parcourant tous les bits égaux à 1. Pour n = 0, la liste explicitement vide donne une unique valuation vide, initiale et finale.

Une induction sur q établit les invariants suivants : les adresses sont consécutives depuis 0 ; `Bit(q,i,b)` représente l'écriture binaire de q ; aucune valeur intermédiaire n'est sautée ; deux bits contradictoires à la même position ne peuvent être dérivés. L'asynchronie des dérivations au sein du point fixe ne change pas ces invariants : chaque règle ajoute seulement une conséquence des bits déjà établis, jamais un bit par défaut.

En mode premier modèle, la génération suivante n'est permise qu'après `Reject(q)`. En mode famille, elle est permise après l'un ou l'autre verdict. On n'utilise pas une recherche JavaScript pour choisir la branche.

### Certificats du premier témoin et de l'absence de modèle

`NoSoFar(q)` signifie que chaque valuation de 0 à q a reçu `Reject`. Il est initialisé par le rejet à 0 et propagé seulement entre adresses consécutives rejetées. `FirstAccept(q)` est obtenu par acceptation à 0, ou par acceptation immédiatement après un préfixe `NoSoFar`.

Un modèle trouvé est donc valide par le lemme d'évaluation ; il est le premier par le certificat du préfixe. Aucun tri des solutions ni aucun test de satisfiabilité dans le décodeur ne participe à ce résultat.

`Exhausted(q)` exige la dernière valuation et son évaluation effective. `NoModel(q)` exige simultanément `Exhausted(q)` et `NoSoFar(q)`. L'absence de `Accept` ne suffit jamais à produire `NoModel`.

## Correction, complétude et terminaison

**Correction.** Chaque ligne `ModelBit` provient d'une valuation acceptée. L'induction sur les portes garantit qu'elle satisfait le circuit. Le certificat négatif exige le rejet de toutes les valuations jusqu'à la dernière. Les bits sérialisés du témoin sont les faits produits par le noyau.

**Complétude.** Si une valuation satisfaisante existe, la numération atteint sa première occurrence après avoir rejeté toutes les précédentes. Le mode premier modèle la produit puis s'arrête. Le mode famille poursuit et produit toutes les valuations satisfaisantes. Sans modèle, les deux modes atteignent la valuation finale rejetée et dérivent `NoModel`.

**Terminaison mathématique.** Il existe exactement 2^n valuations. Chaque avancée accroît q de un ; aucune avancée n'est permise depuis la dernière. Pour chaque q, le circuit et les parcours des bits sont finis et n'engendrent pas de nouvelle adresse ailleurs. La clôture globale est donc finie. Le théorème suppose les entiers naturels de la sémantique de S, sans borne machine.

**Exécutable fini.** `strates.mjs` représente les adresses par des entiers JavaScript sûrs et impose un plafond explicite. Il ne constitue pas une réalisation matérielle d'une mémoire infinie. Les expériences vérifient seulement les tailles annoncées. Un plafond de zéro retourne `unknown` sans évaluer de candidat, même si un circuit constant aurait pu être décidé avec un examen.

## Coûts et frontière de l'hôte

Pour t valuations examinées, avec t ≤ 2^n, le volume de faits sémantiques est O(t(n+g)) : bits, portes évaluées, retenues, certificats et sorties. Les tables de vérité ont une taille constante. Le nombre d'examens du mode premier modèle vaut q* + 1 pour le premier numéro satisfaisant q*, ou 2^n s'il n'existe pas. Le mode famille examine les 2^n valuations. Un budget B limite t à B, pas le temps mural ni le nombre de jointures E07.

L'évaluateur générique effectue des jointures et conserve les faits antérieurs. On ne lui attribue pas sans mesure le coût linéaire d'un interprète spécialisé : son temps est polynomial dans la taille des relations matérialisées pour ce programme fixe, donc potentiellement exponentiel dans n. Le filtrage et regroupement des relations lors de la sérialisation a également un coût comptable ; il ne décide pas quels modèles sont valides.

L'hôte réalise la validation du format, de l'unicité des identifiants, des références et de l'acyclicité, puis traduit les positions de listes en relations `First`, `Next`, `Last`. Ces opérations font partie de l'adaptateur de syntaxe explicitement déclaré. La réduction porte sur les circuits admissibles ; elle ne prétend pas avoir réduit l'ensemble de ce validateur à E07. Le validateur ne calcule ni la valeur d'une porte, ni une valuation satisfaisante. Le choix du budget et du mode reste une entrée du demandeur.

Une formule CNF peut être représentée comme ce circuit, mais la compilation d'un langage de théories plus riche, la construction d'un modèle physique et les modalités ne sont pas couvertes par ce seul théorème. Les circuits construits à partir de tables de vérité dans le test sont des **entrées du juge**, pas une prétendue réduction gratuite de la recherche à une réponse préévaluée.

## Contrôle indépendant réellement exécuté

`node controle-gi01-recherche.mjs` évalue les circuits par un interprète récursif distinct et compare les sorties avec toutes les valuations des petits domaines. L'énumération JavaScript est confinée à ce juge indépendant.

| Contrôle | Résultat |
|---|---:|
| Fonctions booléennes de 0, 1, 2 et 3 variables | 278 |
| Requêtes : deux modes et tous les budgets de 0 à 2^n + 1 | 5 356 |
| Sorties indéterminées vérifiées | 1 096 |
| Familles partielles contenant déjà un modèle | 1 574 |
| Certificats négatifs vérifiés, avec répétitions entre modes et budgets | 16 |
| Renommage des identifiants et inversion de l'ordre de présentation des portes | 1 scénario |
| Famille explicite à 8 variables, puis coupure avant le dernier candidat | 256 modèles, puis 255 modèles et incomplétude |
| Entrées ou paramètres invalides rejetés | 9 |

Les 5 356 requêtes ne sont pas 5 356 capacités. Elles comparent différents budgets et modes sur 278 fonctions. Elles appuient la preuve générale et peuvent en révéler une erreur d'implémentation ; elles ne remplacent pas les inductions précédentes.

## Incidence sur GI01

| Repère | Sous-contrat obtenu | Obligation non couverte |
|---|---|---|
| Q06 | Trouver une valuation booléenne satisfaisante ou certifier l'absence sur un circuit fini | Apprendre et réutiliser des conflits ; mesurer leur bénéfice ; justifier le compilateur depuis la syntaxe attendue |
| Z11 | Produire la famille explicite complète des modèles booléens d'un circuit fini | Mondes structurés, contraintes d'interprétation et compilation du langage de théories |
| E2-01 | Construire un témoin dans le fragment propositionnel encodé par circuit | Interprétations avec domaines, rôles, quantificateurs et leurs bornes |

Ce complément permet une comparaison honnête : certaines constructions évitent l'énumération grâce à leur structure ; cette autre construction la réalise dans la base candidate. **Aucun nouveau générateur `liste` n'est ajouté.** L'absence d'une méthode plus rapide ne constitue pas une preuve que cette énumération, ni S, est nécessaire à une décision ou à un témoin.
