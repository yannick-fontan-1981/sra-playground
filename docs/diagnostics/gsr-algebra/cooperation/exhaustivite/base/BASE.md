# B0–B1 · Une base génératrice pour les requêtes relationnelles

## Ce que « engendrer » veut dire ici

Pour un vocabulaire fixé de relations, on doit construire une expression **uniforme** qui donne la réponse sur toute structure admise, y compris celles dont la taille n’était pas connue à la construction. Fournir la table de la réponse attendue comme entrée serait circulaire. Dérouler chaque instance jusqu’à sa taille maximale ne donne pas une expression uniforme.

Une capacité du [catalogue](../passe-3/CATALOGUE.md) peut demander à la fois une représentation, un calcul, une hypothèse scientifique et une preuve. La carte propose une décomposition par question. Une preuve de génération demande davantage qu’une décomposition.

### Convention explicite

- Domaine D non vide, égalité réelle des éléments, relations d’arité fixée. On travaille en logique classique bivalente du premier ordre, sans fonctions primitives. Une fonction peut être représentée par son graphe moyennant les conditions d’existence et d’unicité.
- Les **entrées** sont des atomes R(x₁,…,xₙ) sur des variables. Donner un nom aux variables, les partager, les répéter, permuter les positions, former des expressions finies et choisir un nom frais sont des conventions de syntaxe. Elles ne sont pas obtenues par un calcul booléen. Les paramètres libres sont fournis par l’appelant.
- L’interprète d’essai énumère un domaine fini explicite. La preuve de traduction syntaxique vaut aussi sur les domaines infinis non vides. Elle ne fournit pas de procédure de décision sur ces domaines. Une requête renvoie une valeur pour une affectation donnée. Énumérer les réponses ou choisir un témoin demande une étape distincte.
- Un monde d’entrée est complètement interprété. Une absence dans un journal partiel ne constitue pas une négation. On peut représenter séparément les preuves positives et négatives, ou quantifier sur des mondes explicitement fournis.

## Trois opérations lisibles, deux dans la base compacte

| Symbole | Opération | Sens |
|---|---|---|
| EQ(x,y) | Diagonale | Les deux variables désignent le même élément. |
| NON-ET(P,Q) | Barre de Sheffer | Faux exactement quand P et Q sont vrais tous les deux. |
| ∃x P | Projection | Il existe une valeur de x pour laquelle P est vraie. |

On peut regrouper les deux dernières opérations en un **lieur binaire** B qui exclut un témoin commun.

**Bₓ(P,Q) ≔ ¬∃x (P ∧ Q).**

Autrement dit, aucune valeur du même x ne convient aux deux conditions. L’entrée n’est pas une paire de booléens déjà réduits. Il faut conserver les dépendances en x jusqu’au calcul. En base de données, cette opération teste l’absence d’une jointure sur le témoin.

| Construction | Expression dans la base | Justification |
|---|---|---|
| NON-ET(P,Q) | Bᵤ(P,Q), u frais | u ne figure dans aucune condition et D est non vide. |
| NON(P) | Bᵤ(P,P), u frais | Le témoin est fictif. |
| ET(P,Q) | NON(NON-ET(P,Q)) | Deux négations. |
| OU(P,Q) | NON-ET(NON(P),NON(Q)) | De Morgan. |
| P implique Q | NON-ET(P,NON(Q)) | Seul le cas P vrai, Q faux est exclu. |
| ∃x P | NON(Bₓ(P,P)) | Double négation de l’existence. |
| ∀x P | Bₓ(NON(P),NON(P)) | Aucun contre-exemple. |
| P privé de Q | ET(P,NON(Q)) | Complément relatif au domaine et aux variables fixés. |
| R suivi de S | ∃y (R(x,y) ∧ S(y,z)) | Éliminer la variable intérieure, partagée par les deux relations. |
| Un seul témoin | ∃x (P(x) ∧ ∀y (P(y) ⇒ EQ(x,y))) | y frais et substitution sans capture. |

**Théorème restreint.** Les atomes de la signature, EQ et B engendrent toutes les formules relationnelles classiques du premier ordre avec égalité. Par induction sur la syntaxe, conserver les atomes, traduire les sous-formules, puis remplacer chaque connecteur et quantificateur par la ligne correspondante. À chaque étape, les variables libres conservent leur sens. Pour le sens inverse, remplacer B par sa définition. Les deux langages ont donc le même pouvoir expressif sous ces conventions.

**Test critique.** Si D était vide, le lieur fictif renverrait vrai même pour deux propositions vraies. La compression dépend de la convention non vide. Si le lieur capture une variable libre de P, la première ligne calcule autre chose. Le [témoin exécutable](noyau.mjs) crée les noms frais automatiquement.

## Jusqu’où cette base est-elle minimale ?

Dans la liste lisible, enlever la négation laisse des constructions monotones dans les relations d’entrée. Impossible alors d’exprimer leur complément. Sans quantification, deux mondes qui coïncident sur toute valeur affectée aux variables libres mais diffèrent sur un objet non désigné donnent le même verdict. Ils peuvent différer sur ∃x P(x).

Dans les deux présentations, si on retire EQ, choisir une signature contenant un seul prédicat unaire vide sur deux objets. Toute formule restante est indépendante des valeurs affectées aux variables libres, par induction. Elle ne sépare pas (a,a) de (a,b). Sans B dans la présentation compacte, il ne reste que des atomes et aucune opération de combinaison.

C’est une **irréductibilité par retrait dans ces signatures**. Si la diagonale est fournie comme relation d’entrée, B seul suffit comme constructeur logique. Si une seule instruction est autorisée à contenir un interpréteur arbitraire, son nombre de symboles ne mesure plus sa simplicité. Compter aussi l’accès aux faits, la liaison et le coût exclut toute revendication de minimalité universelle. La présentation à trois opérations est souvent plus lisible et plus économique à exécuter.

## Trois frontières démontrables

1. **Récursion.** Un chemin de longueur fixée se construit par composition. L’accessibilité dans des graphes finis arbitraires n’est pas exprimable par une formule uniforme du premier ordre sur la seule relation d’arêtes. Voir [Gurevich, p. 37](https://web.eecs.umich.edu/~gurevich/Opera/60.pdf#page=37). On ajoute un plus petit point fixe sur une relation et un transformateur monotone. Depuis ∅, chaque étape stricte ajoute au moins un tuple. Sur n éléments et à arité k fixée, il y a au plus nᵏ étapes strictes. [Présentation de la logique de point fixe, théorème 4.4](https://math.uchicago.edu/~may/REU2021/REUPapers/deFontnouvelle.pdf#page=11).
2. **Poids.** Deux relations identiques en support peuvent porter des masses différentes. Sans entrée de poids, toute expression sur les seules relations donne les mêmes réponses. La somme, le coût minimal et l’existence sont trois interprétations possibles d’un même parcours. Même avec des poids il faut une règle de combinaison et des conditions d’indépendance. [Provenance Semirings](https://www.cs.ucdavis.edu/~green/papers/pods07.pdf) et [Weighted Automata Algorithms](https://www.cs.brandeis.edu/~cs136a/CS136a_docs/Mohri_WeightedAutomataAlgorithms_Handbook.pdf).
3. **Identifiabilité.** Sur un bit caché U équitable, X=U puis Y=X et X=U puis Y=U ont les mêmes observations. Forcer X à 1 donne respectivement une probabilité de Y=1 égale à 1 ou 1/2. Aucune composition des seules observations ne peut identifier le bon effet. Une hypothèse causale, une intervention ou un verdict d’indétermination est indispensable. Voir [E5-05](../E5.md).

Ces arguments ont des portées différentes. Le premier limite un langage, le deuxième montre une information et un type de calcul manquants, le troisième limite le savoir accessible même à un algorithme plus puissant.

## Ancrage mathématique

La construction reprend les [quantificateurs classiques](https://plato.stanford.edu/archives/fall2024/entries/quantification/), la [complétude fonctionnelle de la barre de Sheffer](https://plato.stanford.edu/archives/spr2025/entries/logic-combinatory/) et les opérations du [calcul relationnel](https://pages.cs.wisc.edu/~dbbook/openAccess/thirdEdition/slides/slides3ed-english/Ch4_Domain_Calculus.pdf). Elle ne suppose pas l’indépendance au domaine des requêtes avec négation libre. La réduction est ici un outil d’analyse du catalogue. Elle ne constitue pas une revendication de découverte de ces résultats de logique.
