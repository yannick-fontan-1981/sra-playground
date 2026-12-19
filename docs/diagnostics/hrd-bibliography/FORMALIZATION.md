# Contrats esquissés
P0001 entrée candidats et préférence fournie, sortie non dominés; invariant aucun dominé retenu si ordre clos; cycles/égalité à signaler.
P0002 entrée règle A→B, condition c, traces étiquetées; sortie A∧c→B candidate; invariant restriction du domaine d'application; validation hors entraînement.
P0003 entrée A∧c→B et traces; sortie A→B candidate; aucune implication logique automatique; tester cas sans c.
P0004 entrée deux graphes typés et correspondances candidates; sortie correspondances compatibles et prédictions; préserver relations pertinentes; ambiguïté explicite.
P0005 entrée règles réifiées, opérateurs de mutation et évaluations; sortie variantes typées avec provenance; ne pas confondre génération et sélection utile. Les cinq contrats sont des esquisses, non qualifiés.