# GSA — Réviser les critères de choix et de composition, M41 à M48

**GSA a révisé un critère qu’il venait lui-même d’adopter.** Une première politique privilégie la condition la plus courte qui évite une perte de vérification. Sur un nouvel écran, elle fait réussir une expérience en trois gestes alors que deux suffisent. GSA suspend cette politique, compare plusieurs façons de sélectionner les conditions et exige trois nouvelles confirmations avant de réutiliser une combinaison plus restrictive.

Cette capacité est expérimentale et concerne le choix entre retour inverse et vérification transversale. Le [journal réutilisable](M48-checkpoint.json) contient les observations publiques, les essais contradictoires et les deux exceptions. Le moteur recalcule le choix à la lecture.

## M41 et M42 — Faire varier le jugement

Point de départ choisi pour l’expérience, le principe adopté en M33 avant les corrections de M37. M40 reste un témoin indépendant. GSA reçoit les empreintes et les dix prédicats déjà observables avant l’action dans les 35 occasions M36. Il choisit ses comparaisons d’après les désaccords et la nouveauté. Le banc d’essai sait réinitialiser le jeu. La position cachée, le niveau, le nom du jeu et le score du juge ne participent pas à la sélection.

Les trois premières comparaisons donnent des résultats différents.

| Situation | Retour direct | Expérience transversale | Fait retenu |
|---|---|---|---|
| SS16 niveau 5 | Preuve en 2 gestes | Preuve en 3 | Surcoût |
| HDL2 niveau 6 | Preuve en 3 | Vérification absente en 2 | Perte de preuve |
| SS13 niveau 1 | Preuve en 4 | Preuve en 3 | Économie à préserver |

Le [moteur de sélection](../../src/gsa/criterion-search.mjs) construit les sous-ensembles d’objections observées et les associe à trois façons de composer les conditions. Il peut limiter la recherche aux conditions les plus courtes, exiger leur accord ou les spécialiser avec un autre prédicat. Le principe d’origine doit rester compatible avec les réparations démontrées. Un critère est insuffisant si une substitution autorisée réintroduit un dommage ou si le choix fait perdre une économie observée.

[Douze politiques](M41.json) sont examinées sur les mêmes contrastes. La sélection retient les deux objections et rouvre les compositions à deux conditions. GSA choisit une zone non uniforme sans couleur commune avec le corps transporté. Les autres possibilités restent examinables. [Trois essais prospectifs](M42.json) sur d’autres empreintes confirment les trois effets. Chacun exécute le candidat avant les deux contrôles. Les empreintes différentes peuvent partager une même configuration de prédicats. Ces confirmations ne représentent donc pas trois familles indépendantes.

## M43 — Modifier l’ordre des rencontres

Dans [cette autre expérience](M43.json), le banc retarde SS16. Sur HDL2 et SS13, le choix le plus simple qui conserve la preuve est un centre unique. Il est adopté après quatre comparaisons. Le cinquième départ, sur SS16, montre le geste inutile. Le laboratoire met le choix en quarantaine, réexamine ses critères et exige de nouveaux exemples de perte, de surcoût et d’économie. La dernière confirmation arrive sur SS03 au niveau 2. Les deux ordres aboutissent à la même règle.

M42 a nécessité 15 exécutions et 42 gestes après préparation des départs, M43 en a nécessité 28 et 75. Ce coût d’acquisition est distinct des gestes économisés en réutilisation. Les deux expériences repartent de M33, leurs journaux ne sont pas additionnés.

## M44 à M46 — Retirer, substituer et départager

[Rejeux natifs des 35 départs](M44.json), avec méthodes et état initial identiques. Ce groupe inclut les départs de découverte.

| Choix | Localisations correctes | Gestes |
|---|---:|---:|
| Retour direct | 35 | 92 |
| M33 figé | 33 | 91 |
| Éviter uniquement la perte de preuve, condition simple | 35 | 93 |
| Deux objections, conditions simples seules | 35 | 92 |
| Composition élargie sans objections | 33 | 91 |
| Deux objections et spécialisation | 35 | 89 |
| M40 | 35 | 89 |

Retirer uniquement l’objection de perte conserve ici le même premier choix, mais rend admissible un remplacement déjà contredit par HDL2. Les [78 contrôles](M45.json) du contrôleur complet reproduisent commandes, empreintes, statuts et positions sur les 9 départs concernés et les 17 départs décalés de M39, chacun en trois versions.

Cinq combinaisons passent les premières observations. En imposant chacune à tour de rôle sur les 17 départs décalés, la combinaison centre unique et support complet ne conserve que 14 localisations. Les quatre autres en conservent 17. En repartant de M42, [GSA choisit un désaccord sur SS03](M46.json), vérifie la perte et retire cette possibilité même si son premier choix fonctionnait. M39 était connu des concepteurs et une occasion y a aussi servi en M43.

## M47 et M48 — Départs nouveaux et attribution

Le [protocole figé](../../scripts/meta/criterion-novel.mjs) avant exécution énumère les 64 préparations de trois gestes sur huit couples jeu-niveau de M39 et quatre commandes initiales. Sur 2 048 essais envisagés, il exclut 1 248 départs connus, 68 répétitions, 19 points de décision connus et un point répété. Les niveaux 8 de SS24 et HDDM restent en réserve.

Sur [712 départs retenus](M47.json), chaque méthode obtient **709 localisations correctes, trois indéterminées et zéro localisation fausse**. Le retour direct consomme 1 059 gestes. M33, M40 et la version révisée en consomment chacun 1 046. Il y a 15 occasions de décision, 13 interventions et aucun désaccord entre les quatre combinaisons restantes. Ces données ne permettent ni de départager ces combinaisons ni de conclure à un progrès opérationnel par rapport à M40.

[Le contrôle M48](M48.json) distingue **11 économies avec localisation établie** de deux interruptions plus courtes. Sur SS13 aux niveaux 1 et 6, les deux voies échouent. Après suspension immédiate et reproduction de l’échec sur les mêmes empreintes, GSA restreint la suspension à ces deux écrans. Il ne conclut pas que la stratégie en est la cause. La troisième indétermination, sur HDL2 au niveau 7, précède toute décision de ce type. Le contrôleur rejoue les 13 interventions avec journal cumulatif puis depuis le point de reprise final. Les deux exceptions reprennent le chemin direct et restent indéterminées.

## Utilisation et limites

~~~js
import {controller} from './src/gsa/controller.mjs';
import {CriterionLab} from './src/gsa/criterion-lab.mjs';
import snapshot from './docs/meta/M48-checkpoint.json' with {type:'json'};

const agent = controller(true, true, true, true, 'investigate-criteria', undefined, snapshot);
agent.boundary();
const lab = new CriterionLab(agent.methodCheckpoint().criteria);
console.log(lab.state(), lab.audit(), lab.survivors());
~~~

Le [laboratoire](../../src/gsa/criterion-lab.mjs) demande les expériences avec investigate(occasions, replay) et les contrôles après échec avec auditFailure(replay). Le [banc](../../scripts/meta/criteria.mjs) fournit la remise à zéro, indispensable pour comparer les deux voies. En partie isolée, le contrôleur sait suspendre immédiatement une règle, sans présumer le résultat d’une autre action. Le mode exige un journal initial. Les modes précédents restent disponibles.

Les prédicats, les opérations de composition, les statuts de preuve, les mesures possibles et l’exigence de confirmations sont conçus manuellement. GSA sélectionne les expériences, les objections applicables, la façon de composer et les conditions concrètes. Il ne crée pas de nouvelle mesure à partir de rien. Deux écrans de SS13 peuvent partager la description disponible avec des cas de réussite. Le prochain essai devra chercher un indice préalable distinguant ces cas, puis l’éprouver sur des départs réservés.

Reproduction sous Node 24 depuis la racine, avec les journaux des cycles précédents.

~~~sh
node scripts/meta/criteria.mjs --discover
node scripts/meta/criterion-order.mjs
node scripts/meta/criterion-controls.mjs --controls
node scripts/meta/criterion-rivals.mjs
node scripts/meta/criterion-novel.mjs
node scripts/meta/criterion-attribution.mjs
node --test tests/meta/*.test.mjs
node scripts/meta/audit-methods.mjs
~~~
