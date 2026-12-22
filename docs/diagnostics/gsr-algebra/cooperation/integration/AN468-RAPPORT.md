# AN457–468 · Peut-on prévoir avant le premier geste ?

**Verdict.** GSA produit désormais des hypothèses à partir d’une seule image et des actions autorisées. Au premier geste, son sélecteur prudent échoue à prévoir le déplacement exact. Il existe un signal plus faible sur le choix d’une commande susceptible de faire bouger quelque chose. Après observation, une mémoire de cible relative réussit un test discriminant dans un univers. Le joueur reste inchangé. Les victoires et la progression vers un but ouvert ne sont pas mesurées.

## AN457–459 · Arbitrer avec un historique

[Protocole initial](AN457.json) et [réplication](AN458.json) fixés dans `10f5d4e`, arbitre et premières lois dans `596a825`. Les 137 jeux sont répartis en 102 jeux de développement (48 familles, ajustement hors famille cible) et 35 réservés (32 familles hors apprentissage). Ce sont de nouveaux épisodes sur un catalogue connu. Les deux séries utilisent les mêmes familles. Aucun identifiant de jeu ou de niveau ne sert de condition.

Sur les anciennes données de développement, [l’arbitre](../../../../../src/gsa/transfer-arbiter.mjs) apprend sur 325 alternatives pour 253 événements. Les alternatives d’un même préfixe se partagent un poids de un. Il compare les propositions S (équilibrée par famille) et U (brute) au rappel étendu E. Il garde E quand aucune branche ne justifie un gain. L est le rappel local antérieur, B le témoin de base. Les préfixes historiques et ceux de la première série sont exclus des mesures ultérieures.

## AN460–462 · Représenter une cible invisible

[ReferenceState](../../../../../src/gsa/reference-state.mjs) conserve la réponse initiale, deux mémoires concurrentes et le décalage cumulé du sujet par rapport à un repère. Si un rôle se perd, le suivi devient indéterminé. Correction d’AN453 et du nouveau banc pendant la mise au point : le sélecteur recevait une règle entière au lieu de son filtre. La mémoire restait figée à tort. Les 20 cycles complets d’AN453 conservent leurs scores finaux après correction. Les tests vérifient maintenant aussi les états intermédiaires.

Dans SS11, on intercale des gestes avant de répéter un clic. Les deux anciennes mémoires pouvaient coïncider à la fin d’un cycle. Un déplacement relatif non nul les met à l’épreuve. La loi de cible fixe, d’abord proposée explicitement, est ensuite retrouvée par énumération de 36 expressions vectorielles sur quatre réponses de référence et 20 insertions simples. Une seule expression exacte dans cette grammaire donne

**réponse actuelle = réponse initiale − (déplacement du sujet − déplacement du repère)**.

Par exemple, une réponse attendue de (−12, −3) et un décalage relatif de (−1, −4) donnent (−11, 1). La destination peut rester mémorisée même quand le vecteur à exécuter change.

| Essai natif | Cible fixe | Chacune des deux anciennes lois |
|---|---:|---:|
| [1–2 gestes](AN462.json), apprentissage inclus, 18 images finales distinctes | 120/120 | 12/120 |
| Dont changement relatif | 108/108 | 0/108 |
| [3–6 gestes](AN462-extended.json), 18 autres historiques, 31 images finales distinctes | 69/69 | 5/69 |
| Dont changement relatif | 64/64 | 0/64 |

Sur les 72 essais longs, trois suivis sont perdus. La réponse de départ y vient de la prévision historique. Cette expérience distingue des lois conditionnées par deux rôles suivis dans un jeu. Elle ne démontre ni une reconnaissance générale de ces rôles ni l’unicité de l’état caché.

## AN463–465 · Transférer avant d’observer un effet local

[Lois d’ouverture](../../../../../src/gsa/opening-laws.mjs) apprises sur 7 299 situations historiques de développement, 99 614 composantes mesurables dont 1 766 mobiles. Taille, voisinage, alignement, pas et relation au point visé permettent de comparer des rôles sans exiger les mêmes couleurs. Toutes les prédictions d’un jeu sont scellées avant sa première réponse. Chaque commande testée repart de la même image vérifiée. Les clics sont échantillonnés, jusqu’à trois centres de rôles et un point uniforme. Les comparaisons portent sur les rôles observables avant et après le geste. Aucun préfixe commun avec l’apprentissage dans ces départs.

* **[Niveau 1](AN465.json)**, 137 jeux, 879 interventions. Sur 11 404 vecteurs lisibles, 349 bougent et 864 autres suivis sont indisponibles. Exiger deux familles favorables donne zéro proposition mobile. Avec un donneur et des relations concordantes, **0 des 26 déplacements proposés est exact**. Le sélecteur obtient 11 034 réponses justes contre 11 055 pour l’immobilité. Sur les seuls jeux réservés, 0/7 et 2 535 contre 2 542. Le choix brut de l’arbre retrouve 17 mouvements contre 13 pour la géométrie, au prix de 1 376 réponses exactes contre 1 793. Les trois critères d’ouverture échouent.
* **[Première utilisation ultérieure](AN465-history.json)**, hors geste initial, 43 707 vecteurs dont 801 mobiles. Le même sélecteur échoue sur 34 propositions mobiles.
* **[Niveau 2](AN465-second.json)**, variante exploratoire figée dans `c9b1ab8` après le niveau 1. Désigner un seul objet donne 9 déplacements exacts sur 719 propositions non nulles, contre 2 en inversant la direction. Perte nette de 671 face à l’immobilité sur 861 commandes. Sur la réserve, 3/151 contre 1 et perte de 141.

### Quel geste provoquera un mouvement observable ?

[Modèle de réaction](../../../../../src/gsa/opening-reaction.mjs) figé dans `1c02727` avant les [départs de niveau 3](AN465-third.json). Un arbre apprend si au moins un rôle suivi bouge. Les taux des familles sources sont lissés et moyennés par feuille. On teste toutes les commandes retenues, puis on évalue le choix de score maximal avec partage uniforme des égalités. Chaque jeu pèse autant. Le témoin simple privilégie les directions et les clics ciblés. [Détail par jeu et incertitude](AN468-reaction.json).

| Panel | Uniforme | Simple | GSA | Classement inversé |
|---|---:|---:|---:|---:|
| 134 jeux, 864 actions | 28,18 % | 30,33 % | 31,36 % | 18,69 % |
| 32 réservés, 188 actions | 27,40 % | 29,52 % | 30,00 % | 19,95 % |

Au total, 242 actions produisent le signal. Seuls 73 jeux séparent les commandes. Sur la réserve, le score de Brier passe de 0,204 pour la fréquence source à 0,150. Le gain de choix contre le témoin simple vaut +0,48 point, avec un intervalle descriptif de −6,47 à +8,19 points (2 000 rééchantillonnages par famille). L’avantage reste incertain. Le mouvement mesuré peut être automatique ou sans intérêt pour le but. PRSM, RLAI et RSRV refusent l’accès direct aux niveaux 2 et 3. Ils figurent bien dans les deux séries principales et le test de niveau 1.

## AN466–468 · Qualification sur 137 jeux

[Mesures et régressions par jeu](AN468.json) sur 5 362 puis 5 359 actions natives sans décision SIC. Une action peut produire plusieurs observations. Les nombres ci-dessous comptent des vecteurs exacts après historique local sur la réserve. Entre parenthèses figure le sous-total des vecteurs réellement mobiles.

| Série | Lisibles (mobiles) | B | L | E | S | U | Arbitre A |
|---|---:|---:|---:|---:|---:|---:|---:|
| AN457 | 11 044 (611) | 10 679 (351) | 10 696 (363) | 10 706 (372) | 10 739 (399) | 10 737 (402) | **10 740 (401)** |
| AN458 | 10 663 (715) | 10 283 (443) | 10 306 (458) | 10 315 (467) | 10 371 (517) | 10 372 (521) | **10 377 (523)** |

* Sur les 35 réservés, A gagne 115 réponses dont 103 mobiles face à L. Les écarts par série sont +44 [18, 72] et +71 [29, 116] par rééchantillonnage de familles. Face à S et U, le bénéfice cumulé tombe à +7 et +8. La première série échoue au critère par famille avec FUIT (−1), la seconde n’a aucune famille réservée perdante face à L. Retour sur les pertes antérieures face à L, dans l’ordre des séries : HDL3 +6/+2, GIGO +17/+14, LKEY 0/−1, SWCH +1/+7.
* Sur les **137 jeux** ensemble, A obtient 82 502/84 209, soit +323 face à L, +21 face à S et −6 face à U. Pertes par jeu contre L en première série : DC22 −2, SP80 −1, TR87 −2, FUIT −1, SS21 −1 et SS23 −1. En seconde série, SP80 −1, KLOT −3, LKEY −1 et ZIPP −1.
* L’arbitrage seul ne justifie donc pas tout le gain face au rappel local. L’ouverture, la non-régression et l’utilité dans un objectif natif restent à établir. Aucune activation dans le joueur, aucune attribution de victoire.

## Reprise

Dans ce dossier sous Node 24, sans option d’écriture, les commandes comparent les résultats aux reçus versionnés. Les 352 tests passent.

```text
node an457.mjs
node an459.mjs
node an453.mjs
node an462.mjs
node an462.mjs --extended
node an463.mjs
node an464.mjs
node an465b.mjs
node an465c.mjs
node an349-capture.mjs --an457
node an352.mjs --an457
node an399.mjs --an457
node an349-capture.mjs --an458
node an352.mjs --an458
node an399.mjs --an458
node an447.mjs --an457
node an465.mjs
node an465.mjs --history
node an465.mjs --second
node an465.mjs --third
node an468.mjs
node an468-reaction.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN468-RAPPORT.md et AN457.json. AN469–471, isoler la réaction causée par la commande en comparant des branches de même départ, avec un témoin d’évolution spontanée quand il existe. AN472–474, prédire séparément acteur, direction et échelle avant retour local. AN475–477, découvrir les couples sujet–repère et transférer la mémoire de cible dans d’autres familles avec témoins qui invalident les faux repères. AN478–480, figer de nouveaux essais sur 137 jeux, comparer à U et au témoin simple puis mesurer l’utilité pour un but ouvert à budget égal. Conserver les échecs, distinguer les suivis perdus. Aucune règle par jeu, décision SIC, fusion sur main ou publication du site.
