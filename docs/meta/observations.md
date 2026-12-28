# M49 à M62 — Quand les observations ne suffisent plus

**GSA a trouvé deux situations dont les dix prédicats et les 96 mesures supplémentaires concordaient, malgré des résultats différents.** Il a demandé à revoir les écrans, déplacé les points de mesure, puis révisé la condition d’emploi d’un nouvel indice après une perte sur SS03.

Sur les 45 derniers départs ciblés, la révision apporte une localisation correcte supplémentaire au prix d’un geste. Le [journal M61](M61-checkpoint.json) permet de rejouer le mode expérimental. Le [contrôle M62](M62.json) isole la contribution du point de mesure.

## M49 à M51 — Repérer une description ambiguë

Les 13 interventions de M47 sont rejouées en conservant le même état initial et les mêmes méthodes. Le [laboratoire](../../src/gsa/observation-lab.mjs) compare les résultats publics du même test pour des descriptions identiques. Il ne connaît ni la position réelle, ni le nom du jeu, ni le niveau. Une absence de vérification ne prouve pas l’immobilité.

[Onze paires](M49.json) opposent une vérification à un échec avec les dix mêmes prédicats. Elles partagent un même échec de SS13 niveau 1. L’échec du niveau 6 a une description distincte. Le moteur ne compte pas ces onze paires comme onze réplications indépendantes.

Le concepteur fournit deux expériences possibles. La première vérifie un déplacement transversal et son retour. La seconde [répète le déplacement initial](../../src/gsa/observation-episode.mjs) et vérifie qu’un motif distinct occupe la place libérée. L’inverse doit ensuite réorienter le motif de tête tandis que le second reste en place. L’immobilité seule ne suffit pas. Sur ces 13 cas, la seconde méthode récupère deux localisations mais en perd trois si elle est systématique.

GSA déclenche alors la [recherche d’indices](../../src/gsa/observation-space.mjs). Seize voisinages sont définis par rapport au transport et à la commande transversale proposée. Les six mesures par voisinage portent sur l’uniformité, le centre, les couleurs partagées, la disposition relative, la fréquence du centre dans l’image et le changement depuis l’image précédente. Le laboratoire examine les deux polarités et des disjonctions de deux conditions. Une mesure indisponible ne vote pas.

[Vingt combinaisons](M50.json) couvrent les deux récupérations. Parmi les [22 occasions après quatre gestes](M51-pool.json), GSA privilégie les désaccords. Les deux premiers tests changent son choix. Le troisième confirme un indice sur un nouvel écran. Une disjonction ne valide que la condition qui a effectivement fait basculer la décision. Les [essais successifs](M51.json) obtiennent 19 localisations contre 18 pour la méthode transversale.

## M52 à M55 — Distinguer apprentissage et transfert

| Série | M48 | Choix testé | Interprétation |
|---|---:|---:|---|
| [35 observations déjà examinées](M52.json) | 29 | 31 | Relecture après apprentissage |
| [44 nouveaux départs après cinq gestes](M54.json) | 40 | 40 | M51 figé, deux interventions sans gain |
| Mêmes 44 départs, indices provisoires inclus | 40 | 41 | Essai exploratoire |

Les [contrôles M53](M53.json) et M54 vérifient chacun 12 parcours dans le contrôleur complet. Les décisions sont comparées avant toute nouvelle assimilation. Les départs sont sélectionnés parmi les occasions où les deux stratégies peuvent être testées. Ils appartiennent à SS03, SS13 et SS14.

Après ouverture des résultats, GSA réexamine les contre-exemples. Parmi [621 paires de résultats discordants](M55.json) de même description initiale, une seule reste identique sur toutes les mesures ajoutées. Sur SS13 niveau 1, les préparations 44332 et 24231 suivies de la commande 2 donnent toutes deux un déplacement transversal vérifiable. Le retour n’est confirmé que dans le premier cas.

## M56 à M59 — Changer les points d’observation

Ce désaccord déclenche une nouvelle visite des 79 observations publiques. Le [mécanisme de raffinement](../../src/gsa/observation-focus.mjs) compare le centre d’un motif aux huit points périphériques de chaque zone. Il demande les mesures avant la commande discutée. Sur 128 points, il garde ceux qui distinguent la paire, puis essaie chaque point seul ou avec une condition déjà observable. Les comparaisons utilisent des égalités de couleurs et des distances relatives. Les empreintes servent au contrôle des reprises.

[M56](M56.json) retient un coin du voisin situé à l’opposé du test transversal. Le coin diffère du centre et la zone doit être restée stable. Deux points sont à égalité. GSA a reçu la possibilité de mesurer des coins, de combiner deux observations et de tester la nouvelle procédure. L’emplacement, la polarité, le choix de la condition et sa révision viennent des expériences.

Les [67 nouvelles occasions](M57.json) prolongent les préparations de M54. Les empreintes de décision déjà comptées sont exclues. Le total reste de 63 localisations correctes dans chaque version. Ce résultat masque une récupération sur SS13 et une perte sur SS03. GSA [retire la règle](M58.json). Les trois succès suivants des deux méthodes ne rétablissent pas son autorisation.

Le [réexamen M59](M59.json) conserve le coin et remplace la stabilité temporelle par une différence de disposition avec le motif de la case d’origine. La version révisée commence sans confirmation. La perte antérieure disparaît au rejeu. Six variantes restent à égalité sur les observations déjà acquises.

## M60 à M62 — Confirmer puis masquer l’indice

Les [45 occasions suivantes](M60.json) proviennent de 1 156 tentatives sur 289 préparations prolongeant les départs de M57. Il y a 26 préparations de huit gestes et 19 de neuf gestes dans le groupe retenu. L’empreinte au moment du choix doit être distincte. Les scores mesurent les gestes après préparation.

| Condition | Localisations correctes | Fausses | Indéterminées | Gestes |
|---|---:|---:|---:|---:|
| M48 ou retrait de la révision | 40 | 0 | 5 | 132 |
| Nouvelle procédure systématique | 34 | 0 | 11 | 124 |
| Révision M59 en essai | 41 | 0 | 4 | 133 |
| Point retenu masqué | 40 | 0 | 5 | 132 |
| Autre point du même motif masqué | 41 | 0 | 4 | 133 |

Cinq actions initiales de vérification changent. Sur SS03 niveau 1 après 241444444, M48 essaie 4 puis 1 et laisse la localisation ouverte. La révision essaie 4, 4 puis 3. La rotation confirme la localisation. Les quatre autres interventions conservent une localisation correcte. La cinquième comparaison apporte la première récupération et [autorise la nouvelle règle](M61.json). Le contrôleur rechargé reproduit les 18 parcours contrôlés sur les interventions et les cas ouverts. Les six variantes divergent encore sur un autre écran. L’indice retenu ne constitue pas une explication unique.

[M62](M62.json) masque une mesure uniquement dans le raisonnement, avec les mêmes écrans pour la vérification et le juge. Le gain disparaît quand le coin retenu est masqué. Au retour sur les deux échecs de M47, la localisation est récupérée sur SS13 niveau 1 et demeure ouverte au niveau 6.

Ces séries restent ciblées, avec des départs apparentés et une seule récupération nouvelle dans la dernière série. Elles ne mesurent ni le taux de victoire ni une généralisation à tous les jeux. Les gestes de préparation, le coût de recherche et les remises à zéro s’ajoutent au coût d’exploitation. Les niveaux 8 de SS24 et HDDM restent disponibles pour un test ultérieur.

## Reprise et reproduction

~~~js
import {controller} from './src/gsa/controller.mjs';
import {ObservationLab} from './src/gsa/observation-lab.mjs';
import snapshot from './docs/meta/M61-checkpoint.json' with {type:'json'};

const agent = controller(true, true, true, true, 'investigate-observations', undefined, snapshot);
agent.boundary();
const lab = new ObservationLab(agent.methodCheckpoint().observations);
console.log(lab.state(), lab.focus());
~~~

Le premier état concerne les prédicats grossiers. Le second concerne le raffinement. Les observations d’activation sont dans la trace du principe. Le laboratoire peut choisir une occasion, comparer deux parcours publics et demander une relecture via expand. Le banc fournit les réinitialisations et les observations vérifiables. En exécution isolée, un échec de la procédure apprise suspend son emploi. L’apprentissage par comparaison exige des reprises appariées.

Depuis la racine sous Node 24, avec les preuves des cycles précédents

~~~sh
node scripts/meta/observations.mjs --observe
node scripts/meta/observation-pool.mjs 4
node scripts/meta/observation-challenge.mjs --challenge
node scripts/meta/observation-controls.mjs --controls-observations
node scripts/meta/observation-pool.mjs 5
node scripts/meta/observation-controls.mjs --held-observations
node scripts/meta/observation-residuals.mjs
node scripts/meta/observation-focus.mjs
node scripts/meta/observation-extensions.mjs
node scripts/meta/observation-verification.mjs
node scripts/meta/observation-revision.mjs
node scripts/meta/observation-extensions.mjs --extend-again
node scripts/meta/observation-verification.mjs --revised-observations
node scripts/meta/observation-ablation.mjs
node --test tests/meta/*.test.mjs
node scripts/meta/audit-methods.mjs
~~~
