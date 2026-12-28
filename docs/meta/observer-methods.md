# GSA — Concevoir une méthode d’observation, M63 à M76

**GSA a appris à décider s’il fallait regarder une deuxième zone avant d’agir.** Sur 68 départs réservés de SS03, SS13 et SS14, la méthode conditionnelle conserve 67 localisations correctes contre 62 pour M62. Elle coûte quatre gestes supplémentaires. Le dernier cas reste indéterminé. Ces résultats portent sur la localisation de l’acteur.

## Ce que GSA a construit

Le [programme retenu](M72-checkpoint.json) exécute les opérations suivantes dans un repère lié au déplacement et à la direction du test transversal envisagé.

1. Comparer les deux zones situées de part et d’autre de l’acteur sur l’axe transversal. Pour chaque zone, lire le centre et huit points périphériques. Compter les différences entre positions correspondantes.
2. Si moins de six des neuf positions diffèrent, conserver la procédure actuelle. Sinon, observer une zone sur la diagonale arrière du côté opposé à la sonde. Comparer ses neuf points à la valeur centrale de la zone située devant l’acteur.
3. Si les neuf points diffèrent de cette valeur, conserver la procédure actuelle. Sinon, répéter la translation et contrôler la réponse à la commande inverse. Une mesure manquante conserve la procédure courante.

Le [langage de mesure](../../src/gsa/observer-program.mjs) fournit les opérations élémentaires. Les zones accessibles, les instants, les comparaisons d’égalité, le comptage, le branchement et les expériences physiques possibles sont conçus manuellement. Le moteur construit les expressions, choisit leurs arguments, déduit les seuils des observations et décide si la seconde lecture vaut son coût. Aucun gagnant ni texte exécutable n’est importé depuis les fichiers de preuve.

Les seules entrées visuelles sont les images publiques avant et après la première commande, déjà connues avant le choix suivant. Le journal encode les classes d’égalité des couleurs dans un repère relatif. Le nom du jeu, le niveau, la position réelle et les scores privés restent dans le banc. Le [laboratoire](../../src/gsa/observer-method.mjs) accepte les résultats publics de deux essais au même point de décision. Changer de procédure est utile quand seule la seconde vérifie le rôle. Perdre une vérification existante disqualifie le candidat.

## M63 à M67 — Remettre en cause la méthode précédente

[M63](M63.json) réexamine 112 occasions de M57 et M60. Dans neuf cas, M62 avait déjà quitté le test transversal. Sur les 103 autres, ses deux lectures décisionnelles produisent deux groupes contradictoires. Dans l’un, six occasions de récupération côtoient 26 cas où changer ferait perdre une vérification. Dans l’autre, les nombres sont un et deux. La contradiction porte sur les mesures utilisées pour décider. D’autres pixels publics peuvent différer.

La [synthèse M64](M64.json) évalue 1 734 expressions et 974 partitions distinctes des exemples. Elle développe des lectures conditionnelles à partir des 48 premières séparations classées par concentration des récupérations et coût. Une branche de changement demande deux récupérations en apprentissage et aucune perte. Le premier programme compare les zones latérales. Son concurrent ajoute une lecture de l’image précédente. Les deux couvrent les sept récupérations de l’archive.

Le laboratoire classe les départs disponibles par désaccord entre programmes. [M65](M65.json) exécute chaque proposition avant ses deux témoins sur 37 points distincts. Les deux programmes obtiennent 37 localisations contre 34 pour la procédure antérieure. GSA retient le plus simple, avec 37 mesures contre 40. [M66](M66.json) réintègre les trois départs sans intervention possible et vérifie 40 localisations contre 37. Une mesure désigne ici une comparaison de zones, distincte d’une commande de jeu.

[M67](M67.json) contrôle 45 lectures sous renommage des couleurs, rotation du repère, permutation des deux côtés et retrait de l’image précédente. Les lectures du premier programme sont conservées. Ces transformations vérifient le capteur sur des observations archivées.

## M68 à M73 — Quand faut-il observer davantage ?

- [M68](M68.json) donne 32 localisations sur 33 pour le programme simple, 31 pour le premier programme conditionnel, 29 pour M62 et 25 en imposant la nouvelle procédure à toute occasion admissible. Chaque départ reprend le même état d’apprentissage.
- [M69](M69.json) conserve le journal d’observation entre les départs. Une expérience échoue et suspend le programme. Sans réexamen, le bilan tombe à 30. GSA demande de reproduire les deux voies. Elles échouent toutes deux sur cet écran. Le moteur restreint la suspension à son empreinte et retrouve 32 localisations. Cette vérification a nécessité deux exécutions supplémentaires de deux gestes chacune et une remise à zéro par voie. La capacité de reprise dépend du banc.
- [M70](M70.json) relance la synthèse sur 171 couples publics. Le moteur conserve la comparaison latérale, abandonne l’image précédente pour le second examen et compose la comparaison diagonale décrite plus haut.
- [M71](M71.json) compare les deux programmes sur 22 occasions supplémentaires. Ils donnent chacun 20 localisations contre 19 pour M62. Le programme conditionnel évite deux interventions sans gain, en échange de trois lectures supplémentaires. Le critère d’adoption privilégie les récupérations sans perte, puis la réduction des interventions superflues et enfin le nombre de lectures. [M72](M72.json) confirme le choix dans le contrôleur.
- [M73](M73.json) récupère les quatre cas initialement ouverts de M62 en 12 gestes contre 10. Ces quatre cas figurent dans l’apprentissage.

## M74 à M76 — Épreuves réservées

Sur les [14 premiers départs](M74.json), M62 et la méthode retenue obtiennent 14 localisations correctes. La substitution systématique en obtient 10. Le nouveau programme n’intervient jamais. Pour provoquer davantage de désaccords, le banc prolonge ensuite chaque préparation M60 par sa première commande et chacune des 16 paires de directions. Sur 2 268 essais envisagés et 567 préparations distinctes, il conserve 68 occasions admissibles dont les empreintes de décision ne figuraient pas dans les groupes précédents. Les préparations peuvent partager un historique.

| Sur les 68 occasions de M75 | Localisations correctes | Indéterminées | Gestes |
|---|---:|---:|---:|
| M62 | 62 | 6 | 199 |
| Retrait de la première mesure | 62 | 6 | 199 |
| Méthode conditionnelle | 67 | 1 | 203 |
| Substitution systématique sur le domaine admissible | 60 | 8 | 196 |

Le [retrait de la seconde mesure](M75.json) reproduit aussi les trajectoires de M62. GSA effectue 67 premières lectures, puis huit secondes lectures. Sept décisions changent. Les cinq récupérations se répartissent entre SS03, SS13 et SS14. Aucune localisation fausse n’est relevée. Les nombres de gestes excluent les préparations, les remises à zéro et le temps de calcul de la recherche.

**La distinction importante concerne la mémoire.** Après réinitialisation entre les départs, le programme simple atteint lui aussi 67 localisations. [M76](M76.json) conserve les méthodes et leur journal sur toute la série, sans fournir de remise à zéro comparative en cours de partie. Le premier changement du programme simple échoue, provoque sa suspension et ramène le total à 62. La seconde mesure évite ce changement. Le programme conditionnel reste actif et obtient 67 localisations. Les 204 parcours complets des trois versions reproduisent les commandes, les statuts, les positions et le journal du moteur d’essai.

Les résultats sont limités à trois jeux apparentés et aux points où GSA peut envisager ces procédures. Ils ne prouvent ni une victoire ni une amélioration générale. Sur SS03 niveau 1, préparation 24144444413 puis commande 1, les deux expériences disponibles restent sans conclusion. La prochaine recherche doit examiner la possibilité d’une autre intervention physique. Les niveaux 8 de SS24 et HDDM restent en réserve.

## Reprise

~~~js
import {controller} from './src/gsa/controller.mjs';
import {ObserverMethod} from './src/gsa/observer-method.mjs';
import snapshot from './docs/meta/M72-checkpoint.json' with {type:'json'};

const agent = controller(true, true, true, true, 'investigate-observers', undefined, snapshot);
agent.boundary();
const saved = agent.methodCheckpoint();
console.log(new ObserverMethod(saved.observer).state());
~~~

Le [module de synthèse](../../src/gsa/observer-study.mjs) diagnostique les conflits et propose les programmes. La fonction investigate choisit les comparaisons et requiert un banc de reprise appariée. Le contrôleur exécute le programme appris et peut le suspendre. Un nouvel apprentissage avec comparaisons passe par le laboratoire. Les décisions contiennent les expressions réellement exécutées, leurs résultats et leurs seuils.

Reproduction depuis la racine sous Node 24, avec les journaux des cycles antérieurs

~~~sh
node scripts/meta/observer-design.mjs --design
node scripts/meta/observation-extensions.mjs 65
node scripts/meta/observer-challenge.mjs --compare-methods
node scripts/meta/observer-invariance.mjs
node scripts/meta/observation-extensions.mjs 68
node scripts/meta/observer-check.mjs --check-observers --observer-held
node scripts/meta/observer-revision.mjs
node scripts/meta/observation-extensions.mjs 71
node scripts/meta/observer-transfer.mjs
node scripts/meta/observation-extensions.mjs 74
node scripts/meta/observer-final.mjs
node scripts/meta/observation-extensions.mjs 75
node scripts/meta/observer-final.mjs --siblings
node scripts/meta/observer-continuity.mjs
node --test tests/meta/*.test.mjs
node scripts/meta/audit-methods.mjs
~~~
