# Objections
1. Reach(x,z) :- Reach(x,y), Edge(y,z) est déjà Datalog: aucune nouveauté de la clôture seule.
2. Free(x) :- Domain(x), not Blocked(x): ajout d'un blocage retire une réponse; E07+S monotone sur encodage positif stable. Une table de compléments préchargée invalide cette séparation.
3. Natural(s(x)) :- Natural(x) avec Natural(0): saturation infinie; absence après budget n'est pas fausseté.
4. P :- not P : hors stratification GSA, modèle bien fondé partiel; interdit une équivalence avec toute programmation logique négative.
5. Deux chemins vers un sommet donnent un même tuple Reach mais deux justifications: égalité des sorties ne garantit pas provenance.
6. Regrouper E07 et S sous une seule instruction détruit une minimalité par cardinalité sans métrique de complexité. Aucun de ces exemples ne réfute à lui seul une contribution cognitive.
