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
