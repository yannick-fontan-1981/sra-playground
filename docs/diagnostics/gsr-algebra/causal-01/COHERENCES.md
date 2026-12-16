# Les 28 cohérences attendues

## Comment passer d’un indice à un essai

Dans Sinking Star, on voit par exemple trois acteurs et trois cibles jaunes. Le [lecteur de grille](../../../../src/sic/observed-actor-composition.ts) groupe les marques par couleur et compare leur nombre à celui des acteurs. Si A est l’ensemble des acteurs et J celui des cibles, la première opération est **|A| = |J|**. Elle suggère un appariement. Pour trois pièces et trois places libres, il existe 3! = 6 bijections possibles avant de tenir compte des contraintes.

La question suivante est de savoir si les six ont le même effet. On peut permuter deux acteurs en conservant les trois cases occupées. Si chaque acteur a son propre symbole, C01 suggère de tester les correspondances. C06 interroge l’exclusivité, C07 la complémentarité, C14 le crédit final, C19 le remplacement et C27 la conservation des places déjà prises. L’égalité des effectifs est un indice distinct des 28 entrées. Un niveau pourrait tout aussi bien demander de poser des blocs sur ces cases.

Pour vérifier la faisabilité, on construit un graphe entre les acteurs et les cibles compatibles. Un couplage de taille |J| indique qu’une attribution est possible sous ces compatibilités. Le **coût minimal d’affectation** minimise la somme des distances pour ces attributions. Des mouvements interdépendants peuvent encore invalider le chemin. Seule la réponse du jeu permet de conclure au succès.

## Deux opérations différentes par règle

La première colonne opératoire reprend les conditions du [catalogue](../../../../src/sic/coherence-patterns.json). La seconde donne une façon mathématique de vérifier l’hypothèse après son déclenchement, avec un exemple. Ce sont des **tests à mener**. Le tableau ne prétend pas que chaque lecteur du moteur sait déjà mesurer toutes ces grandeurs.

- Une majuscule désigne une variable. Les mêmes lettres doivent avoir la même valeur dans les faits d’une ligne. ⋈ est la jointure naturelle, × le produit cartésien et ≠ un filtre de distinction. Tous les faits doivent partager la même observation.
- T et U désignent généralement des transformations. S est l’état avant le test. T(S) est la projection ou le retour observé selon le contexte. U∘T applique T puis U. 𝟙[P] vaut 1 si P est vrai et 0 si P est faux. Une mesure manquante reste inconnue.
- Chaque opération de déclenchement est compilée par [coherence-operations.ts](../../../../src/sic/algebra/coherence-operations.ts). Le moteur instancie ensuite la colonne `essai` et les sorties `attente` et `alternatives`. Le rattachement à une commande concrète et la lecture du retour dépendent du domaine.

| ID et nom | Déclenchement algébrique sur les faits | Opération à vérifier | Exemple de décision ou d’expérience |
|---|---|---|---|
| C01 Correspondance | marque(A,S) ⋈ marque(B,S), A≠B | Classe d’équivalence par marque, puis comparaison des réponses | Une plaque et une porte ont un liseré bleu. Appuyer et regarder la porte bleue et une porte témoin. |
| C02 Complétude | répétition(M) ⋈ place(M,P) ⋈ vide(P) | Différence entre motif attendu et motif observé, puis union avec la partie manquante | Une rangée de symboles présente un trou. Essayer le symbole attendu et vérifier le motif. |
| C03 Symétrie | axe(X) ⋈ horsAxe(A,X) | Réflexion Rₓ(A), avec Rₓ² = identité | Un objet se trouve à deux cases de l’axe. Sonder la case symétrique. |
| C04 Conservation | mesuré(A,G,V) ⋈ transformation(T,A) | Invariant G(T(A)) = V | Un bloc disparaît sous une cible. Recompter les blocs en tenant compte de la superposition. |
| C05 Continuité | bout(A,P) ⋈ départ(B,P), A≠B | Composition de chemins au point P | Deux rails se touchent. Tenter le passage de l’un à l’autre. |
| C06 Exclusivité | vise(A,R) ⋈ vise(B,R) ⋈ ressourceDélimitée(R), A≠B | Contrainte de capacité, par exemple xₐᵣ+xᵦᵣ ≤ 1 | Vérifier si deux acteurs peuvent partager une cible ou si le second chasse le premier. |
| C07 Complémentarité | partie(G,X) ⋈ partie(G,Y) ⋈ offre(A,X) ⋈ offre(B,Y), A≠B, X≠Y | Union des contributions et couverture des parties de G | L’un maintient la porte et l’autre transporte le bloc. Tester la combinaison. |
| C08 Dépendance | commande(C) ⋈ marque(C,S) ⋈ marque(P,S) ⋈ variable(P), C≠P | Contraste P(C actif) − P(C libre) | Appuyer puis relâcher la plaque. Contrôler si la porte s’ouvre, se ferme ou reste inchangée. |
| C09 Utilité fonctionnelle | nouvelAccès(A) ⋈ interaction(T,A) | Différence des actions utiles accessibles avant et après T | Un pont apparaît. Vérifier qu’il permet effectivement de traverser. |
| C10 Progression | acquis(G,A) ⋈ reste(G,B), A≠B | Intersection des acquis avant et après poursuite de B | Une cible est occupée. Chercher à remplir la suivante sans perdre la première. |
| C11 Cohérence causale | intervention(T,I) ⋈ changement(P,I) | Répétition contrôlée et contraste avec ou sans T | Une statue bouge après un clic. Répéter le clic dans une scène comparable et comparer à l’attente. |
| C12 Cohérence temporelle | succession(A,B,D,I) ⋈ succession(A,B,D,J), I≠J, A≠B | Intersection des délais observés, prédiction B à t+D | Une porte s’ouvre deux fois après trois gestes. Anticiper la prochaine ouverture. |
| C13 Cohérence informationnelle | prévoit(H,T,X) ⋈ prévoit(K,T,Y) ⋈ disponible(T), H≠K, X≠Y | Partition des hypothèses par prédiction, élimination des incompatibles | Un pas distingue poussée et échange. Choisir cet essai plutôt qu’un pas où les deux prédisent la même image. |
| C14 Cohérence du but | critère(G,A) ⋈ critère(G,B), A≠B | Conjonction des critères, puis comparaison au crédit officiel | Occuper les trois cibles au même instant. Regarder si le niveau est crédité. |
| C15 Consensus | recommande(H,T) ⋈ recommande(K,T), H≠K | Intersection des ensembles d’actions recommandées | Deux modèles encore plausibles recommandent le même pas. Le tenter et contrôler les deux prévisions. |
| C16 Réciprocité | effet(A,B) ⋈ peutAgir(B), A≠B | Tester la relation transposée, B→A | A active B. Actionner B et regarder si A change à son tour. |
| C17 Réversibilité | transition(A,B,T) ⋈ opposé(T,U) ⋈ disponible(U), A≠B, T≠U | Vérifier localement U(T(A)) = A | Revenir en arrière et contrôler aussi le bloc déplacé. Le retour de l’acteur seul ne suffit pas. |
| C18 Compensation | contribue(A,G) ⋈ contribue(B,G) ⋈ borne(G) ⋈ variable(A), A≠B | Tester le bilan ΔA+ΔB=0 si la somme paraît fixe | Augmenter une jauge et mesurer si une autre baisse d’autant. Une borne seule ne garantit rien. |
| C19 Substitution | contact(C) ⋈ occupe(A,C) ⋈ compatible(B,C), A≠B | Substitution de B à A et égalité de la fonction observée | Remplacer un acteur par un bloc sur une plaque et vérifier que la porte reste ouverte. |
| C20 Équivalence fonctionnelle | forme(A,X) ⋈ forme(B,Y) ⋈ interface(A,I) ⋈ interface(B,I), A≠B, X≠Y | Comparaison des fonctions de réponse sur des entrées communes | Un bouton carré et un bouton rond acceptent le même geste. Comparer les effets. |
| C21 Composition | produit(T,X) ⋈ requiert(U,X), T≠U | Vérifier que la sortie de T satisfait le domaine de U, puis calculer U∘T | Ramasser une clé puis essayer la serrure. |
| C22 Propagation | impulsionPossible(A,D) ⋈ contactOrienté(A,B,D), A≠B | Collision orientée, comparer le déplacement de B avec D | Pousser le premier bloc d’une file et vérifier si le deuxième suit. |
| C23 Synchronisation | condition(E,A) ⋈ condition(E,B) ⋈ variable(A) ⋈ variable(B), A≠B | Intersection des intervalles d’activité de A et B | Maintenir deux interrupteurs ensemble puis comparer à deux appuis successifs. |
| C24 Provenance | origine(F,S) ⋈ utilisation(T,F) | Retrait d’une source et recalcul de la justification de T | Un acteur a été classé pousseur après un contact. Si ce témoignage est invalidé, refaire le choix avec les autres preuves. |
| C25 Persistance conditionnelle | actif(P) × actif(C), joints à libérable(C) et indiceLien(C,P), C≠P | Intervention de retrait, mesurer P après C←0 | Quitter la plaque et déterminer si le pont persiste. |
| C26 Déblocage | bloqué(P) ⋈ indiceLien(C,P) ⋈ commande(C), C≠P | Tester P ∈ accessibles(après) ∖ accessibles(avant) | Actionner un levier puis essayer la case qui était interdite. |
| C27 Minimalité | satisfaite(G,A) ⋈ insatisfaite(G,B), A≠B | Chercher une correction de B sous contrainte de préserver A | Corriger un seul interrupteur mal réglé et contrôler les autres. Le catalogue n’impose pas un optimum global. |
| C28 Hiérarchie des contraintes | requiert(U,X) ⋈ manque(X) ⋈ produit(T,X), T≠U | Régression du but et précédence T avant U, en vérifiant les producteurs alternatifs | La porte exige une clé absente. Chercher une clé avant de retenter la porte et vérifier si une autre entrée existe. |

C21 indique une suite compatible. C28 exige en plus que la condition manque réellement. Avec deux clés utilisables, la condition « posséder une clé » peut être nécessaire alors que ramasser une clé particulière reste facultatif. Le score par retrait mesure la dépendance **d’une suite donnée**, pas l’impossibilité de toutes les autres solutions.

## Essais du catalogue et code existant

Chaque ligne indique la question produite par le catalogue. Les deux dernières références éventuelles sont des occurrences de l’identifiant dans le code SIC existant. Elles permettent de poursuivre la lecture, sans prouver que le moteur a choisi cet essai dans les parties mesurées.

| ID | Essai instanciable | Retour à observer ou alternatives | Repères dans SIC |
|---|---|---|---|
| C01 | varier A | réponseLiée B A | [arrival-passage](../../../../src/sic/arrival-passage.ts#L136), [choice-legend-recolor-rationale](../../../../src/sic/choice-legend-recolor-rationale.ts#L30) |
| C02 | compléter P M | motifRétabli M P | [input-trial-evidence](../../../../src/sic/input-trial-evidence.ts#L28), [relation-hypotheses](../../../../src/sic/relation-hypotheses.ts#L6) |
| C03 | sonderReflet A X | correspondantRéfléchi A X | [field-repair](../../../../src/sic/field-repair.ts#L43), [inner-voice-ownership](../../../../src/sic/inner-voice-ownership.ts#L26) |
| C04 | appliquer T A | valeurConservée A G V | [inner-voice-conversion](../../../../src/sic/inner-voice-conversion.ts#L13), [inner-voice-remote-contact](../../../../src/sic/inner-voice-remote-contact.ts#L71) |
| C05 | parcourir A B | franchissement A B | [inner-voice-handover](../../../../src/sic/inner-voice-handover.ts#L77), [observed-rail-transfers](../../../../src/sic/observed-rail-transfers.ts#L618) |
| C06 | ajouterOccupant B R A | occupationExclusive A B R | [inner-voice-group-viability](../../../../src/sic/inner-voice-group-viability.ts#L39), [inner-voice-occupancy](../../../../src/sic/inner-voice-occupancy.ts#L33) |
| C07 | combiner A B | résultatConjoint G A B | [composed-questions](../../../../src/sic/composed-questions.ts#L39), [handle-coalition](../../../../src/sic/handle-coalition.ts#L20) |
| C08 | comparerAppuiEtRelâchement C | actifSousAppui P ou inactifSousAppui P ou inchangé P | [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L23), [control-questions](../../../../src/sic/control-questions.ts#L17) |
| C09 | appliquer T A | effetUtile T A | [access-questions](../../../../src/sic/access-questions.ts#L5), [effect-handoff](../../../../src/sic/effect-handoff.ts#L28) |
| C10 | poursuivre B | acquisMaintenu G A | [inner-voice-correction](../../../../src/sic/inner-voice-correction.ts#L111), [inner-voice-progress](../../../../src/sic/inner-voice-progress.ts#L55) |
| C11 | répéter T | réponseLiée P T | [arrival-passage](../../../../src/sic/arrival-passage.ts#L83), [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L34) |
| C12 | attendreDepuis A D | phase B | [inner-voice-cadence](../../../../src/sic/inner-voice-cadence.ts#L51), [inner-voice-windows](../../../../src/sic/inner-voice-windows.ts#L65) |
| C13 | essayer T | départage H K T | [coherence-probe](../../../../src/sic/coherence-probe.ts#L19), [configuration-trial-explanation](../../../../src/sic/configuration-trial-explanation.ts#L44) |
| C14 | satisfaireEnsemble A B | crédit G | [composed-questions](../../../../src/sic/composed-questions.ts#L39), [handle-study](../../../../src/sic/handle-study.ts#L415) |
| C15 | essayer T | compatibleAvec H K T | [framed-reception](../../../../src/sic/framed-reception.ts#L249), [inner-voice-continuations](../../../../src/sic/inner-voice-continuations.ts#L20) |
| C16 | solliciter B | effet B A | [observed-rail-transfers](../../../../src/sic/observed-rail-transfers.ts#L618), [response-trials](../../../../src/sic/response-trials.ts#L18) |
| C17 | essayer U | étatRestauré A | [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L33), [inner-voice-restoration](../../../../src/sic/inner-voice-restoration.ts#L110) |
| C18 | varier A | compensation B G | [inner-voice-correction](../../../../src/sic/inner-voice-correction.ts#L95), [resource-questions](../../../../src/sic/resource-questions.ts#L138) |
| C19 | remplacer A B C | fonctionMaintenue C ou fonctionPerdue C | [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L36), [handle-access](../../../../src/sic/handle-access.ts#L897) |
| C20 | comparer A B I | effetsÉquivalents A B I | [choice-legend-recolor-rationale](../../../../src/sic/choice-legend-recolor-rationale.ts#L30), [coherence-probe](../../../../src/sic/coherence-probe.ts#L126) |
| C21 | enchaîner T U | suitePossible T U | [access-questions](../../../../src/sic/access-questions.ts#L5), [inner-voice-occupancy](../../../../src/sic/inner-voice-occupancy.ts#L92) |
| C22 | déclencher A D | transmission A B D ou effetLocal A B D | [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L23), [inner-voice-fit](../../../../src/sic/inner-voice-fit.ts#L36) |
| C23 | faireCoïncider A B | déclenchement E | [composed-questions](../../../../src/sic/composed-questions.ts#L39), [handle-circuit](../../../../src/sic/handle-circuit.ts#L224) |
| C24 | réutiliser T F | dépendDeSource T S | [effect-handoff](../../../../src/sic/effect-handoff.ts#L34), [framed-reception](../../../../src/sic/framed-reception.ts#L252) |
| C25 | relâcher C | désactivation P ou maintien P | [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L28), [control-questions](../../../../src/sic/control-questions.ts#L40) |
| C26 | varier C | praticable P ou impraticable P | [access-questions](../../../../src/sic/access-questions.ts#L5), [arrival-passage](../../../../src/sic/arrival-passage.ts#L155) |
| C27 | corriger B | préserve A | [contour-motion](../../../../src/sic/contour-motion.ts#L173), [field-repair](../../../../src/sic/field-repair.ts#L43) |
| C28 | précéder T U | admisAprès U T ou admisAvant U T | [access-questions](../../../../src/sic/access-questions.ts#L5), [coherence-transfer](../../../../src/sic/coherence-transfer.ts#L28) |
