# GSR · Plan de chantier pour une algèbre symbolique commune

**Proposition du 15 décembre 2026** · [Base examinée, RS-11H](https://github.com/yannick-fontan-1981/sra-playground/tree/e080d81bbd120f3f7ddbb38571b4f1d5405e81e0) · [Feuille de route du raisonnement](../diagnostics/sic-raisonnement-symbolique/CHANTIER-COMMUN.md)

## Décision proposée

Conserver les lecteurs, le noyau Logos, la bibliothèque de cohérences attendues (BCA), Inner Voice, l’arbitrage et l’exécution native. Construire en TypeScript une bibliothèque de **calculs sur des faits, des règles et des transformations**. Chaque calcul doit accepter la sortie d’un autre, expliquer sa réponse et savoir suspendre son jugement. Un premier lecteur l’emploiera sur une difficulté mesurable. Un deuxième usage indépendant justifiera l’extraction définitive du calcul commun.

**Première capacité à livrer** — Après deux effets incompatibles d’une même commande, retrouver les épisodes pertinents, proposer la condition qui pourrait manquer, annoncer une prédiction vérifiable et réviser uniquement ce que le retour contredit.

**Décision à différer** — Remplacer l’interpréteur, uniformiser les 28 cohérences et les 32 principes, construire un solveur universel ou un simulateur complet. La première expérience ne requiert aucune de ces opérations. Une refonte locale deviendrait justifiée si deux usages indépendants perdent systématiquement de l’information au même endroit, malgré l’adaptation des entrées et sorties.

## 1. Inventaire et répartition du travail

Les chemins ci-dessous désignent du code présent à la base examinée. Les propositions de développement figurent dans la dernière colonne. L’existence d’une fonction ne mesure pas son influence en partie.

| Besoin | Ce que nous gardons | Ce que nous ajoutons en TypeScript |
| --- | --- | --- |
| Termes, variables, collections | [Noyau Logos](../../src/logos-engine/kernel.ts), unification avec contrôle des cycles, substitution, sélection, intersection, différence et comptage | Adaptation typée des valeurs, portée des variables, vérification des domaines et des conversions. Tester la compatibilité des liaisons avant de réutiliser une opération. |
| Exécution et composition | [OP01 à OP31](../../src/logos-engine/v6-operations.ts) et [moteur de composition](../../src/logos-engine/v6-composition-engine.ts) | Faire correspondre les questions existantes aux calculs dont elles ont besoin. Commencer par les exceptions, les préconditions et le retour attendu. Garder les identifiants et le protocole source. |
| Épisodes et temps | [Mémoire native](../../src/logos-engine/v6-reasoning-memory.ts), [histoires compatibles](../../src/sic/inner-voice-histories.ts) et [effets tardifs](../../src/sic/inner-voice-delayed-effect.ts) | Index dérivé par commande, rôle, relation, effet et instant. Rechercher aussi les échecs et les images inchangées. Distinguer une observation absente d’un effet nul. |
| Déduction et preuve | [Graphe de justifications](../../src/sic/inner-voice-support.ts), [transfert par rôles](../../src/sic/inner-voice-proof-transfer.ts) et [réfutation locale](../../src/sic/inner-voice-refutations.ts) | Instancier des prémisses par jointure, puis confier les preuves au graphe actuel. Conserver plusieurs explications et retirer toutes les occurrences d’un même témoin. |
| Apprentissage | [Transitions et changements de propriétés](../../src/logos-engine/v6-transition-learning.ts), [induction de prédicats composés](../../src/logos-engine/v6-labeled-sequence-composition.ts) | Extraire la stratégie commune qui élargit les hypothèses après contradiction. Chercher la propriété contextuelle absente et mesurer ses exceptions. |
| Contraintes et expériences | [Affectations P18](../../src/sic/inner-voice-joint-assignments.ts), [comparaison C13](../../src/sic/inner-voice-experiment-comparison.ts), [séparation des hypothèses](../../src/sic/discriminating-experiment.ts) et [valeur de l’information](../../src/sic/inner-voice-information.ts) | Décrire les domaines et contraintes dans des données inspectables. Fournir les prévisions concurrentes aux comparateurs actuels. Ne créer de nouveau solveur que si un défaut de coût ou d’expression est mesuré. |
| Simulation et équivalence | [Composition et inverse des poses](../../src/sic/capability-equations.ts), [projection des rotations](../../src/sic/contour-change.ts) et [équivalence de prédicats](../../src/sic/predicate-equivalence.ts) | Décrire les conditions, effets, invariants et inconnues d’une transformation partielle. Composer d’abord deux transitions. Vérifier chaque simplification sur son domaine. |

**Repère concret.** [RS-11H](../diagnostics/sic-raisonnement-symbolique/rs11h/README.md) documente désormais trois niveaux de HDL3 en 130 gestes. Le calcul d’affectation se retrouve sur six vues de SS05, où seuls les rôles disponibles ont été vérifiés. Le niveau 3 de HDL3 devient donc un témoin de conservation. Au niveau 4, la prévision contredite au geste 26 fournit une piste d’analyse à requalifier sur la branche courante. Rien ne prouve encore que le nouveau mécanisme résoudra ce cas.

## 2. Emprunter les idées, garder la maîtrise de l’exécution

**Cible proposée** — Aucun moteur externe embarqué dans le site. Écrire une spécification mathématique courte et des exemples indépendants pour chaque opération. Produire ensuite une implémentation TypeScript originale, limitée aux besoins vérifiés. Les outils externes restent facultatifs, dans un banc séparé du produit. Consigner leur version et le domaine comparé. Examiner séparément les licences avant toute reprise de code, de tests ou de données.

| Référence | Idée à reprendre | Limite volontaire et contrôle |
| --- | --- | --- |
| [Datalog avec Dusa](https://dusa.rocks/docs/introductions/datalog/) | Jointures de faits, variables partagées, déduction jusqu’à stabilisation sur un domaine fini | Commencer par des règles positives, sans création illimitée de termes. Comparer les ensembles de réponses. GSR conserve ses propres preuves négatives et inconnues. |
| [Z3](https://github.com/Z3Prover/z3/blob/master/src/api/js/PUBLISHED_README.md) et [Logic Solver](https://github.com/meteor/logic-solver) | Variables à domaine fini, contraintes, recherche d’un témoin ou d’un contre-exemple | Comparer P18 et une énumération exhaustive sur petits domaines. Utiliser Z3 en laboratoire pour des contraintes plus riches. Reporter l’écriture d’un moteur SAT ou SMT. |
| [Popper](https://github.com/logic-and-learning-lab/Popper) | Définir les règles candidates autorisées, générer, tester sur des exemples et exclure les hypothèses réfutées | Commencer par une propriété puis deux conditions conjointes. Élaguer une famille entière uniquement si le motif du rejet vaut pour toute la famille. Pas de dépendance Prolog. |
| [egglog](https://github.com/egraphs-good/egglog) | Conserver plusieurs expressions équivalentes et choisir la moins coûteuse | Première version limitée à quelques identités démontrées. Reporter la saturation par égalité tant que les doublons ne dominent pas le coût. |
| [Cortex Compute Engine](https://github.com/cortex-js/compute-engine) | Représentation arborescente et normalisation des expressions | Garder les valeurs JSON du noyau. Ne trier les opérandes que lorsque la commutativité est établie. Le calcul formel général peut attendre. |

**Part propre à GSR.** Extraire les propriétés depuis les observations publiques, décider quand rappeler un épisode, choisir les explications à envisager, déterminer quelle manipulation est réalisable, suivre les preuves et convertir une prévision en proposition contrôlable. Ces décisions restent visibles dans GSR.

## 3. Ce qui rend les opérations composables

Créer progressivement `src/sic/algebra/`. Les noms de modules ci-dessous sont proposés. Le cœur calcule sur des données immuables. Les adaptateurs à ses frontières lisent les représentations existantes. Aucune importation des règles des jeux, du rendu ou du contrôleur de commandes dans le cœur.

| Objet | Contenu minimal | Exemple d’opération |
| --- | --- | --- |
| Terme et relation | Variable ou valeur typée, prédicat, arguments ordonnés et domaine | Unifier deux motifs, appliquer une substitution, joindre sur un rôle partagé |
| Fait daté | Relation, polarité, source, session, époque, révision, visibilité | Retrouver les faits disponibles juste avant le geste étudié |
| Épisode | Références avant et après, commande réellement exécutée, cible relative, différences observables | Apparier deux essais comparables dont les résultats diffèrent |
| Hypothèse | Conditions, effet prévu, domaine, hypothèses auxiliaires, témoins et objections | Chercher les épisodes qui contredisent la règle |
| Modèle partiel | Ensemble de règles compatibles, variables non résolues et invariants justifiés | Projeter une action, puis une seconde si ses prémisses restent établies |
| Résultat | Valeurs possibles, justification, alternatives, limites et coût de recherche | Expliquer, retirer une preuve et recalculer le sous-ensemble affecté |

### Lois à tester dès le début

- **Relations.** Une jointure conserve les liaisons compatibles et les références de leurs preuves. Renommer les variables sans collision préserve les réponses. Deux chemins vers la même observation ne créent aucune confirmation indépendante.
- **Vérité et recherche.** Séparer l’état des preuves (soutenu, opposé, contesté, inconnu) de la complétude du calcul (terminé, budget atteint, modèle manquant). Une recherche interrompue ne démontre ni impossibilité ni unicité. La négation exige une preuve contraire ou un domaine explicitement clos.
- **Quantification.** Un témoin suffit pour « il existe ». Pour « tous », contrôler la couverture du domaine. Une option possible dans un modèle peut échouer dans un autre. Conserver ce contre-exemple.
- **Temps.** Seules les observations disponibles à la révision demandée peuvent alimenter le calcul. Un changement de niveau impose de retrouver les instances. Undo restaure des positions à vérifier et peut préserver des lois dont les preuves restent valides.
- **Transformation.** Si une opération dépend d’une propriété inconnue, conserver les branches compatibles ou suspendre. L’absence d’effet prédit ne garantit pas la conservation d’une propriété. Une projection ne devient jamais une observation.

Le chemin minimal est **rappeler → joindre → comparer → proposer une condition → prédire → confronter au retour**. Chaque étape peut être éprouvée isolément avec les mêmes entrées. Le résultat conserve les identifiants de preuve de bout en bout.

## 4. Première expérience de bout en bout

### Question et référence

Dans [l’apprentissage des propriétés](../../src/logos-engine/v6-transition-learning.ts), deux changements opposés sous les mêmes conditions déclarées peuvent réfuter les règles sans découvrir la condition omise. Le témoin initial utilise un clic sur une case dont la valeur vaut toujours 1. Le tableau se lit par colonne, dans l’ordre chronologique.

| Mesure / essai | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Position horizontale | 2 | 5 | 2 | 5 | 5 | 2 | 2 | 5 |
| Voisin visible | 6 | 6 | 7 | 7 | 6 | 6 | 7 | 7 |
| Résultat du clic | 3 | 3 | 4 | 4 | 3 | 3 | 4 | 4 |

Le contrôle exploratoire précédent, sous Node avec Dusa 0.1.6 et Z3 5.5.0, fournissait trois variables candidates et recherchait une fonction déterministe d’une seule variable. Dans cet espace, seul le voisin explique les huit observations. Ce constat reste compatible avec une cause cachée. Il faut reconstituer et versionner le test avant de l’utiliser comme référence.

### Calcul minimal à implémenter

Pour chaque paire d’essais comparables aux effets distincts, relever l’ensemble des propriétés visibles **avant** la commande qui diffèrent entre les deux essais. Une condition déterministe doit distinguer chaque paire. Chercher d’abord une propriété commune à tous ces ensembles, puis, si nécessaire, des couples qui rencontrent chaque ensemble. C’est un problème de transversal minimal sur des ensembles finis.

Sur les essais 1 et 3, la position et la case cliquée sont identiques. Le voisin diffère. Le calcul retient cette différence et retrouve les correspondances 6 → 3 et 7 → 4. Les répétitions servent à vérifier la compatibilité. Elles ne suffisent pas à prouver une causalité ni à prédire une valeur jamais vue.

1. **Avec les colonnes fournies**, établir la parité avec l’énumération exhaustive, y compris lorsqu’aucun modèle n’est compatible.
2. **À partir des observations publiques**, générer les propriétés candidates par relations de proximité, contact ou appartenance. Ne fournir ni la colonne pertinente, ni le sens du voisin, ni la règle. Inclure des distracteurs dans toutes les directions. Journaliser ce qui est proposé par le lecteur et ce qui est découvert par l’algèbre.
3. **Avant le retour suivant**, figer les prédictions de chaque hypothèse sur une situation inédite. Si deux propriétés restent corrélées, rechercher une action accessible qui dissocie leurs prévisions. Si elle n’existe pas, conserver l’ambiguïté.
4. **Au retour**, enregistrer la mesure et réviser les seules dépendances concernées. Si une paire est indiscernable sur un domaine entièrement observé, rejeter la classe déterministe testée. Si la visibilité est partielle, signaler une mesure manquante. Examiner ensuite un historique plus long ou une variable cachée testable.

| Contrôle | Réponse attendue |
| --- | --- |
| Deux premiers essais seulement | Les trois propriétés restent compatibles. Aucune préférence causale. |
| Huit essais, puis retrait du voisin | Un candidat, puis aucun dans la classe à une variable fournie. |
| Faux indice égal au voisin augmenté de 10 | Deux candidats. Pour voisin 6 et indice 17, prédictions respectives 3 et 4. Chaque résultat doit éliminer la bonne alternative. |
| Voisin masqué, observation dupliquée, futur ajouté à l’archive | Aucun fait négatif fabriqué, aucun témoin doublé, aucune modification du choix antérieur. |
| Deux indicateurs nécessaires, chacun insuffisant seul | La recherche à une variable échoue. Un couple compatible est retrouvé si le budget le permet. |
| Couleurs permutées, scène tournée, objets déplacés | Retrouver la relation et réapprendre les valeurs nécessaires. Aucune couleur ou coordonnée fixe dans la décision. |

**Critère décisif** — Le succès du tableau valide le calcul avec propriétés fournies. Le premier résultat scientifique exige une prévision nouvelle à partir des observations, puis un choix qui change lorsqu’on retire la preuve déterminante. Conserver un témoin direct à budget et connaissances égaux.

## 5. Ordre du chantier et livraisons

Chaque ligne produit un résultat relisible indépendamment. Les fichiers proposés sont créés au premier besoin. L’ordre suit les dépendances, sans estimation calendaire avant la mesure du premier lot.

| Lot | Livrable et dépendance | Condition pour poursuivre |
| --- | --- | --- |
| **00 · Référence** | Archiver le tableau, ses variantes et les prévisions du moteur courant. Repérer sur traces publiques un conflit réel avec retour lisible. Réserver avant développement une famille indépendante et figer les budgets. | La première divergence est reproductible. On sait si le défaut vient de la perception, de la règle, de l’accès ou du choix. Si aucun conflit réel n’est exploitable, garder l’essai en laboratoire. |
| **01 · Faits et relations** | Après 00, écrire `terms.ts` et `relations.ts` autour du noyau existant. Sélection, projection, jointure, groupement et contre-exemple. Ajouter des tests de domaines, d’alias et de variables répétées. | Même ensemble de réponses que le calcul exhaustif sur petits domaines. Le retrait d’une source modifie uniquement les conclusions dépendantes. |
| **02 · Mémoire** | Après 01, écrire `episodes.ts` et un adaptateur de transitions. Commencer par la lecture chronologique, ajouter l’index seulement après mesure. | Lecture indexée et chronologique identiques à chaque préfixe. Aucun accès au futur. Restauration, changement d’époque, doublon et trou dans la trace testés. |
| **03 · Induction** | Après 02, écrire `conditions.ts`. Générer les différences, chercher les ensembles minimaux, enregistrer les hypothèses concurrentes et leurs limites. | Tous les contrôles du tableau passent, puis une situation inédite est prédite sans fournir la propriété pertinente. Comparer le coût et les erreurs à la règle directe. |
| **[04 · Expérience](../diagnostics/gsr-algebra/04/README.md)** | Après 03, brancher C13, P18, P24, P26 et la valeur de l’information selon les besoins. Éprouver un premier lecteur en observation seule, puis activer une seule proposition. | Une action réellement accessible sépare les prévisions. Son ticket et son retour existent. Retirer la condition modifie le choix, sa suite ou sa validation. Une ambiguïté insoluble suspend le choix qui en dépend. |
| **[05 · Modèle exécutable](../diagnostics/gsr-algebra/05/README.md)** | Après 04, écrire `transitions.ts` pour composer deux effets puis une suite bornée. Introduire une deuxième famille, par exemple la dépendance entre plusieurs appuis et un passage documentée dans [RS-11D](../diagnostics/sic-raisonnement-symbolique/rs11d/README.md). | Les effets intermédiaires sont prédits avant exécution et contrôlés séparément. Une contradiction interrompt la suite. Les deux lecteurs utilisent le même calcul conditionnel sans branche par jeu. |
| **[06 · Généralisation et retrait](../diagnostics/gsr-algebra/06/README.md)** | Après 05, tester une famille réservée, jamais utilisée pour ajuster les règles. Retirer un doublon du chemin actif, conserver le témoin de test et le commit de retour. | Mesurer séparément transfert inédit, conservation des parcours et coût. Si le transfert échoue, documenter la limite et conserver le spécialiste utile. |
| **[06B · Suivi des objets](../diagnostics/gsr-algebra/06b/README.md)** | Comparer les silhouettes et les affectations compatibles sur des parcours identiques. | Contrôler l’identité séparément de la prévision du mouvement. Maintenir l’observation seule si les erreurs augmentent. |
| **[06C · Permanence des objets](../diagnostics/gsr-algebra/06c/README.md)** | Reprendre une identité unique après une courte absence ou une transformation et isoler les déplacements discontinus. | Vérifier les reprises indépendamment des prévisions. Garder le suivi en observation seule tant que des liens restent invérifiables. |
| **[07 · Réécriture et apprentissage des procédures](../diagnostics/gsr-algebra/07/README.md)** | Après 06, seulement si des répétitions sont mesurées, représenter une suite de calculs par un arbre typé. Proposer une simplification justifiée ou une nouvelle combinaison de primitives. | Comparer les réponses, les preuves, les exceptions et le coût. Une simplification équivalente constitue une optimisation. Une procédure apprise exige en plus un problème inédit résolu sans fournir sa suite d’opérations. |
| **[07B · Entrées et conditions d’application](../diagnostics/gsr-algebra/07b/README.md)** | Choisir les arguments et les conditions d’une procédure parmi les observations disponibles avant retour. | Mesurer séparément les gains, erreurs et abstentions par famille. Retirer chaque condition et les témoins utilisés, puis recalculer. |
| **[07C · Exceptions et choix de procédure](../diagnostics/gsr-algebra/07c/README.md)** | Apprendre quand corriger une réponse, s’abstenir ou consulter une autre procédure. | Séparer les erreurs corrigées, les réponses perdues et les gains après abstention. Contrôler la dépendance à un seul jeu. |
| **[GSA · La loi des cristaux](../diagnostics/gsr-algebra/universe-01/README.md)** | Induire une loi, la mettre à l’épreuve et planifier dans un labyrinthe révélé après le gel du modèle. | Départager deux mondes initialement indiscernables et résoudre le défi avec des commandes inédites. |

### Les trois premières contributions à préparer

1. **Référence sans modification du moteur.** Ajouter les cas reproductibles sous `tests/fixtures/gsr-algebra/`, leur énumérateur indépendant et le premier échec du moteur courant. Tester les deux suites possibles après dissociation du faux indice.
2. **Relations et rappel en lecture seule.** Construire la plus petite chaîne qui retrouve les deux épisodes contradictoires et leurs différences. Comparer le résultat au relevé manuel et aux tests de [mémoire des histoires](../../tests/sic-inner-voice-histories.test.ts) et de [preuves](../../tests/inner-voice-support.test.ts).
3. **Conditions manquantes hors décision.** Produire pour chaque hypothèse la prédiction datée, les témoins, l’objection la plus ancienne et la prochaine expérience possible. Contrôler les [transitions existantes](../../tests/v6-transition-learning.test.ts), les [affectations](../../tests/sic-joint-assignments.test.ts) et les [réfutations](../../tests/sic-inner-voice-refutations.test.ts). Aucun changement de commande à ce stade.

## 6. Intégration progressive et retour arrière

**Entrée.** Pour le premier pilote, observer le résultat de [l’évaluation native des transitions](../../src/logos-engine/v6-native-transition-domain.ts). L’évaluation des propriétés adressées y est limitée à `ACTION6`. Respecter son refus hors domaine. Les autres formes d’action passeront par un adaptateur de leurs mesures publiques. Ne pas faire passer une rotation pour un clic.

**Mémoire.** [L’autorité native](../../src/logos-engine/v6-native-authority.ts) reste propriétaire des enregistrements et des prévisions figées. Conserver les anciens formats, un index reconstructible et un identifiant de version pour les données nouvelles. Au départ, calculer hors de l’état persistant. Vérifier qu’une sauvegarde antérieure se recharge et que désactiver l’index redonne les mêmes réponses.

**Sortie.** La BCA ouvre une question. L’algèbre retourne des modèles, des prévisions et des raisons de suspendre. Inner Voice compare ces prévisions. Le lecteur formule une proposition pour l’arbitrage actuel. Seul le chemin natif existant peut engager une commande. Les hypothèses spéculatives restent séparées des faits confirmés.

| Étape de migration | Ce que l’algèbre peut changer | Critère de retour |
| --- | --- | --- |
| Hors ligne | Un rapport sur archives | Une entrée ne peut pas être reconstruite sans regarder le futur. |
| Observation en partie | Un journal de comparaison séparé, suivant le précédent de [RelationEngine](../../src/sic/relation-engine.ts) | Une décision, un ordre, un ticket ou une empreinte protégée change. |
| Activation ciblée | Une proposition pour une classe de questions définie par ses prémisses | Une preuve manque, un budget est dépassé ou une régression apparaît. Désactiver le nouveau chemin et recalculer selon le contrat antérieur, en respectant les réfutations acquises. |
| Remplacement | Un calcul commun qualifié sur deux usages | Si le défaut réapparaît, revenir au dernier commit validé et ajouter le contre-exemple au banc. |

Piloter la migration par une option de développement indépendante des modes de jeu. Aucun identifiant de jeu, niveau, couleur absolue, trajet témoin ou coordonnée fixe ne sélectionne l’algorithme. Ne jamais lancer deux séries d’actions pour comparer deux raisonnements sur une même décision.

## 7. Tableau de validation avant adoption

| Question | Mesure et règle de décision |
| --- | --- |
| Le calcul est-il correct ? | Zéro désaccord inexpliqué avec l’énumération exhaustive sur le domaine fini convenu. Séparer réponses valides, inconnu, contradiction et recherche interrompue. |
| La prévision précède-t-elle le résultat ? | Compter prévisions vérifiables, correctes, contredites, abstentions et retours illisibles. Figer les prédictions avant l’action. Distinguer la première commande d’un plan des reconstructions rétrospectives. |
| Le calcul est-il utilisé ? | Retirer la preuve à situation identique. Documenter séparément le changement du lecteur, celui du gagnant de l’arbitrage, le ticket exécuté et l’effet physique. |
| Le transfert est-il réel ? | Depuis le niveau 1, vérifier le premier réemploi utile, deux scénarios de transfert distincts, une ambiguïté et une contradiction. Réserver en plus une famille indépendante avant adaptation. Une rotation de l’image reste une variante de présentation. |
| La continuité est-elle préservée ? | Conserver les préfixes justifiés de 16 commandes au plus, les gardes et la clôture à la première contradiction. Comparer les séries exécutées, les poussées et les préparations de transfert. Lancer `npm run typecheck` et `npm run test:sic-continuity` avant intégration du moteur. Respecter [les contrôles du dépôt](../../AGENTS.md) pour les campagnes strictes. |
| Le coût reste-t-il acceptable ? | Avant activation, fixer sur la référence les plafonds de temps par décision, de mémoire et de recherche. Relever médiane, 95e centile, mémoire maximale, épisodes consultés, hypothèses et branches. Borner par nombre d’opérations pour les rejeux. Dépasser le budget suspend la recherche. |
| L’explication est-elle exploitable ? | Relier chaque conclusion aux faits employés selon le [contrat de représentation commun](sic-compositional-language-program.md). Évaluer séparément la génération des phrases du Resolution Summary. Une phrase préécrite ou interpolée ne valide pas cette capacité. |

**Premier point de décision.** À la sortie du lot 03, examiner les échecs avant d’élargir la bibliothèque. Si la propriété utile n’a jamais été perçue, travailler la représentation. Si elle est visible mais introuvable dans les épisodes, travailler le rappel. Si le calcul l’identifie et qu’aucune action ne départage les modèles, travailler l’expérimentation. La prochaine brique se choisit à partir de cette distinction.
