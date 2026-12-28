# Observer une réaction à une commande, M77 à M89

À la fin de [M76](observer-methods.md), une tentative de déplacement latéral laisse un cas ouvert sur SS03. La méthode cherchait à voir un motif se déplacer. GSA peut désormais chercher quelle partie du motif répond à la commande et concevoir un essai pour réfuter cette relation. Si la réponse quitte le point de mesure, il peut aussi rechercher où lire la suite.

## Résultat avec mémoire persistante

Le [rejeu M89](M89.json) repart du journal propre à chaque méthode au début de chaque série, puis conserve les apprentissages et suspensions de l'observateur entre les décisions. Chaque colonne donne les localisations correctes et le nombre de gestes, première commande comprise. La préparation est exclue.

| Série | Décisions | M76 | Réaction sur place, M78 | Avec déplacement, M81 |
| --- | ---: | ---: | ---: | ---: |
| [M83](M83-pool.json) | 134 | 133 en 401 | 134 en 404 | 134 en 404 |
| [M86](M86-pool.json) | 295 | 291 en 881 | 295 en 893 | 295 en 893 |
| [M87](M87-pool.json), voisinage ciblé | 18 | 12 en 48 | 12 en 53 | 18 en 59 |
| Total | 447 | 436 en 1 330 | 441 en 1 350 | 447 en 1 356 |

Aucune localisation erronée dans ces trois conditions. Les 11 gains coûtent 26 gestes au total. Les 447 images de décision sont distinctes et plusieurs proviennent de préparations communes. Le contrôleur retrouve les commandes, les statuts et les positions du banc sur 1 341 parcours. Son journal est identique à celui du banc après chaque série et reste identique après rechargement. Le juge natif contrôle la position hors du raisonnement de l'agent. L'indicateur porte sur la localisation, sans mesurer la résolution de niveaux.

## M77 à M80 — que manque-t-il à l'observation ?

Le [laboratoire](../../scripts/meta/response-learning.mjs) extrait des journaux M68, M72 et M75 les décisions où deux stratégies ont échoué. La sélection utilise les statuts publics de la tentative latérale et du suivi. Sur le premier cas, après la préparation `241444444444`, le geste 4 fournit un centre possible. Le geste 1 laisse ce centre identique et deux des huit échantillons périphériques échangent leurs valeurs.

1. Le [générateur](../../src/gsa/response-program.mjs) énumère les affectations possibles des gestes aux points du motif dans un repère relatif. Il conserve deux permutations compatibles et trois explications concurrentes, une réponse fixe, une alternance temporelle et une bascule à chaque changement de commande.
2. GSA prédit les lectures pour chaque geste disponible. Il privilégie le geste qui sépare le plus de paires d'hypothèses. En cas d'égalité, l'ordre des rôles départage les choix. La première séquence `412` invalide les cinq prédictions sur place. GSA enregistre ce choix infructueux et le laboratoire rétablit le départ, vérifié par l'empreinte de l'image.
3. GSA propose alors `41331`. Il observe un troisième état, vérifie la stabilité à commande répétée, puis retrouve la réaction précédente. Une permutation subsiste. [M77](M77.json) la garde à l'essai. [M78](M78.json) exige une autre source, obtenue avec `23113`, avant adoption. Rejouer la première preuve ne suffit pas.
4. Le [contrôleur](../../src/gsa/response-episode.mjs) exige ces contrôles même après adoption. Il renonce notamment si un second site réagit de la même façon sous une autre palette, si le point de départ change pendant la vérification ou si le budget est insuffisant. La recherche ajoute au plus trois gestes après la première observation latérale.

[M79](M79.json) retrouve les quatre localisations des archives en 20 gestes contre zéro en 8. Ces cas ont servi à la recherche. Sur 127 nouvelles décisions, [M80](M80.json) passe de 122 à 124 en 383 gestes contre 376. Trois restent ouvertes, dont une où la prévision sur place est réfutée.

## M81 et M82 — déplacer le point de mesure

Les trois échecs proviennent d'une même préparation de SS03 au niveau 2, `141311144243`, avec trois commandes initiales différentes. Le [module de recherche spatiale](../../src/gsa/response-registration.mjs) combine trois directions de référence, quatre rotations et deux ensembles de points à comparer. Il examine le voisinage uniquement après l'échec du premier suivi ou d'une prévision sur place. Une réponse encore présente sur place ou plusieurs destinations compatibles avec le masque choisi empêchent la conclusion.

[M81](M81.json) réduit les 24 règles à six puis deux. Les deux dernières placent la lecture dans la direction de la commande courante. Elles diffèrent sur le masque. L'ordre de préférence retient la comparaison complète des neuf points à l'aller. Les observations ne tranchent pas cette égalité. Le moteur exige ensuite un transport cohérent avec la commande, un retour isolé selon C17 et la réponse prédite au retour sur les points appris. La troisième commande vérifie la règle sans ajouter de preuve à l'apprentissage. [M82](M82.json) retrouve les trois positions sur cette préparation. La généralisation de ce déplacement reste à établir hors du voisinage étudié.

## M83 à M89 — chercher des explications concurrentes

- [M83](M83.json) et [M86](M86.json) étendent des préparations antérieures sans sélectionner les résultats favorables. Les cinq gains proviennent du test sur place, sur SS03, SS13 et SS14.
- [M84](M84.json) fait construire un autre ordre de contrôle par simulation. GSA répète d'abord la sonde au lieu de répéter ensuite le geste opposé à l'avance initiale. Les deux séquences fonctionnent sur les cinq cas. [M85](M85.json) fournit les images enregistrées sans les adapter aux commandes. Le film conforme reste accepté. Les dix films croisés sont réfutés. Une imitation qui produirait les mêmes observations pour toutes les interventions resterait indiscernable.
- [M87](M87.json) modifie la préparation de M81. Sur 246 variantes, 46 états examinés et 145 essais, 18 décisions issues de huit états sont admissibles. Avec mémoire réinitialisée et observateur figé, M76 en trouve 3 et M81 en trouve 18. Les 15 gains concernent cinq états proches. En mémoire persistante, M76 suspend le suivi après échec et atteint déjà 12 sur 18. Le gain mesuré dans M89 est donc de six.
- [M88](M88.json) conserve la stratégie choisie et inverse la sonde latérale quand elle est utilisée. Cette substitution donne 133, 290 et 3 localisations. Garder la réponse sur place seule donne 134, 295 et 3. Le déplacement du point de lecture explique les gains dans le voisinage ciblé.

## Portée et reprise

Le concepteur fournit les primitives de permutation et de déplacement, les hypothèses concurrentes, les conditions de déclenchement et de validation, le budget et les moyens de reprise. GSA cherche les affectations, classe les interventions, confronte les prévisions aux observations et reconstruit les règles à partir de ses témoins. L'apprentissage des nouvelles règles utilise le laboratoire avec reprise. Le mode expérimental du contrôleur réemploie le journal, contrôle les prévisions en situation et conserve l'évolution de l'observateur antérieur. Les autres modes restent inchangés.

~~~js
import {controller} from './src/gsa/controller.mjs';
import journal from './docs/meta/M81-checkpoint.json' with {type:'json'};
const agent=controller(true,true,true,true,'investigate-responses',undefined,journal);
// Après un épisode, séparer les situations tout en conservant le journal.
agent.boundary();
const reprise=agent.methodCheckpoint();
~~~

Reproduction sous Node 24 depuis la racine avec les séries enregistrées. Pour reconstruire les préparations, exécuter aussi `node scripts/meta/observation-extensions.mjs N` avant chaque évaluation N parmi 80, 83 et 86, puis `node scripts/meta/response-neighbours.mjs` avant M87.

~~~sh
node scripts/meta/response-learning.mjs --learn-responses
node scripts/meta/response-tests.mjs --archive-responses
node scripts/meta/response-tests.mjs --response-pool 80
node scripts/meta/response-registration.mjs
node scripts/meta/response-tests.mjs --response-pool 83
node scripts/meta/response-tests.mjs --response-pool 86
node scripts/meta/response-counterfactual.mjs
node scripts/meta/response-tests.mjs --response-pool 87
node scripts/meta/response-substitution.mjs
node scripts/meta/response-continuity.mjs
node --test tests/meta/*.test.mjs
node scripts/meta/audit-methods.mjs
~~~

Pour M90, chercher une autre famille de situations où la règle de déplacement peut être réfutée. Mesurer séparément les occasions de la déclencher, les erreurs, les abstentions et le coût en gestes. Maintenir les réserves SS24 et HDDM niveau 8.
