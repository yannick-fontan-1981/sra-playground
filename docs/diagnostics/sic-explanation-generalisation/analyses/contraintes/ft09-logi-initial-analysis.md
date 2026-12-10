# Première analyse de composition : FT09 L6 et LOGI L5

## Verdict et périmètre

**Cette paire est utile pour analyser les conditions d'une généralisation ; elle ne constitue pas une paire de transfert déjà qualifiée.** Les deux sous-épisodes mettent plusieurs obligations en relation avec des commandes partagées. Ils rendent observable pourquoi une action sans amélioration immédiate peut servir une construction commune. Leur différence essentielle est déjà identifiable : FT09 exécute une combinaison exacte d'effets confirmés ; LOGI recherche expérimentalement une configuration prometteuse et la révise après chaque retour.

La factorisation défendable porte d'abord sur la description des obligations, des dépendances, des hypothèses et des retours attendus. Elle ne consiste pas à appliquer indistinctement le même solveur aux deux jeux. CLRS n'a pas été retenu : la superposition de composantes de couleur par OU et le placement de silhouettes ne sont pas la composition de bascules par XOR de FT09.

Analyse du code au commit **`6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`**. Aucun moteur modifié, aucun rejeu général, aucun SS10–SS25 consulté. Les preuves natives conservées ont leurs propres versions : LOGI F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` ; FT09 G `81e97572a31cb2b1592d21ab0f71e86de0d32066` ; fixture publique FT09 `c570fb3a5caaaf46a426182c676dadf97d4abff4`. Ces trois captures indiquent `sourceDirty: false`.

## 1. Les producteurs effectivement concernés

Le [reçu natif LOGI F](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/LOGI.json) attribue les 30 actions des six niveaux à `sic_display_coupling`. Les sept actions de L1–L3 relèvent de `test_aligned_switch` (1), `vary_coupled_switches` (1), puis `recheck_scored_switch_spacing` (5). Les 23 actions de L4–L6 utilisent la branche P05/cascade. On ne doit donc pas attribuer toutes les victoires LOGI à une même analyse explicite du circuit. Le transfert d'espacement est une voie réellement observée, sans que cela prouve l'absence de tout raisonnement global.

Nous retenons **L5**, où les trois terminaux participent explicitement à la même évaluation. [display-coupling.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/display-coupling.ts) délègue à `measureLogicCascade`, `readCascade` et `chooseCascade`. FT09 L6 relève de `sic_reconcile_observed_fields`, via [window-relation.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/window-relation.ts) et [binary-field-effects.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/binary-field-effects.ts).

## 2. FT09 L6 : réparer un système, en acceptant une dégradation locale

Les pixels décrivent des petites consignes avec ancre et relations d'égalité/différence, ainsi que des cases à deux valeurs. Une marque suggère que cliquer une case inverse aussi sa voisine supérieure lorsqu'il s'agit d'une autre case commandable. Les consignes et l'extérieur du champ restent protégés.

Le code courant reconstruit **22 commandes, 22 contraintes** depuis les retours publics conservés. Il résout les empreintes par élimination sur GF(2) : un clic est une variable binaire, les effets qui se recouvrent se composent par parité. Au début de L6, la solution calculée est unique dans ce modèle : **13 clics, zéro dimension libre**. C'est une projection conditionnelle tant que l'empreinte n'est pas confirmée.

| Action native | Avant → après : contraintes non satisfaites | Rôle causal vérifiable |
|---|---:|---|
| 63 | 12 → 12 | Essai de l'empreinte : satisfait la case choisie, dégrade temporairement sa voisine. |
| 64 | 12 → 11 | Premier clic du préfixe de réparation de 12 actions, autorisé par le retour de 63. |
| 66 | 10 → 10 | Même compensation locale : un clic ultérieur rétablit la voisine sans annuler la nouvelle correspondance. |
| 71 | 3 → 3 | Gain immédiat nul, mais suppression de ce clic dans la combinaison laisse deux obligations non satisfaites. |
| 72 | 3 → 3 | Même structure ; la restauration est prévue au bord supérieur. |
| 75 | 1 → 0 | Dernière restauration ; retour public et progression officielle vérifient l'achèvement. |

Le script ciblé a vérifié les **13 retours de L6** avec le code courant : hashes avant/après identiques à la preuve G, empreintes attendues présentes, autres pixels du champ préservés et solutions recalculées satisfaisant toutes les contraintes. Il ne s'agit pas d'une nouvelle exécution native. La comparaison recalculée à chaque scène par ce script ne doit pas être confondue avec le préfixe de 12 actions effectivement engagé après 63.

Le verrou est concret : `before` vérifie les valeurs et références nécessaires ; `after` compare toute l'empreinte et interrompt le préfixe si elle est contredite. Le retour confirmé conserve sa référence d'observation. [La preuve G](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-source-proof.json.gz) distingue correctement l'essai 63 des réparations suivantes.

## 3. LOGI L5 : combiner les contraintes sous incertitude, puis réviser

Le moteur de développement archivé dans [custom-games.zip](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/public/python/custom-games.zip), membres `custom_games/engines/logic_circuit.py` et `custom_games/games/logic_circuit/levels/L05.json`, définit cinq interrupteurs et trois sorties :

- A : nombre impair d'entrées actives parmi `i0, i1, i3` ;
- B : exactement une entrée active parmi `i1, i2, i3` ;
- C : `i0` et `i4` actifs ensemble.

L'objectif est **A ET B ET C sous une seule affectation des cinq interrupteurs**. L'énumération analytique des 32 configurations donne une solution unique : `(i0,i1,i2,i3,i4) = (1,0,1,0,1)`. Cette connaissance provient de l'analyse privilégiée du moteur par l'analyste, pas du savoir présumé de l'agent.

| Action native | Interrupteur | Configuration, ordre i0…i4 | Sorties A B C | Observation utile |
|---|---|---|---|---|
| État initial | — | 00000 | 000 | Aucun terminal actif. |
| 17 | i2 | 00100 | 010 | B s'active. |
| 18 | i4 | 00101 | 010 | Aucun gain terminal immédiat. |
| 19 | i3 | 00111 | 100 | A s'active, B s'éteint : interaction entre obligations. |
| 20 | i0 | 10111 | 001 | C s'active, A s'éteint. |
| 21 | i3 | 10101 | 111 | A et B s'activent ensemble ; C reste actif. |

Un contrôle fonctionnel limité a reconstruit ces six images avec le moteur de développement. **Seuls leurs pixels ont été passés aux fonctions courantes d'observation et de choix**. Les cinq commandes obtenues reproduisent celles du reçu F. Ce contrôle utilise une préparation privilégiée des fixtures et ne mesure pas une performance indépendante de l'agent.

Le détail du choix est particulièrement instructif. Après l'action 19, la somme des hypothèses locales compatibles des terminaux vaut 10. Le programme préfère provisoirement la configuration entière `19` à quatre clics : score projeté `0,5`, coût `0,36`, score final `0,14`. La vraie solution `21`, à deux clics, vaut alors `0,1374456564`. Il exécute un seul clic préparatoire. Le retour de l'action 20 réduit cette somme à 5 et fait choisir `21` à un clic, score `1`.

Cela prouve une **révision du but provisoire après expérience**, pas l'exécution d'un plan exact déjà connu. Les valeurs 10 et 5 comptent des modèles locaux additionnés, pas des théories globales cohérentes. Les scores utilisent des marginales indépendantes et ne sont pas des probabilités de succès calibrées. [logic-cascade.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/logic-cascade.ts) évalue tous les terminaux sous la même affectation, mais conserve des incertitudes sur les dépendances et fonctions.

## 4. Correspondance structurelle et frontière de factorisation

| Élément | FT09 L6 | LOGI L5 | Élément commun possible |
|---|---|---|---|
| Variables commandables | Parité des clics sur 22 cases | État de 5 interrupteurs | Variables identifiées et domaine d'action. |
| Obligations | Égalité/différence avec une référence | Activation conjointe de trois terminaux | Prédicats avec portée et témoins. |
| Dépendances partagées | Empreintes de deux clics se recouvrant | Interrupteur alimentant plusieurs portes | Graphe commande → effets → obligations. |
| Composition | XOR d'empreintes contextuellement stables | Composition de fonctions booléennes incertaines | Contrat commun ; algèbres distinctes. |
| Étape sans gain | Nécessaire à une solution exacte retenue | Préparation/expérience d'un but estimé | Justification prospective explicite avec statut de certitude. |
| Retour | Empreinte entière vérifiée, préfixe poursuivi ou stoppé | Nouvelle lecture, hypothèses filtrées, objectif recalculé | Contrat d'observation et invalidation. |

**Contre-exemple à une généralisation trop large :** sur LOGI L5, inverser `i0` depuis `00000` change uniquement A ; inverser le même `i0` depuis `00001` change A et C. L'empreinte dépend de l'état de `i4`. Le modèle « une commande = une empreinte XOR fixe » serait faux. Il faut donc conserver la condition relationnelle de contexte, ou refuser ce modèle.

La factorisation agirait précisément entre les mesures spécialisées et les appels `solveBinaryField`/`chooseCascade` : représentation commune des variables, facteurs, obligations, preuves, alternatives et incertitudes ; sélection d'un backend exact lorsque les lois sont confirmées, ou d'un backend expérimental lorsque plusieurs modèles restent compatibles. Les connecteurs visuels, solveurs et critères d'arrêt gardent leurs contraintes propres. Une victoire LOGI avec plusieurs modèles encore compatibles ne suffit pas à certifier une compréhension complète.

## 5. Ce qu'une explication fidèle doit rendre disponible

Pour FT09 : obligation de la case, source et transformation qui la justifient ; empreinte suggérée puis observée ; obligation temporairement dégradée ; clic qui la restaurera ; obligations préservées ; nécessité du clic dans la combinaison retenue ; référence du retour qui autorise la suite. Beaucoup de ces faits existent déjà dans `binary`, `correspondences`, `tradeoffs` et `effectEvidence`.

Pour LOGI : liste des terminaux exigés simultanément ; commandes réellement partagées ; modèles locaux encore compatibles et observations qui les éliminent ; configuration globale visée, chemin préparatoire et coût ; sorties prévues avec désaccords entre modèles ; constat du retour ; raison du changement de cible. La construction actuelle [cascadeChoice](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/choice-visual-rationales.ts) conserve surtout scores, comptages, distance et classement. Elle n'expose pas ce graphe causal ni les modèles éliminés. On ne doit pas remplacer ce manque par les véritables portes lues dans le moteur du jeu.

**On peut donc avancer maintenant sur les analyses et le modèle structuré, avant que toutes les phrases soient mûres.** La prose doit devenir une projection contrôlable de ces faits. L'extraction automatique de principes à partir de la prose seule doit attendre que conditions, dépendances et statut de connaissance soient représentés et vérifiés.

## 6. Premiers travaux et expériences discriminantes

1. Définir un enregistrement d'explication commun comportant obligations, variables partagées, modèle, statut de preuve, expérience choisie, prédiction, retour et révision. Aligner à la main ces deux sous-épisodes avant toute extraction automatique.
2. Conserver deux modes explicites : réparation exacte confirmée et exploration révisable. Exiger un témoin expérimental avant de transférer un modèle d'empreinte fixe.
3. Construire des jeux positifs dont le graphe de dépendances et l'algèbre restent identiques malgré une autre présentation, puis des contre-exemples graphiquement semblables où une dépendance contextuelle change. Le succès sur les premiers et le refus/réapprentissage sur les seconds mesurent réellement la frontière.
4. Empêcher les raccourcis par permutation des commandes, modification du câblage, objectifs concurrents, étapes neutres et budgets distinguant exploration guidée et énumération aveugle. Les 32 configurations du seul LOGI L5 ne suffisent pas à établir une généralité.
5. Classer les échecs d'expérimentation : aucun test discriminant proposé ; test non réalisable ; effet non observable ; résultat mal attribué ; modèle incapable de représenter la dépendance ; coût de préparation sous-estimé. Le classement actuel par activation attendue ne remplace pas un critère explicite de pouvoir discriminant.

## Vérifications reproductibles et données

Le répertoire d'analyse contient `analysis-evidence.json` (provenance, commandes, choix, compteurs, empreintes et hashes des sources), `measure-logi-l5.py`, `check-logi-l5.ts` et `check-ft09-l6.ts`. Les scripts locaux utilisent les sources mises en cache au commit indiqué. Commandes exécutées : `python measure-logi-l5.py`, `node check-logi-l5.ts`, `node check-ft09-l6.ts`, puis `node --test tests/sic-logic-terminals.test.ts tests/sic-binary-field-effects.test.ts` : **5 tests ciblés réussis, 0 échec**. Aucune validation native d'un nouveau moteur ni d'un transfert nouveau n'est revendiquée.
