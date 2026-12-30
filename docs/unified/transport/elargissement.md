# HT09 · Ce qui peut changer et ce qui doit rester vrai

Cette étude applique [U235](../README.md#u235--protocole-permanent-délargissement-hid--gsa) en dehors du registre historique. Les [contrats](contrats.json) sont des propositions de Codex. Pour lire un exemple, prendre `values` et `law`, puis remplacer **seulement** les champs de `variation`. Le vérificateur garde les deux sorties attendues à part. Changer leur ordre est un contrôle négatif.

## Retrouver le geste ou le programme

Pour une règle de geste, partir de `provenance.hid.events` dans le [registre calculé](widening.json.gz). Ces positions sont comptées à partir de 1 dans `study.events` de [l’étude](decisions.json.gz). On y retrouve le niveau, la commande, les alternatives, le fait déclencheur, la révision, les prédictions, les réponses du moteur et la vérification des retours. La règle signée renvoie à [la question d’origine](questions.json). Une question principale par commande permet de compter les gestes une seule fois. Plusieurs interprétations peuvent rester plausibles.

Pour une stratégie, partir de `provenance.modules` et `checks` vers [les sources](../../../src/gsa/transport/) et les tests `tests/pico-*.mjs`. Les empreintes sont recalculées après normalisation des fins de ligne. Vingt couples isolent des hypothèses sur les moyens de recherche. Par exemple, une preuve reçue peut périmer, et la capacité libérée demain ne permet pas un prêt aujourd’hui. Le dernier couple porte sur la conversion du repère, contrôlée aussi dans les parcours. Les fichiers de configuration, d’échange de niveaux et de diagnostic sont recensés séparément. Le rattachement d’un fichier ne valide pas ses algorithmes.

## Procédure reproductible

1. Décrire l’observation, une autre explication possible et une intervention qui les distingue. Préciser le coût, la durée et les situations hors domaine. Séparer le modèle du monde et le principe de décision.
2. Exprimer les rôles et le type de leurs valeurs avec le vocabulaire commun. Calculer les deux exemples au moyen de la [relation finie](../../../src/gsa/factors/finite-relations.mjs), puis interroger la [méthode](../../../src/gsa/factors/inquiry-methods.mjs) en alternant les réponses demandées et l’ordre de présentation. Les réponses attendues restent dans l’examinateur.
3. Appeler les [quatorze interrogations historiques](../../../scripts/unified/widening-axes.mjs) sur chaque couple. Conserver pour chaque axe la mesure du modèle et les deux propositions présentées au principe lorsqu’elles existent. Une observation manquante reste inconnue. Un essai sans contraste ne reçoit pas de point.
4. Confronter chaque effet aux besoins des 207 couples de la filiation U215c dans les deux sens. Refuser les rôles, représentations ou valeurs incompatibles, les attestations périmées et les enchaînements trop coûteux. Essayer le même consommateur sur l’autre sortie pour déterminer s’il réagit. Une jonction formelle appelle encore une vérification du sens.
5. Dans un jeu, établir les conditions depuis l’observation publique, vérifier la prévision après la commande et retirer un mécanisme à la fois. Lier le résultat à un savoir receveur sans introduire son identifiant dans le pilote. Mesurer séparément les crédits, les gestes, les calculs et les vérifications ajoutées.
6. Reprendre la question sur l’effet produit. Garder les hypothèses de même conséquence indistinctes. En cas de contradiction, retirer l’explication locale et conserver le reste. Arrêter une branche si elle reproduit les mêmes conditions et les mêmes effets sans information nouvelle.

| Dimension | Variation et contrôle de l’invariant | Modèles applicables sur 32 | Principes distingués sur 32 |
| --- | --- | ---: | ---: |
| Abstraction | Changer l’origine et le sens des identifiants, préserver les relations | 32 | 32 |
| Substitution | Remplacer un porteur, vérifier les rôles réellement conservés | 32 | 31 |
| Quantification | Zéro, une ou trois copies indépendantes puis deux usages concurrents | 32 | 32 |
| Réciprocité | Permuter deux valeurs distinctes, contrôler la direction | 27 | 10 |
| Inversion | Rechercher les antécédents compatibles, garder les ambiguïtés | 32 | 21 |
| Composition | Fournir l’effet à une autre loi, retirer une prémisse puis une unité de budget | 6 | 4 |
| Décomposition | Distinguer les parties modifiées puis en masquer les valeurs | 32 | 32 |
| Conditionnalité | Changer un seul facteur dans plusieurs contextes | 32 | 32 |
| Temporalité | Tester avant, pendant et après validité, inverser les suites quand elles existent | 32 | 10 |
| Variabilité | Changer des constantes puis les unités sans confondre cardinal et adresse | 32 | 31 |
| Contrôlabilité | Croiser deux états et deux lois en gardant la seconde fixe pour comparer les porteurs | 32 | 3 |
| Échelle | Agrandir quantités, prix ou distances avec conservation des impossibilités | 9 | 9 |
| Transposition | Vérifier les deux sorties et le choix sous trois changements de repère | 32 | 32 |
| Récursivité | Réutiliser une distinction, la contredire et la rééprouver après changement de représentation | 32 | 32 |

**Lecture.** Sur les douze couples issus des gestes, 147 questions de modèle sur 168 ont une variation applicable. Les principes distinguent 116 contrastes. Sur les vingt autres, les résultats correspondants sont 247 et 195 sur 280. Le dénominateur compte des questions. Un contraste distingué signifie que la méthode a retrouvé les deux alternatives dans l’exercice symbolique. Il ne mesure aucune victoire. Les 64 sorties de conception concordent avec les attentes déclarées.

**Composition.** Sur 6 624 essais vers les connaissances anciennes, dix paires se raccordent sur au moins un exemple. Six font varier le résultat du consommateur. En sens inverse, 21 sur 6 624 se raccordent et quinze font varier le résultat. Aucun de ces nombres ne vaut admission. Les applications en jeu disposent de leurs propres témoins et retraits.

**Reproduction.** Depuis la racine avec Node 24, exécuter `node scripts/unified/transport-widening.mjs --check`. Les lignes par niveau, empreintes des programmes, essais directionnels, questions et refus restent consultables dans le registre. Les 207 couples de départ gardent leur identité. Pour ajouter une connaissance, rédiger son contrat et ses deux exemples, définir sa source, isoler les nouvelles expériences et ne figer leur verdict qu’après avoir revérifié les comparaisons précédentes.
