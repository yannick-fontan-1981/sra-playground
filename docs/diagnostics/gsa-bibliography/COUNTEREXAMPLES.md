# Objections
1. Reach(x,z) :- Reach(x,y), Edge(y,z) est déjà Datalog: aucune nouveauté de la clôture seule.
2. Free(x) :- Domain(x), not Blocked(x): ajout d'un blocage retire une réponse; E07+S monotone sur encodage positif stable. Une table de compléments préchargée invalide cette séparation.
3. Natural(s(x)) :- Natural(x) avec Natural(0): saturation infinie; absence après budget n'est pas fausseté.
4. P :- not P : hors stratification GSA, modèle bien fondé partiel; interdit une équivalence avec toute programmation logique négative.
5. Deux chemins vers un sommet donnent un même tuple Reach mais deux justifications: égalité des sorties ne garantit pas provenance.
6. Regrouper E07 et S sous une seule instruction détruit une minimalité par cardinalité sans métrique de complexité. Aucun de ces exemples ne réfute à lui seul une contribution cognitive.

## R02a — séparation opérationnelle
Entrée Nat(0), Seed(a). Règles Nat(s(x)) :- Nat(x); Missing(a) :- Seed(a), not Nat(a). Si a est une constante distincte des dates, le modèle stratifié contient Missing(a), mais la saturation de Nat ne finit jamais. GSA refuse cette négation sur strate générative; cela sépare les contrats opérationnels, pas l'expressivité (un compilateur peut exploiter les sortes). Variante plus forte: ReachHalt(a) dérivé si une machine codée s'arrête, NoHalt(a) :- Seed(a), not ReachHalt(a). Le modèle stratifié peut exprimer le complément de l'arrêt; aucune traduction effective GSA à lecture positive semi-décidable ne le réalise uniformément. Hypothèses: machine en entrée, simulation effective, absence interprétée dans modèle limite, pas oracle. Relecture avancée.

## R02b
Deux mots distincts ab et ba de même longueur deviennent identiques si tous les symboles fonctionnels unaires de l'encodage PCP sont remplacés naïvement par s. Il faut un codage injectif supplémentaire; aucune impossibilité de codage général n'en découle. NoHalt: si un traducteur effectif et un moteur GSA énumèrent exactement les sorties positives du complément de Halt, exécuter en parallèle simulation de la machine et énumération NoHalt décide Halt, contradiction. Le résultat suppose lecture positive effective et aucun oracle, pas une lecture du modèle limite. Ne pas confondre non-terminaison d'un évaluateur particulier et impossibilité expressive.

## R03a — bancs proposés (non exécutés)
Diamant: Edge(a,b)=e1, Edge(b,d)=e2, Edge(a,c)=e3, Edge(c,d)=e4. Reach(a,d) a provenance e1e2+e3e4. Retirer e1: e3e4; retirer e3 ensuite: 0. Variante tardive: remplacer a→c→d par trois arcs; le tuple existe avant la seconde preuve. Vérifier toutes les 16 configurations du diamant, puis ordre des règles et réinsertion. Cycle: Seed(a), P(x):-Seed(x), P(x):-P(x). Un seul P(a), infinité d'arbres; provenance tous arbres diverge en comptage naturel. Négation: Free(a) sur Blocked close vide vs relevé ouvert vide; vrai seulement dans le premier contrat, inconnu dans le second. Révision: ajout Blocked(a) invalide Free(a) et ses dépendants. Aucun test natif exécuté.

## R03b — bancs proposés
Diamant: retirer une prémisse conserve conclusion si autre support; retirer les deux l'invalide. Cycle: Seed(a), P(a) dérivé de Seed(a), Q(a) de P(a), P(a) de Q(a). Après retrait de Seed, plus petit point fixe vide pour P,Q; simple comptage de supports circulaires peut les conserver à tort. Contextes: H1 et H2 incompatibles, chacun soutient une prédiction; ne pas fusionner leurs conclusions sans étiquette. Version: Free(a) dérivé de table Blocked close vide v1; ajout Blocked(a) en v2 invalide Free et dépendants. Oracle: recalcul intégral à chaque version. Mesurer exactitude, supports, temps, mémoire, révisions inutiles. Bancs non exécutés.

## R04a — banc proposé, non exécuté
Entraînement: pousser une caisse verte vers une cible libre; théorie fournie T autorise déplacement si adjacent et destination libre. Transfert A: couleurs et positions permutées, même loi. Transfert B: caisse visuellement identique mais verrouillée jusqu'à activation d'un mécanisme. Deux mondes compatibles avec les observations initiales divergent sur intervention. Une règle ignorant verrouillage réussit A mais échoue B; une preuve relative à T ne certifie pas T dans le monde. Comparer EBG avec théorie fournie, recherche sans apprentissage, apprentissage avec observations, et GSA complet; mêmes observations/actions/budget, jeux tenus hors entraînement, aucune identité de jeu en entrée. Mesurer succès, actions, règle acquise, preuves, révision après contradiction. Ne pas prétendre qu'un échec isolé démontre impossibilité générale.

## R04b — banc d'identifiabilité proposé
Deux mondes déterministes M0/M1, état (position caisse x, levier l∈{0,1}), initial x=0,l=0. Push: M0 avance x toujours; M1 avance seulement si l=0. Toggle inverse l sans déplacer caisse. Toutes traces sans Toggle identiques; après Toggle puis Push, x diffère. Sur historique commun, tout apprenant déterministe produit même hypothèse; s'il affirme une loi unique correcte dans les deux mondes il se trompe dans au moins un. Pour apprenant randomisé et prior uniforme, erreur ≥1/2 sur choix binaire avant observation discriminante. Hypothèses: monde stable, actions licites, observation fidèle, classe candidate connue pour cette borne. Ne pas confondre découverte de la classe et identification dans la classe. Banc: comparer passif, EBG théorie fournie, ILP traces, ARMS plans réussis, GSA actif; égaliser apports ou rapporter différences. Mesurer interventions, exactitude sur traces inédites, calibration et justification de révision. Non exécuté.

## R05a
Pour toute borne k de déroulement de Reach, chemin orienté de k+1 arêtes: la paire extrême manque au tour k mais appartient au point fixe. Ce témoin réfute le déroulement borné, pas à lui seul toute formule FO; la séparation générale repose sur Aho–Ullman. Sans ordre fourni, ne pas introduire tri arbitraire. QL peut calculer des requêtes partielles sur domaine initial: cela ne suffit pas à matérialiser 2^n identifiants distincts sous arité fixe. Ne pas confondre impossibilité de sortie et impossibilité de calcul.

## R05b
D={a}, compteur QL D^k={(a,...,a)} de rang k: infinité d'états malgré un seul objet. Invariant de rang borné GSA sans S ne s'applique pas. Pour n≥2, matérialiser D^k coûte n^k tuples, ne pas présumer efficacité. F(X)=D\X sur singleton: itération brute alterne, inflationnaire atteint D. Un point fixe booléen ne garantit ni même trace ni mêmes preuves. Aucun banc exécuté.

## R05c
Sur D singleton, F(X)=D\X alterne vide/plein; accumulation inflationnaire atteint plein. Cela sépare traces, pas expressivité globale. Pour M positions booléennes, un compteur binaire destructif parcourt 2^M états avant retour, alors qu'une accumulation stricte sur les mêmes positions a au plus M ajouts productifs. Ce n'est pas une borne inférieure sur tout encodage concurrent. Un opérateur U qui sélectionne par tag E07, S ou C réduit artificiellement le nombre de noms à un; sans grammaire de primitives et coût, minimalité absolue est mal définie.

## R06a
Sur fonctions booléennes, {AND,NOT} est irréductible (AND seul monotone, NOT seul ne dépend que d'une variable), mais NAND seul est complet: NOT(x)=NAND(x,x), AND(x,y)=NOT(NAND(x,y)). Donc irréductibilité n'implique pas minimum cardinal. Exemple indépendant de GSA. Regroupement U par somme disjointe typée des trois interfaces: si injection, extraction et dispatch sont gratuits et U admissible, toute invocation se traduit par U; minimum cardinal ≤1. Si ces opérations ne sont pas gratuites, comptabiliser leur coût. Ce n'est pas une réduction effective du coût interne.

## R06b — NAND relationnel
Sur univers fini fourni U=D^k, N(R,Q)=U\(R∩Q). Alors complément N(R,R), intersection N(N(R,Q),N(R,Q)), union N(N(R,R),N(Q,Q)). Ce générateur homogène combine non-monotonie et opérations booléennes sans dispatch. Il ne fournit ni projection inter-arité, ni récursion, ni création d'adresses; ne réfute donc pas seul le triplet. Si U est construit plutôt que fourni, compter son coût. Une classification par trois invariants ne prouve pas trois générateurs: une même opération peut violer plusieurs invariants.

## R06c
Deux règles A(x)→P(f(x)), B(x)→Q(f(x)) avec A(0),B(0) doivent produire P(1),Q(1) partageant la même adresse. Deux existentiels skolemises indépendamment peuvent produire f_A(0),f_B(0) distincts: jointure P(y),Q(y) échoue. Un chase à témoins frais n'est donc pas une traduction directe de S. Tester aussi entrée contenant 1 et génération depuis 0: identité obligatoire. G avec constructeur partagé et interprétation naturelle évite ces écarts. Non exécuté.

## R06d
Budget absolu b=3, entrée P(3), règle P(S(x))←P(x): GSA bloque immédiatement, même si zéro nouvelle adresse créée. Un budget de trois créations autorise P(4), donc non équivalent. Entrée P(0), Q(1), règle R(S(x))←P(x): jointure R(y),Q(y) doit réussir; terme libre f(0) distinct de constante 1 échoue sans encodage global. Ordonnancement: P(0)→Q(0)→R(0) et P(0)→P(S(0)); priorité aux règles sans fonctions retarde P(1) par rapport au tour synchrone. Bancs proposés non exécutés.
