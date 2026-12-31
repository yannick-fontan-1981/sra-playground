# AC5 · Comment structurer les archétypes de GSA ?

**Rapport de conception et de vérification pour Yannick** · Monde, raisonnement, mobilisation · Base HID b0d0bd80d et travaux AC en lecture seule

## 1. La décision d'architecture

Je propose de classer une connaissance par **ce qu'elle décrit**, puis de la rendre interrogeable selon **ce qu'on veut en faire**. Les trois familles répondent à la première question. Les quatre aspects répondent à la seconde. Ils se croisent, sans former douze bibliothèques à maintenir.

Prenons un occupant devant un mobile. Si le but est de traverser sa case, il faut peut-être le déplacer. Si deux mobiles avancent ensemble et qu'un seul doit s'arrêter, il faudra peut-être le laisser en place ou en amener un. Si aucun trajet utile ne le rencontre, il faut l'ignorer. **« Obstacle » et « butée » désignent ici deux rôles d'une même occupation.** Pour décider du rôle, il faut connaître le but, les autres participants et les conséquences d'une commande. Une catégorie d'objet attribuée une fois pour toutes ferait perdre cette distinction.

Le même raisonnement s'applique aux compétences. L'affectation conjointe peut interpréter une mesure sans choisir le geste qui l'a produite. Elle peut aussi être techniquement disponible mais inutile si toutes les interprétations recommandent la même suite. GSA doit pouvoir interroger la validité d'un raisonnement et l'intérêt de le mobiliser séparément.

### Les trois familles

| Famille | Objet décrit | Exemple de question | Ce qui pourrait la réfuter |
|---|---|---|---|
| **Monde** | Entités, relations, transformations et régularités du milieu | Que devient la position de chacun si une case d'arrivée est occupée ? | Dans les mêmes conditions observables, un mobile traverse la case supposée bloquante. |
| **Raisonnement** | Opération sur des connaissances, entrées requises, garanties et limites | Comment remonter de « franchir » aux conditions puis aux moyens de les satisfaire ? | Une réalisation valide échappe à la méthode alors que ses hypothèses et ses bornes de complétude sont satisfaites. |
| **Mobilisation** | Circonstances dans lesquelles appeler, retarder, interrompre ou remplacer une méthode | Puis-je apprendre de ce clic déjà prévu ? Cette information modifierait-elle une suite encore réalisable ? | La règle écarte une mesure disponible qui aurait départagé deux choix utiles à temps, ou engage un coût sans effet sur le choix. |

### Les quatre aspects

- **Modèle** — représentation de ce qui peut être vrai. Un modèle du monde porte sur un phénomène. Un modèle de raisonnement décrit ce que sait calculer une méthode. Un modèle de mobilisation décrit les besoins, les occasions et les droits du moment.
- **Principe** — relation conditionnelle qui autorise une conclusion ou guide une recherche. Préciser si elle exprime une nécessité, une suffisance, une préférence ou une simple hypothèse. Inverser une condition suffisante donne un moyen candidat parmi d'autres.
- **Expérience** — protocole qui oppose des prévisions et spécifie quel retour serait interprétable. Une exécution particulière ajoute les circonstances, le geste effectivement payé, la mesure et le résultat. Une observation passive est valable si les prévisions ont été fixées à temps.
- **Métacognition** — opération par laquelle GSA examine le fondement d'une connaissance ou d'une méthode et décide de la conserver, la limiter, la réviser ou la remplacer. Elle doit désigner l'assertion touchée et ce qui reste valide.

La **mobilisation** porte sur l'allocation de l'attention et de l'action. La **métacognition** porte sur la validité et les limites de ce que GSA croit ou fait. Appeler systématiquement une méthode lorsqu'un prédicat manque relève de la mobilisation. Découvrir que cette règle appelle la méthode trop tard et modifier son déclencheur relève de la métacognition de la mobilisation.

## 2. La matrice des douze questions

Chaque case ci-dessous désigne une information à rendre accessible ou une opération à réaliser. Le tableau décrit la cible de conception. La section 5 précise ce qui s'exécute déjà.

| Famille | Modèles — que représente-t-on ? | Principes — que peut-on en déduire ? | Expériences — comment trancher ? | Métacognitions — que réexaminer ? |
|---|---|---|---|---|
| **Monde** | Un état situe les participants, leurs commandes et les cases occupées. Une loi indique qui répond et quand. | Si l'entrée exige une case libre, son occupation empêche cette entrée. Cette même contrainte peut maintenir un autre mobile à sa cible. | Prédire les positions avec et sans occupant. Relever séparément déplacement, immobilité, réponse différée et observation illisible. | Si la prédiction échoue, isoler l'hypothèse de contrôle, la loi de collision, le délai ou le capteur. Conserver les lois appuyées indépendamment. |
| **Raisonnement** | Une méthode a des rôles d'entrée, des effets produits, une portée, un coût et une garantie. Une affectation peut être libre ou injective. | Chercher un producteur de l'effet demandé. Transformer une prémisse manquante en nouvelle demande. Vérifier les contraintes simultanément et rejouer la suite. | Comparer le même problème avec et sans injectivité, récursion ou mémoire. Vérifier indépendamment le résultat produit. | Distinguer méthode absente, prémisse inconnue, hypothèse trop forte, recherche coupée et résultat mal classé. Changer seulement la partie mise en défaut. |
| **Mobilisation** | Une occasion relie besoin, inconnue, décisions encore ouvertes, commande prévue, échéance, droits et ressources. | Prévoir sans proposer si le geste est déjà fixé. Reporter une enquête payante si elle ne peut plus départager les choix utiles. | Comparer témoin, observation seule et intervention autorisée au même départ. Mesurer le premier instant utile, le coût et les pertes. | Si les hypothèses changent mais que la décision reste identique, examiner la question posée, l'horizon et la priorité. Réviser la règle d'appel seulement si un meilleur choix est attesté. |

**Un même objet peut changer de place selon la question.** « L'affectation est injective » peut être une hypothèse sur le monde. « Éliminer les associations incompatibles avec cette hypothèse » est un principe de raisonnement. « Choisir de tester l'injectivité pendant un geste d'autrui » est une décision de mobilisation. Confondre ces trois assertions ferait passer une convention du calculateur pour une propriété démontrée du jeu.

## 3. Ce qu'il faut conserver, ce qu'il faut construire

| Durée | Ce qu'on conserve | Exemple |
|---|---|---|
| **Durable** | Formes versionnées, paramètres typés, contraintes, effets, exceptions, protocoles de vérification et règles de révision | Une entrée peut dépendre de l'occupation d'un autre site. Une opération de recherche peut demander un moyen pour une prémisse manquante. |
| **Calculé à l'initialisation** | Index reconstruits par effet, condition, question, observation ou motif de refus | Quels moyens peuvent produire une vacance ? Quelles méthodes requièrent une hypothèse d'exclusivité ? |
| **Épisode** | Entités identifiées, hypothèses concurrentes, mesures datées, liens d'appui et d'objection, contexte et durée de validité | Ce participant répond à ce contrôle depuis cette observation. Cette association reste contestée dans cet autre contexte. |
| **Décision** | Besoin, rôles liés, sous-buts, branches écartées, simulations, choix et prévisions fixées | Libérer maintenant le site qui permet à un autre participant d'atteindre le moyen de franchissement. |
| **Audit hors jeu** | Identité du jeu, solutions, retraits, scores, filiations, traces appariées et contre-exemples | Origine de la fiche, date de l'essai, SHA, commandes inchangées et gain réellement attribuable. |

Le dictionnaire permanent ne doit contenir ni le couple concret commande–participant, ni la suite réussie, ni le rôle définitif d'une apparence. Le modèle d'épisode peut garder plusieurs réalisations concurrentes de la même forme. La simulation, l'observation et le résultat officiel ont des statuts distincts.

### Contrat proposé pour une fiche

| Bloc | Champs minimaux | Consommateur |
|---|---|---|
| Identité | identifiant, version, famille, question, portée | Recherche, migration et retrait |
| Modèle | rôles, types, unités, cardinalités, repère, états, durée | Liaison aux faits de l'épisode |
| Principes | prémisses, nature logique, effets ajoutés, supprimés ou conservés, exceptions | Recherche par effet, composition et détection d'une destruction |
| Expériences | hypothèses rivales, prévisions, mesure discriminante, témoins, causes de censure | Prévision avant commande et comparaison après retour |
| Métacognitions | signes d'échec, assertion visée, alternatives, dépendances, conditions de réouverture | Retrait d'un appui, recalcul et remplacement de méthode |
| Mobilisation et coût | motifs d'appel et de refus, droits, échéance, coût estimé et mesuré | Arbitrage et explication de la décision |

Les quatre aspects sont des **liens vers des connaissances réutilisables**. Une même opération de comparaison peut servir à beaucoup de modèles. Une fiche peut référencer plusieurs expériences ou préciser qu'aucune mesure discriminante n'est connue. « Inconnu », « sans objet », « incompatible » et « budget épuisé » doivent rester discernables.

## 4. Exemple de décomposition d'une connaissance héritée

La première entrée de [widening.json](../unified/distillation/widening.json) associe une projection à une sonde. Son principe demande d'atteindre le même nœud depuis deux côtés puis de conserver le sens d'entrée si les possibilités diffèrent. Cette seule phrase contient plusieurs connaissances.

| Élément extrait | Famille et aspect | Forme générale durable | Réalisation à produire pendant le jeu |
|---|---|---|---|
| Le contexte d'arrivée peut modifier les possibilités suivantes. | Monde · modèle | Possibilités conditionnées par une position et une histoire récente | Nœud, deux entrées, commandes accessibles et contexte comparable |
| Deux états d'apparence identique peuvent être distincts pour la décision. | Monde · principe | Une différence d'effet contredit l'équivalence pour cet effet, sous contrôle des autres facteurs | Effet divergent sur la même commande |
| Comparer les continuations après deux approches. | Raisonnement · expérience | Contraste à état visible comparable et variable d'approche différente | Deux chemins réalisables, prévisions enregistrées, observation ou retour inexploitable |
| Ajouter la direction d'entrée à la description si elle explique l'écart. | Raisonnement · métacognition | Raffiner une représentation trop grossière puis tester sa prédiction sur un nouveau passage | Deux états locaux distincts et une nouvelle vérification |
| Décider s'il faut payer la seconde approche. | Mobilisation · principe et expérience | Chercher d'abord un exemple déjà prévu. Comparer coût, réversibilité et influence sur le choix | Utiliser un trajet existant ou s'abstenir si aucune suite utile ne dépend de l'écart |

Les deux premières observations peuvent aussi différer par un délai ou une ressource consommée. L'expérience fait apparaître une dépendance possible. Une attribution causale exige un contrôle complémentaire. Les règles de mobilisation de la dernière ligne sont une proposition d'enrichissement, absente de la formulation d'origine.

## 5. Où en est la structuration réelle ?

Le [relevé de filiation U576a](../unified/evidence/U576a-lineage.json.gz), lu sur la base convenue, recense **226 couples modèle–principe**, avec 207 couples historiques et 19 extensions. Les 207 historiques renvoient à 22 formes et 16 méthodes. Les 22 formes incluent des opérations de calcul comme la différence et la projection. Les 16 méthodes incluent déjà la vérification, la révision et l'expérimentation. La séparation historique M/P mélange donc plusieurs des fonctions que la matrice rend explicites.

Sur les 207 couples, 190 points d'entrée de modèles et 184 de principes sont distincts dans leurs colonnes respectives. Dans 30 couples, les deux références désignent la même fonction. Pour 41 des 131 couples dont les deux fonctions sont propres au couple, l'audit a observé les deux appels sur le jeu d'origine et ensemble sur au moins un autre. Ces nombres mesurent des appels. Ils ne disent ni quelle assertion a été lue ni si elle a pesé dans un choix. Les expériences et les métacognitions ne disposent pas dans ce relevé d'un inventaire comparable. **Leur nombre est inconnu.**

| Famille | Présent et vérifiable | Limite observée |
|---|---|---|
| **Monde** | [Schéma interne](../../src/gsa/world-schema.mjs), [ontologie](../../src/gsa/world-ontology.json) avec 56 entrées de parenté, 17 relations, 12 schémas et 3 entrées de tests, [simulateur de mouvements](../../src/gsa/factors/participant-motion.mjs) | L'existence d'un terme dans l'ontologie ne démontre pas son chargement ni son emploi dans le pilote étudié. Plusieurs conditions restent propres aux calculateurs. |
| **Raisonnement** | [Méthodes](../../src/gsa/factors/inquiry-methods.mjs) de comparaison, révision et choix de sonde, [affectation](../../src/gsa/factors/meaning-assignment.mjs), [inversion](../../src/gsa/factors/need-inversion.mjs). Les catalogues AC permettent de retrouver des producteurs par effet. | La [fermeture sur signatures](../../src/gsa/factors/prior-possibilities.mjs) est hors jeu. Des types compatibles ne garantissent ni le même sens, ni un moyen disponible. Les sous-questions physiques sont encore formulées par du code spécialisé. |
| **Mobilisation** | [Conditions d'accès à l'affectation](../../src/gsa/factors/assignment-questions.mjs), [mesure du geste d'autrui](../../src/gsa/factors/distant-signs.mjs), [contrôle de la reprise](../../src/gsa/factors/demand-policy.mjs) | Des droits et priorités restent inscrits dans le pilote. AC ne reçoit aucune intention privée et ne peut ni proposer ni agir. Les essais de retrait et la décision d'intégrer restent chez l'examinateur. |

**Ce que les prototypes AC encodent réellement.** Le [catalogue AC3](../../src/gsa/knowledge/catalog.mjs) déclare quatre formes, dont un contact, deux opérations de raisonnement et une occasion de mesure. Le [prototype AC5](../../src/gsa/knowledge/access.mjs) décrit cinq producteurs pour atteindre, entrer, libérer, occuper et mobiliser une commande. Les deux utilisent les mêmes index par effet, condition, question et famille. Les calculateurs, la génération des prémisses physiques et la plupart des règles de révision restent procéduraux. Un libellé de vérification n'exécute aucun test à lui seul. La matrice complète n'est pas encore le format de ces neuf déclarations.

## 6. Deux preuves et leurs limites

### Affectation — distinguer apprendre et agir

Sur les [traces AC3](README.md), 42 occasions sont suspendues dans l'attente d'une première mesure. L'observateur peut néanmoins prévoir le retour du geste déjà choisi dans 16 cas. Huit mesures éliminent des modèles. Les 16 changent la projection suivante par rapport à l'oubli, aucune ne change la faisabilité du remplissage en un geste. À deux gestes, une situation RLAI reproduite sur deux palettes change de verdict. Le pilote conservait déjà ces observations par updateSigns.

- **Modèle** — les signes et les destinataires ont des correspondances concurrentes.
- **Principe** — sous exclusivité, les lignes doivent être satisfaites par une même affectation.
- **Expérience** — fixer les vecteurs prévus avant le clic et confronter seulement les retours lisibles.
- **Métacognition** — si les associations changent sans effet sur la décision, tester l'horizon et le coût avant d'élargir les droits d'action.

Le lecteur explique quelles prémisses justifient sa prévision. L'avantage sur le calcul direct injectif reste nul.

### Franchissement — construire une suite de sous-buts

Sur une scène synthétique sans distracteur, six conditions d'entrée dépendent chacune d'une occupation ou d'une vacance à établir ailleurs. Les conditions ne donnent aucun ordre d'action. Le moteur remonte de l'entrée demandée à la condition insatisfaite, recherche le moyen qui la produit, puis réinterroge les besoins après chaque changement simulé.

À plafond commun de 32 états développés, la méthode historique de construction de plan s'arrête sans solution après 3 développements. La recherche en largeur atteint 32. La recherche récursive par effet construit un trajet de 14 gestes en 14 développements et le simulateur vérifie chaque transition. En relevant le plafond à 128, la largeur trouve le trajet en 107 développements. Une version directe de la même récursion produit aussi le trajet en 14 développements. Les frais de consultation diffèrent entre méthodes. Ce test établit l'utilité de remonter les dépendances sur ce cas. Il n'établit pas une supériorité intrinsèque du format déclaratif.

Sur M0R0, le diagnostic public HID compare 198 et 209 gestes. Les deux parcours divergent à l'identifiant 158. Ces nombres appartiennent aux politiques de HID. Aucun de ces gestes économisés ne peut être attribué à AC5.

Le [lecteur des retours](../../scripts/knowledge/returns.mjs) traite les 407 commandes publiques et reconnaît les huit reprises vérifiées séparément par HID. Il repère après un clic plusieurs carrés qui changent d'apparence ensemble et un autre qui change séparément. Au prochain mouvement fixé, il oppose deux prévisions avant de lire le retour. Le déplacement commun sans obstacle correspond à six retours sur huit. Avec une butée à la position de l'élément désélectionné, les huit correspondent, dont les gestes 170 et 181 des deux parcours. Le déplacement supposé vaut un côté du carré. La mesure vérifie les couleurs et centres des participants. Les deux exceptions proviennent de la même situation. Ce diagnostic géométrique ne démontre ni l'intention du geste, ni le choix du sous-but à partir des pixels, ni une généralisation. Il illustre la différence entre prévoir une conséquence et savoir quand la rechercher.

## 7. Ordre d'enrichissement recommandé

1. **Séparer les connaissances déjà mélangées.** Sur un échantillon de fiches historiques, extraire les assertions, les conditions logiques, les protocoles et les critères de révision. Rattacher chaque élément à son consommateur. Garder les ambiguïtés ouvertes.
2. **Déclarer les effets et leurs conditions.** Une nouvelle relation de dépendance doit pouvoir changer le raisonnement retrouvé sans ajouter de branche spéciale dans la procédure de recherche. Contrôler le résultat face à une correction directe locale.
3. **Rendre les expériences réutilisables.** Liaison avant le geste, prévisions rivales, retour interprétable ou censuré, coût, mesures disponibles sans dépense. Distinguer une expérience proposée d'une expérience réellement réalisée.
4. **Faire porter la révision sur une assertion précise.** Retirer un appui, conserver les appuis indépendants, invalider seulement les simulations dépendantes et rouvrir les besoins touchés. Distinguer révision du monde, de la méthode et de son déclenchement.
5. **Qualifier la mobilisation.** Mesurer successivement ce qui était disponible, retrouvé à temps, utilisé, déterminant pour le choix et utile après exécution. Les cas exposés restent des diagnostics. Les comparaisons natives et les éventuelles activations restent chez HID.

### Critère de réussite

Le test le plus instructif serait qu'un nouveau phénomène soit déclaré une seule fois, que la même recherche retrouve ses conséquences physiques et informationnelles, puis qu'une contradiction retire uniquement les conclusions qui en dépendent. La trace devra permettre de répondre à cette question. **Quelle connaissance a permis quelle inférence, à quelle occasion, sur quelle preuve, et que reste-t-il si on la retire ?**

## Annexe A · Les quatorze questions d'enrichissement

Ces questions héritées de U235 servent à éprouver chaque famille et chaque aspect. Ce ne sont pas quatorze formes supplémentaires à multiplier par les fiches.

| Question | Transformation à essayer | Invariant ou épreuve qui peut la rejeter |
|---|---|---|
| Abstraction | Remplacer « caisse » par « occupant » | L'occupation explique-t-elle encore l'arrêt si la forme change ? |
| Substitution | Chercher un second moyen d'occuper la case | Même effet, même échéance, pas de ressource indispensable perdue |
| Quantification | Passer d'un destinataire à plusieurs | Tester zéro, un et plusieurs répondants avant d'imposer une exclusivité |
| Réciprocité | Échanger celui qui bloque et celui qui est bloqué | Vérifier les commandes et directions qui rendent cet échange possible |
| Inversion | Remonter du passage désiré à ses conditions | Un détour valide réfute la nécessité de libérer cette case |
| Composition | Relier une entrée à l'occupation qui l'autorise | La préparation ne doit pas détruire une condition déjà acquise |
| Décomposition | Séparer sélection, action, restitution et reprise | Localiser la première prévision démentie |
| Conditionnalité | Faire varier une condition en conservant les autres | L'effet doit varier comme prévu, ou la dépendance reste douteuse |
| Temporalité | Déplacer l'instant d'intervention | Vérifier le dernier instant où le moyen reste disponible |
| Variabilité | Ouvrir la distance, le nombre ou la durée | Une nouvelle valeur doit être apprise localement et révisable |
| Contrôlabilité | Comparer intervention, attente et action d'autrui | Écarter une évolution spontanée ou un simple effet de temps |
| Échelle | Passer d'un mobile à un groupe commandé ensemble | Conserver les contraintes communes et les effets individuels |
| Transposition | Utiliser la même recherche sur un besoin d'information | Le moyen doit procurer une mesure interprétable, sans inventer son résultat |
| Récursivité | Interroger la méthode chargée de satisfaire une condition | Arrêter une dépendance circulaire sans information nouvelle |

Pour l'enquête elle-même, la substitution cherche un autre capteur, la temporalité teste si une observation arrive trop tard et l'inversion cherche les moyens d'obtenir une preuve. Pour la mobilisation, la décomposition sépare les droits de voir, prévoir, proposer et agir. Une règle d'appel peut elle-même faire l'objet d'une expérience de retrait.

## Annexe B · Contrôles reproductibles

Node 24.22.3, worktree AC. Le script lit les deux fichiers M0R0 depuis l'objet Git HID 347b15556. Le jeu de traces AC3 est documenté dans [la remise précédente](README.md). Aucune exécution du pilote natif.

```powershell
git fetch origin feat/gsa-world-models
node scripts/knowledge/access.mjs
node scripts/knowledge/returns.mjs
node --test tests/knowledge/access.test.mjs tests/knowledge/observer.test.mjs tests/unified/construct-plan.test.mjs tests/unified/meaning-assignment.test.mjs
```

**Témoins physiques.** Même état de départ, mêmes opérateurs, même limite de gestes, au plus 32 états développés, jusqu'à 64 états mémorisés et plafond de 250 000 unités auxiliaires. Ces unités sont propres à chaque méthode. Une expansion ne représente pas un temps fixe. Les 14 développements du cas à six conditions utilisent 14 appels de transition et 1 716 unités auxiliaires dans la recherche par effet. Les résultats sont revérifiés en rejouant chaque opération sur le modèle. Retirer la recherche de vacance ou la recherche d'occupation fait échouer ce cas. Les permutations des identifiants ne constituent pas des familles indépendantes.

**Limites.** Les scènes fournissent un modèle symbolique et un objectif. La méthode choisit le premier chemin topologique vers une destination et peut manquer un détour. Un échec laisse le problème ouvert. Le modèle de commande conjointe n'est pas inféré par ce test. Le lecteur géométrique de M0R0 est séparé du planificateur. Aucun transfert autonome de l'un à l'autre n'est revendiqué.

**Coûts de la scène à deux conditions.** Quarante mesures après une chauffe, ordre alterné, construction du monde et vérification finale exclues. Le catalogue conserve cinq formes et le plan six développements pour les quatre tailles. L'index d'arrivées de l'épisode grandit avec la scène.

| Objets ajoutés | Médiane indexée en ms | p95 indexé en ms | p95 direct récursif en ms |
|---:|---:|---:|---:|
| 0 | 0,048 | 0,106 | 0,071 |
| 10 | 0,109 | 0,144 | 0,123 |
| 100 | 0,399 | 0,579 | 0,567 |
| 1 000 | 4,708 | 6,527 | 6,942 |

Le p95 dépasse la cible de 2 ms à 1 000 distracteurs pour les deux méthodes. La mesure inclut la création des index locaux à chaque demande. Une prochaine expérience devrait distinguer le coût de cette création du coût d'une mise à jour limitée aux faits qui changent. Aucune intégration active recommandée sur ces résultats.
