# Contrats esquissés
P0001 entrée candidats et préférence fournie, sortie non dominés; invariant aucun dominé retenu si ordre clos; cycles/égalité à signaler.
P0002 entrée règle A→B, condition c, traces étiquetées; sortie A∧c→B candidate; invariant restriction du domaine d'application; validation hors entraînement.
P0003 entrée A∧c→B et traces; sortie A→B candidate; aucune implication logique automatique; tester cas sans c.
P0004 entrée deux graphes typés et correspondances candidates; sortie correspondances compatibles et prédictions; préserver relations pertinentes; ambiguïté explicite.
P0005 entrée règles réifiées, opérateurs de mutation et évaluations; sortie variantes typées avec provenance; ne pas confondre génération et sélection utile. Les cinq contrats sont des esquisses, non qualifiés.
## R02
P0006 entrée données/contraintes déclarées et but, sortie obligations et inconnues; absence de donnée ≠ contradiction. P0007 entrée état, but, relation effet/opérateur, sortie candidats réduisant un écart déclaré; ne garantit pas progrès global. P0008 entrée opérateur désiré, préconditions, état; sortie préconditions non satisfaites comme sous-buts, avec dépendance; cycles à détecter. P0009 entrée graphe de transitions fini fourni et but, sortie prédécesseurs atteignables par clôture inverse; ne suppose pas action inverse exécutable. P0010 entrée trace, modèle, but, observations; sortie violations et verdict vrai/faux/inconnu selon complétude. Contrats esquissés, non qualifiés.

## R03
P0011 entrée graphes de relations réifiées et mappings candidats, sortie préférence selon support de relations supérieures fourni; pas de garantie causale. P0012 entrée deux graphes alignés, sortie schéma commun avec rôles abstraits et provenance des deux sources; ne pas supprimer conditions nécessaires non observées. P0013 entrée mapping partiel et relation source, sortie hypothèse cible typée et obligation de test, jamais fait confirmé. P0004 conserve ambiguïtés. Contrats esquissés.
