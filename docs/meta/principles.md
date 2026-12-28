# M33 à M40 — GSA met à l'épreuve un principe de raisonnement

**Sur 356 départs retenus dans des niveaux déjà étudiés, GSA conserve 356 localisations correctes et passe de 624 à 611 gestes d'enquête.** La première amélioration qu'il avait proposée perdait trois localisations. Il l'a retirée à la suite d'une prédiction contredite, puis a construit et vérifié une autre condition d'application.

Le résultat concerne le choix de l'expérience qui sert à identifier un corps. Les 13 gestes économisés proviennent de trois jeux apparentés. Aucune victoire ni généralisation à une nouvelle famille n'en découle. Deux autres contrôles n'ont montré aucun changement.

[Point de reprise M40](M40-checkpoint.json) · [Induction et révision](../../src/gsa/principle-lab.mjs) · [Sélection des expériences](../../src/gsa/principle-agenda.mjs) · [Décision en situation](../../src/gsa/principle-episode.mjs)

## Ce que le moteur a changé

Le principe de départ privilégie le retour par la commande inverse lorsqu'un transport visible doit être vérifié. Dans certains cas, le corps reste à destination et se réoriente. La stratégie précédente essaie alors un mouvement sur l'autre axe puis son inverse. Le moteur a observé cette suite dans ses propres réparations et a cherché quand la déplacer avant le premier essai infructueux.

|Version|Condition pour commencer directement par le test transversal|Origine|
|---|---|---|
|Référence calibrée|Aucune dans les décisions étudiées|Conception M29|
|Première révision|Les cinq points de la zone libérée ne sont pas uniformes|Induction M33|
|Après retrait|Retour à la priorité de la commande inverse|Échec d'intervention sur HDL2|
|Seconde révision|Un retour a déjà échoué avec la même lacune, le même motif transporté et la même partition de la zone libérée|Nouvelle induction M37|

La révision porte sur une stratégie empirique. Les vérifications C13 et C17 restent obligatoires dans la nouvelle séquence. Le principe ne peut pas remplacer un contrôle imposé pour vérifier un rôle existant. Il faut un budget pour les deux gestes, une commande transversale et son inverse disponibles. Si une confirmation manque, le moteur ne valide pas l'identité du corps sur la seule foi du principe.

### Frontière entre conception et apprentissage

Le concepteur fournit dix faits booléens calculés avant la commande, les deux procédures expérimentales, une grammaire de conditions à un ou deux littéraux, le critère de sélection et les règles de prudence. Les faits portent sur les égalités de couleurs, les symétries, le support visible, la multiplicité des sources et l'historique de retour. Aucune coordonnée fixe, couleur absolue, identité de jeu ou position privée n'entre dans les conditions.

GSA détermine quelle prévision a échoué, enregistre la séquence de récupération observée, engendre les conditions, cherche les contre-exemples, sélectionne les situations à éprouver dans le répertoire disponible et change l'ordre effectif des gestes. La nouvelle condition relie la mémoire contextuelle M29 au choix d'une expérience. Il n'a pas inventé la perception, les commandes ni une nouvelle logique de preuve. Aucun enseignement HID supplémentaire.

Le banc d'essai fournit les univers, les réinitialisations et les commandes d'ouverture. Le choix d'un cas à rejouer se fait dans le module GSA à partir d'empreintes et de prédicats publics. La position privée sert exclusivement à la notation externe. En situation ordinaire, le contrôleur apprend lors des occasions rencontrées. Il ne réinitialise pas lui-même le jeu pour créer ces occasions.

## M33 et M34 — Former une proposition et la mettre à l'essai

[Acquisition](M33.json) · [Contrôleur](M34.json)

La mémoire démarre vide. Une première réparation est acquise dans SS05 niveau 1. Viennent ensuite les directions d'ouverture sur SS05, SS03 et SS14 aux niveaux 1 et 2, sans préparation et après la commande 1. Sur 49 épisodes, huit situations distinctes alimentent le journal. L'empreinte est celle de l'image au moment du choix. La répétition d'une situation ne suffit pas à promouvoir une variante.

|Étape|Observation publique|Décision|
|---|---|---|
|Deux retours vérifiés sur SS05|La commande inverse peut fonctionner|Conserver des témoins positifs|
|SS03 niveau 1|Retour manqué, corps encore visible puis test transversal et retour vérifiés|55 conditions générées, 19 sans contre-exemple dans ces données|
|SS14 niveau 1|La nouvelle condition prédit le maintien du corps avant le geste. La séquence de récupération réussit|Autoriser une expérience réelle|
|SS03 niveau 2|La séquence avancée confirme le corps en trois gestes au total|Adopter à titre révisable|

Le moteur privilégie les conditions les plus courtes, puis le nombre de récupérations expliquées. L'ordre du vocabulaire départage les égalités. Deux conditions simples restaient possibles, la non-uniformité et l'unicité du centre. Cette indétermination motive la recherche de cas divergents. Le journal conserve les témoins, les prédictions, les candidats et les raisons du rejet.

M34 rejoue les épisodes porteurs de preuves avec le contrôleur complet. Sur SS13 niveau 1, la proposition initiale est la commande 2. Avec la modification, les commandes suivantes sont 3 et 4. En retirant uniquement le journal des principes, elles redeviennent 1, 3 et 4. Les deux essais vérifient la même position.

## M35 — Un contrôle sans intervention

[Protocole figé dans 7b5c1aa](M35-protocol.md) · [Registre](M35.json)

Les 25 jeux extérieurs à la série d'acquisition ont fourni 700 comparaisons, niveaux 1 à 7, après les deux commandes communes 2 et 4. Les deux versions obtiennent 689 localisations justes, 11 abstentions et 1 189 gestes. Aucune intervention ne distingue les versions. Ce résultat mesure la rareté de l'occasion dans ce protocole. Il ne valide pas l'amélioration.

## M36 à M38 — Chercher une réfutation et changer de principe

[Recensement des situations](M36.json) · [Révision en ligne et comparaisons](M37.json) · [Contrôleur et retrait ciblé](M38.json)

Sur 1 900 départs examinés, 92 reprises identiques sont écartées. Le recensement s'arrête avant de connaître le résultat de la décision étudiée. Il fournit 35 situations distinctes où les deux procédures sont disponibles et neuf où la première révision changerait le geste. GSA privilégie une description encore inexplorée, puis un désaccord entre les hypothèses et enfin une distance élevée aux descriptions déjà rencontrées.

1. Sur HDL2 niveau 6, les deux explications prédisent des suites différentes. L'essai transversal ne confirme pas le déplacement. GSA retire la première révision et enregistre le contre-exemple. Il ne déduit pas qu'un retour aurait nécessairement réussi.
2. Sur SS16 niveau 5, la commande inverse réussit malgré la non-uniformité. La nouvelle recherche examine 65 conditions, en conserve 15 admissibles et propose le critère de retour déjà manqué.
3. GSA vérifie la prévision sur SS13 sans modifier le geste. Dans HDL2 niveau 7, la condition est absente et le contrôle normal reste actif. Sur une nouvelle image de SS13, le test transversal avancé réussit. La révision est adoptée.

Le retrait agit sur les décisions suivantes. Le premier échec sur HDL2 conserve son coût dans le journal. La comparaison ci-dessous rejoue ensuite les trois versions figées sur les mêmes situations de développement.

|Version sur 35 situations|Interventions|Justes|Abstentions|Gestes|
|---|---:|---:|---:|---:|
|Référence|0|35|0|92|
|Première révision|9|33|2|91|
|Seconde révision|3|35|0|89|

M38 reproduit les cinq premières étapes de la révision avec le contrôleur, y compris après rechargement. Lorsque seule l'information sur un échec antérieur est masquée, les trois substitutions de commandes disparaissent. Les preuves de transport restent disponibles.

## M39 et M40 — Nouveaux départs et vérification du contrôleur

[Protocole figé dans 33c1df4](M39-protocol.md) · [Comparaisons et exclusions](M39.json) · [51 relectures du contrôleur](M40.json)

Le premier groupe cible huit couples jeu et niveau où une expérience était plausible. Les 15 préfixes de deux gestes et les quatre directions donnent 480 départs bruts. Les exclusions retirent 71 répétitions et 53 empreintes déjà connues. Les 356 départs conservés ne sont pas statistiquement indépendants. Les gestes de préparation communs sont exclus du coût d'enquête.

|Version|Gestes|Justes|Fausses|Abstentions|Changements de procédure|
|---|---:|---:|---:|---:|---:|
|Référence|624|356|0|0|0|
|Première révision|612|353|0|3|17|
|Seconde révision|611|356|0|0|13|

Il y a eu 19 occasions de comparaison. La seconde révision économise un geste sur 13 départs de SS03, SS13 et SS14. La première révision faisait perdre trois cas de SS03 niveau 2. Les 17 trajectoires affectées ont été rejouées dans les trois configurations du contrôleur avec la même proposition initiale. Toutes les commandes, empreintes, positions et conclusions concordent.

Dans le second groupe, les niveaux 8 réservés de SS18, SS20 et SS22 donnent 12 localisations correctes en 20 gestes dans chaque version. Aucune occasion de comparaison n'apparaît. Les niveaux 8 de SS24 et HDDM restent en réserve.

## Utiliser le principe et reproduire les essais

Le mode expérimental investigate-principles laisse les modes précédents inchangés. Le point de reprise associe la mémoire de méthodes M33 au journal révisé M37 comme dans M39. Le chargement rejoue les événements. L'état du principe est reconstruit à partir des preuves. Le journal accepte au plus 512 événements. À saturation, les expériences modificatrices s'arrêtent et la priorité de référence s'applique. Une hypothèse adoptée peut être retirée sur une nouvelle contradiction, y compris sur une image déjà rencontrée. Une interruption ou un changement de commande n'est pas une réfutation.

~~~js
import {controller} from './src/gsa/controller.mjs';
import snapshot from './docs/meta/M40-checkpoint.json' with {type:'json'};
import {PrincipleLab} from './src/gsa/principle-lab.mjs';

const agent = controller(true, true, true, true, 'investigate-principles', undefined, snapshot);
agent.boundary();
// Utiliser les propositions, arbitrages et retours publics habituels.
const saved = agent.methodCheckpoint();
const lab = new PrincipleLab(saved.principles);
console.log(lab.state(), lab.alternatives());
~~~

Omettre snapshot pour démarrer à vide. La proposition figure dans agenda.identity.principle et le bilan dans returned.agenda.experiments.identity.principleReview. Un retrait du journal des principes conserve les méthodes en passant seulement snapshot.methods au contrôleur.

Depuis la racine sous Node 24, après les expériences précédentes

~~~sh
node --test tests/meta/*.test.mjs
node scripts/meta/principles.mjs --acquire
node scripts/meta/principle-controller.mjs
node scripts/meta/principle-held.mjs
node scripts/meta/principle-discovery.mjs
node scripts/meta/principle-challenge.mjs
node scripts/meta/principle-revision.mjs
node scripts/meta/new-openings.mjs
node scripts/meta/principle-check.mjs
node scripts/meta/audit-methods.mjs
~~~

Les gains portent sur le nombre de gestes. Le coût de calcul de la recherche des situations et de l'induction n'est pas amorti dans cet indicateur. La suite devra comparer plusieurs principes indépendants et mesurer le coût d'une révision face à celui des erreurs évitées.
