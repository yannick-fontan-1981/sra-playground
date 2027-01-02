# U937a · Une prévision démentie invalide-t-elle tous les gestes suivants ?

[Diagnostic des cinq ruptures](U932-suivi.md) · [Trajectoires K de référence](evidence/U924b-general.json.gz) · [Conservation PC](U931-proprioception.md) · [Distillation HK](U850-distillation.md)

**A+B, quatre cas de développement déjà examinés.** Aucun examen supplémentaire du jury ou des confirmations. Aucune mémoire venue de C, de H ou d’une autre partie dans K. Prévoir les contrôles avant la première exécution du nouveau lecteur. Le H de développement, K de référence, F, U447z et le pilote par défaut restent inchangés.

## Première rupture observable

* SS06, niveau 2. Les positions des acteurs concordent aux gestes 7, 9, 10 et 11. Une charge et une surface sont d’abord reconnues ensemble en 216 puis en 236, 256 et 236. Les prévisions de l’ensemble de l’état sont démenties. Le douzième choix consume 124 328 transitions et s’arrête. Prévoir que le défaut de représentation peut survivre à une réparation de la suite.
* SS08, niveau 4. Au geste 54 les prévisions et les positions concordent. Une nouvelle recherche est pourtant facturée ensuite. Aux gestes 57 et 59 la surface attendue apparaît à une autre date que l’arrivée du porteur. Au choix 60 il reste 109 310 transitions et zéro recherche de trajet. Hypothèse favorable, les neuf opérations de fin peuvent être revérifiées en l’état, sans ouvrir une recherche supplémentaire.
* SS09, niveau 6. Au geste 6 la position 244 d’une surface est l’un des deux scénarios prévus. Les six lois se réduisent à une. Le scénario retenu projetait 264. Sa réfutation efface la suite de 91 opérations. La recherche suivante consomme les 265 568 transitions qui restaient. Prévoir qu’une projection linéaire pourra soit conserver le but, soit montrer où l’ancienne suite cesse d’être praticable.
* SS10, niveau 7. Deux déplacements, deux réfutations d’un décalage supposé et aucune surface ancrée au choix 3. Aucun trajet à remplacer. Prévoir l’absence d’effet à cette occasion. Contrôler les niveaux précédents séparément.

## Intervention enseignée

K a construit lui-même les buts, les lois locales, la commande et la trajectoire. La règle nouvelle conserve pendant un tour la seule suite d’opérations d’un accès conjoint construit localement. Il faut avoir émis son premier geste, observé un changement effectif et retrouvé l’ensemble des positions et le contrôle parmi les scénarios. La lecture doit pouvoir être réancrée dans l’état courant. Les états futurs et le droit d’agir antérieurs sont abandonnés. [Recalcul](../../src/gsa/knowledge/experiments/reproject-motion.mjs) de la suite sous les hypothèses de chaque rôle encore vivantes. Un effet bloqué ou plusieurs effets mobiles distincts arrêtent l’essai. Le cas conditionnel tolère une loi sans déplacement parmi les rivales. Le cas prudent exige l’accord de toutes. Aucune recherche latérale de variante. Toutes les projections sont payées puis soumises au contrôle ordinaire des buts actuels. Une opération inadaptée ou un objectif perdu rend la main au calcul ordinaire avec le solde réel.

[Chambre dédiée](../../scripts/unified/readiness/reproject-acquisition.mjs), 392 modules, empreinte `e5b56f90f842c3512c71fe6a3b47762743404aafa888cc718e4052c36c1743dd`. Le contrôle de construction reconnaît les appels au sérialiseur standard déjà présent dans le code vérifié. Les identifiants de jeux restent exclus. Lecture, retour, facturation et 71 clauses identiques à U924. Aucun nom, ordre de méthode fourni par l’examinateur ou référence historique n’entre dans le lecteur. Le choix de tester la réutilisation a été programmé. La suite et son nouveau contenu se calculent en ligne.

## Comparaisons

[Neuf conditions](../../scripts/unified/readiness/reproject-trial.mjs) sur les mêmes quatre départs depuis la première image. Politique ancienne, prudente et prudente sans autorité, conditionnelle et conditionnelle sans autorité, acceptation limitée au conflit entre hypothèses ou à la surprise complète, calcul direct et nouvelle instance. Préserver les refus et tous les coûts. Comparer jusqu’à la première dépense différente, la première prévision ou suite différente et le premier geste distinct. Distinguer économie de recherche, conservation de la réussite et nouvelle réussite réellement rejouée. Aucune estimation de transfert hors développement.

~~~sh
node --test tests/unified/reproject-motion.test.mjs
node scripts/unified/readiness/reproject-trial.mjs
~~~

Exécution dans la copie propre du gel. Deux examinateurs en processus séparés. Les tests portent sur l’ancrage, le paiement, la propriété de la commande et la divergence de lectures. Les trois ruptures de mobilité et le témoin sans opérateur restent les seuls diagnostics de ce lot.
