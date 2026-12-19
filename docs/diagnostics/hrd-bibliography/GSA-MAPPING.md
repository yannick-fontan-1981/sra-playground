# Mappings candidats
P0001 E07 jointure préférence, C anti-jointure sur dominés clos. P0002/3 E07 manipule relations de clauses, C vérifie contre-exemples sur traces closes, S identifiants si besoin. P0004 E07 propage compatibilité, C élimine incompatibilités closes; génération des correspondances et recherche à expliciter. P0005 E07 réécrit représentations relationnelles, S versions, C filtres clos. Exécution des règles réifiées, scoring, choix d'expériences et orchestration ne sont pas gratuits; aucun compilateur ni preuve. Correspondances aux 443 non auditées.
## R02
P0006 E07/C sur obligations déclarées closes; extraction sémantique non fournie. P0007 E07 jointure écarts/effets, C filtres clos; métrique et choix à expliciter. P0008 E07 propagation dépendances, C préconditions absentes closes, S versions si nécessaire; orchestration non gratuite. P0009 E07 clôture inverse sur graphe fourni; pas de S requis pour graphe fini. P0010 E07 jointures trace/modèle, C violations par absence close, S dates si nécessaires; modèle et observations fournis. Aucun mapping 443 exact ni preuve globale.

## R03
P0011 E07 propage support relationnel, C filtre incompatibilités closes; agrégation/scoring à expliciter. P0012 E07 jointure des relations alignées et projection, S identifiants de rôles si nécessaires, C exclusions closes; génération du mapping non gratuite. P0013 E07 substitution via mapping, S identifiant hypothèse si besoin, C filtre contradictions closes. Aucun rapprochement exact avec 443 effectué.

## R04
HRD-T01: E07 jointures/projection/union des violations; C anti-jointures stratifiées pour exigences absentes et candidats valides. S absent. Diff, Req et M fournis explicitement, coût de construction non inclus. Pour n objets de chaque côté, mappings bijectifs jusqu'à n!, donc ne pas traiter génération comme gratuite. ACME scoring/optimisation et SME complet non reconstruits. Catalogue 443 non relu dans ce lot, aucun identifiant exact revendiqué.

## R05b
T02 et T03 sont des sous-contrats E07 positifs sur entrées finies fournies. T01 utilise E07+C. S non requis ici. T03 n'énumère pas les bijections; un graphe produit peut soutenir des associations mutuellement exclusives. Génération de mappings complets à arité fixe, représentation des branches, coût et choix restent ouverts. Catalogue 443 et B103 non relus directement; aucun identifiant exact revendiqué.

## R06b
T04a E07 héritage sur arbre fourni, C via T01 après clôture. T04b candidat E07+S pour table arithmétique bornée, C après génération. S(h) seul collisionne pour deux extensions. Encodage positionnel exige chiffres distincts, ordre/numérotation fournis, budget suffisant; leur construction reste ouverte. Coût Add jusqu'à O(B²) tuples, codes exponentiels en profondeur. Ne pas confondre identité numérique et choix cognitif. B103 et registre 443 non relus directement, aucun identifiant exact revendiqué.

## R07b
B103 confirme E07 sûr, S tête +t, C variables liées et tables closes; B25 montre identités composites (côté,position,date), piste pour éviter codes positionnels. B26 symétrie interdit ordre gratuit. B259: 396 contrats +47 historiques, non couverture commune acquise. Rapprochements documentaires: E25-03 projection des alternatives attestées et conservation des témoins (analogue partiel, pas équivalence T04); E15-13 absence d'intersection sous prémisses closes (T01 partiel). Aucun rapprochement exhaustif des 443. Allocation dense nécessite ordre et parcours explicites; positionnelle exige chiffres et base fournis. Ne pas compter une réduction de coût sans banc.

## R08
P0014 rapprochement L03 (prémisses autorisées), L08 (prédictions nouvelles); E07 jointures, C incompatibilités closes, S versions si nécessaire. P0015 rapprochement E5-05 B26, T05 E07 seul. P0016 E07 propagation si équations relationnelles fournies et DAG, C seulement sur tables closes, S versions éventuelles. Aucun canal expérimental gratuit. R07b: O06/P0004-P0011, O05/P0004, H09/T01-T03, C04/T04, Q02/T01, L08/P0013: rapprochements partiels, pas équivalences.

## R09
T06 E07+C sur domaine fini clos, aucune croissance S. Comparaisons de coûts/risques fournies, pas calcul gratuit. P0015 T05+T06 distingue pouvoir discriminant et choix Pareto. P0016 privilégier interventions contrôlables comme heuristique révisable; ne pas éliminer causes incontrôlables. L15 suggère méta-arbitrage coût cognitif/qualité; pas nouveau principe compté.

## R10
P0017 T07 E07+C sur tables closes, S éventuel pour versions de traces. P0018 T06 applicable aux stratégies si prédictions/coûts/risques fournis, politique de choix distincte. Inner Voice rapprochement conceptuel non audité. Aucun score de confiance gratuit. T07 n'est pas preuve de correction du raisonnement.

## R11b
T08 E07 jointures sur traces fournies, S éventuel pour dates; aucune génération de contexte ni mesure de progrès gratuite. C sur registre clos uniquement. Diagnostic de répétition distinct d'une décision d'arrêt. P0017/P0018 spécialisations candidates; aucune confiance calibrée démontrée.

## R12
T09 E07+C sur registre clos; S éventuel pour versions, pas nécessaire au sous-contrat. Ne prétend pas implémenter AGM ni sélection minimale des retraits. P0019 rapprochement conceptuel SIC/BCA/Inner Voice: réviser association contredite et conserver preuves indépendantes; audit code non réalisé. EBG P0003: conditions suffisantes dérivées d'une preuve, nécessité à tester sur alternatives. Aucun oracle de théorie ou provenance.
