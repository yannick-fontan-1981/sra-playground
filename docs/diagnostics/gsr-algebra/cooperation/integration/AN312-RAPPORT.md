# AN292–312 · Quand deux objets cessent de se suivre

**Les 137 jeux ont été examinés.** Le banc GSA peut choisir une expérience, comparer des explications, retirer une prévision contredite et tester sa révision. Sur trois jeux sélectionnés pour cette contradiction, le retour à la disposition relative initiale accompagne le retour du mouvement commun. Cette régularité locale mérite une nouvelle épreuve sur d’autres familles.

**Décision AN312.** Garder le pilote [AN228c](AN228c-RAPPORT.md) comme référence. Les expériences ont changé des commandes dans des branches rejouables. Elles n’ont gagné aucun crédit supplémentaire dans les huit comparaisons de deux gestes. Le score de référence reste 147/923, sans nouvelle campagne de résolution intégrale. Une action d’investigation peut encore compromettre un retour au but en partie ordinaire.

[Par jeu et par expérience](AN312.json) · [Transfert par jeu](AN300-transfer.json) · [Essais prolongés](AN312-extra.json) · [Registre des 443 capacités](AN306-register.json) · [Plan de départ](AN289-312-PLAN.md)

## Ce que l’arbre a permis de vérifier

Dans DIM2 L2, le programme repart du même état avant le geste 45. Les deux éléments sont suivis par signature, sans rôle fourni. En prenant le second comme référence, on voit le même déplacement vertical de cinq cases dans les deux branches. L’autre élément suit dans la branche témoin et reste sur place après séparation. Le sens inverse de la relation a été étudié après le premier diagnostic.

```text
Quand la référence avance, que devrait faire l’autre élément ?
├─ Toujours suivre → contredit par la séparation
├─ Répondre à la dernière commande → plausible sur les essais courts
└─ Dépendre de la disposition relative
   ├─ écart initial retrouvé → réessayer le déplacement commun
   ├─ écart modifié → réessayer le déplacement individuel observé
   └─ identité ou repère perdu → suspendre le verdict
```

Deux séquences plus longues permettent de comparer les deux dernières explications. Après le même premier geste de séparation, on insère deux gestes, puis on applique la même commande finale. Les coordonnées désignent le coin supérieur gauche de la composante observée.

| Gestes intermédiaires dans DIM2 | Écart avant la commande finale | Prévision par disposition | Prévision par dernière commande intermédiaire | Position observée |
|---|---|---|---|---|
| 1 puis 3 | différent | (49,36) | (49,31) | (49,36) |
| 3 puis 1 | rétabli | (49,26) | (49,31) | (49,26) |

Ces numéros figurent uniquement dans les observations du banc. Le [modèle révisé](../../../../../src/gsa/motion-inquiry.mjs) compare deux vecteurs de position. Il n’utilise ni le nom du jeu ni les numéros des commandes pour prévoir le retour du lien. La comparaison est conditionnelle au déplacement de la référence. La séparation désigne ici une variation de l’écart, sans preuve de détachement physique. Un état caché ou une autre conséquence du premier geste peut expliquer le résultat.

## AN292–294 · Discriminer les explications

[Plans préalables](AN292-plans.json) · [Contrôles](AN294.json) · [Paquets natifs](AN293-arms.gz)

Sur les 8 722 gestes archivés des 137 jeux, le premier contexte disposant d’une liaison, d’un repère extérieur, d’une projection dans la grille et d’une autre commande est retenu dans 53 jeux. Le classement privilégie les réponses divergentes déjà observées. Il accepte aussi l’incertitude pour explorer. Les 84 autres jeux n’ont pas de comparaison de ce type. Le choix est fixé avant de regarder le résultat du geste.

Deux branches repartent du niveau 1 avec la même graine, le même préfixe vérifié et la même empreinte de départ. Le témoin répète le geste moteur deux fois. L’essai change le premier geste puis applique le même geste moteur. Les commandes sont exécutées dans le répartiteur natif. Le coût marginal hors préfixes est de 212 gestes, puis 10 pour tester les autres commandes discrètes disponibles sur les deux séparations lisibles.

- 50 premiers retours visuels diffèrent. Les deux objets et le repère demeurent identifiables dans les deux branches de 23 jeux. Les 30 autres essais restent indéterminés, notamment en cas de signature perdue ou de coin partagé.
- Deux séparations relatives sont lisibles, dans SKBN et WA30. Dans le sens initial, aucune ne conserve le mouvement de référence nécessaire à la comparaison. En inversant le lien sur SKBN, deux perturbations réfutent la règle inconditionnelle. Cette analyse complémentaire est exploratoire.
- Les observations indépendantes restent conservées. La révision s’applique à la paire et au sens éprouvé. Le retour géométrique exact réactive une prévision conditionnelle, sans rétablir la règle universelle.

## AN295–297 · Mesures et cohérences

[Matrice des familles et des déclencheurs](AN297.json) · [Capteurs](../../../../../src/gsa/world-sensors.mjs) · [Tests](an297.test.mjs)

Les 14 familles acceptent des mesures de référence et d’intervention avec unité, contexte, objets et délai. Chaque adaptateur est testé sur une réponse attendue, une réponse rivale et des lectures manquantes ou incompatibles. La matrice donne les 28 déclencheurs, leurs essais et les causes de suspension. Les mesures structurées supposent des attributs renseignés. Leur extraction autonome depuis les pixels reste partielle, notamment pour les intentions, les besoins et les ressources.

Les empreintes des prévisions AN291 sont reproduites pour les 137 jeux. L’analyse distingue le verdict historique de cohérence d’une mesure physique nouvelle. Sur les paires observables, la prévision réussie pour A ne constitue ni une condition nécessaire ni une condition suffisante de la position prédite pour B. 357 relations manquent d’observations pour cet examen.

| Question encore ouverte | Lecture native |
|---|---|
| C12, succession temporelle | Sur 144 occurrences, 128 hors phase initiale. Parmi les 16 autres, trois phases attendues et treize différentes pendant une action. Aucun temps d’attente isolé. |
| C18, compensation | Deux gestes avec essai demandé, aucun couple de déplacements non ambigu et mesurable. |
| C25, relâchement | 43 sélections maintenues et cinq lectures sans liaison exploitable. Aucun relâchement isolé. |

Le bilan natif demeure 28 cohérences déclenchées et 25 avec verdict. Aucune commande fictive n’a été ajoutée.

## AN298–303 · Mémoire, analogie et concepts

[Épisodes persistants](AN297-episodes.gz) · [Mémoire et induction](../../../../../src/gsa/motion-memory.mjs) · [Principes proposés](AN301-principles.json) · [Sélections internes](AN303-concepts.json)

Les 1 686 prévisions AN291 alimentent la mémoire. Les 141 retours illisibles ne reçoivent aucune note. Les 1 545 autres couvrent 55 jeux et 28 des 80 groupes. Chaque groupe cible est exclu de l’apprentissage et de la sélection interne. Les identifiants assurent provenance et déduplication. Le rappel utilise des relations, dont l’enveloppe, le contact, la direction relative, la contradiction entre modèles et la sortie du champ. Le vote de chaque groupe source compare les réussites de chaque candidat à celles de la réponse individuelle. Il faut au moins deux groupes favorables et une marge positive. Le repli est la réponse individuelle.

| Prévision sur les mêmes 1 545 positions | Exactes | Erreur cumulée en cases |
|---|---:|---:|
| Réponse individuelle | 1 168 | 4 278 |
| Suivre le voisin | 1 167 | 4 533 |
| Contextes permutés dans l’apprentissage | 1 159 | 4 343 |
| Rappel relationnel hors groupe | 1 182 | 3 479 |
| Rappel avec le seul indicateur de sortie de champ | 1 184 | 3 187 |
| Rappel sans cet indicateur | 1 174 | 4 255 |
| Exception sélectionnée par induction | 1 161 | 3 931 |
| Proposition LLM « rester si la projection sort du champ » | 1 193 | 3 122 |
| Combinaison exploratoire du principe de bord et du rappel à l’intérieur | 1 199 | 3 099 |

Le rappel corrige 25 erreurs et dégrade 11 réponses individuelles. Huit groupes progressent, trois reculent, dix-sept restent à égalité. À l’intérieur du champ, sept corrections et une dégradation. La combinaison a été conçue après examen des résultats et n’est pas validée indépendamment. Sur 72 lectures supplémentaires provenant de 27 jeux et de branches distinctes des commandes archivées, rappel, réponse individuelle et combinaison font **les mêmes prévisions**, 56 exactes. Cette épreuve ne les départage donc pas.

L’induction cherche une exception à une ou deux conditions dans onze attributs. Elle exige au moins deux groupes favorables en apprentissage et un gain sur les groupes internes réservés (numéro divisible par quatre). 79 sélections sur 80 conservent le parent sans exception. Une seule retient la sortie du champ. Les trois propositions LLM passent par le même filtre que les propositions humaines et induites. Aucun texte humain inédit n’a servi à cette expérience. La sélection combinée reproduit l’induction seule. L’invention de nouveaux prédicats perceptifs et la distillation depuis un texte libre restent ouvertes.

## AN304–309 · Composer, arbitrer et diagnostiquer

[Registre exécutable](AN306-register.json) · [Chaîne de décision](../../../../../src/gsa/investigation-choice.mjs) · [Ablations par étape](AN309-survey.json) · [Plans sélectionnés](AN309-plans.json)

Chaque contrat indique son but, ses entrées, son canal de sortie, sa méthode, sa vérification et sa lacune observée. 393 entrées renvoient à un contrôle historique de méthode, 47 à une formule finie. Pour O02, AA07 et Y03, les [contrôles complémentaires](an306-judge.mjs) vérifient des exemples finis d’alignement et de distinction d’états cachés. Ils ne qualifient pas toute la capacité. Les appels de modules consignés avant décision identifient huit des 57 modules dans les compteurs de la campagne. Les autres peuvent intervenir ailleurs. Les modules et les contrats sont comptés séparément.

- 333 contrats sans entrée compatible, 54 compatibles sans routage, 11 mobilisés seulement en évaluation ou après décision et 45 avant décision. Total historique de 56/443. Le banc réutilise trois de ces capacités, sans augmenter ce total.
- R01 recherche un geste prédisant une variation de l’écart. U03 exige des mesures, une réponse commune de référence, deux gestes et la possibilité de retrouver le départ. E5-14 classe les options admissibles. Le nombre de propositions est limité à six par décision. Les mouvements possibles du voisin et du repère sont simulés avant le test.
- Sur 828 consultations de R01, 35 atteignent U03 et 25 atteignent le classement. Neutraliser la condition de but change 403 choix, neutraliser les préconditions en change 10, retirer le classement final n’en change aucun. Ces nombres incluent les décisions de s’abstenir. Sans possibilité de reprise, les 25 expériences retenues sont suspendues.

## AN310–312 · Essais natifs et décision de qualification

[Branches courtes](AN311-arms.gz) · [Comparaisons](AN312.json) · [Branches prolongées](AN312-extra.gz) · [Détail prolongé](AN312-extra.json)

La première occasion admissible dans chacun des huit jeux retenus a été rejouée en laboratoire. La sélection des gestes provient des perceptions et des prévisions. Les départs et la commande témoin sont vérifiés sur les reçus. Les 129 autres jeux restent dans l’audit sans dérogation au critère d’accès. Comparaison sur 32 gestes hors préfixes, avec zéro crédit pour chaque variante. SKBN recoupe le premier banc et ne constitue pas une réplication indépendante.

| Jeu | Diagnostic |
|---|---|
| SKBN | Perte du mouvement commun malgré le même déplacement de référence |
| DIM2 et SS18 | Même constat seulement en inversant l’orientation de la relation |
| DIM6 | Perte d’identité dans la branche témoin |
| ESCT | La tentative ne sépare pas les éléments |
| FOGW | Perte des pistes |
| SNAR | Le témoin rompt lui aussi la liaison |
| SS11 | Déplacement de référence différent |

Pour les trois paires réfutées, la règle révisée choisit la réponse commune si l’écart initial est retrouvé et la réponse mesurée après séparation sinon. Elle ne s’applique que sous l’hypothèse d’un même déplacement de référence. La première reprise teste toutes les commandes discrètes accessibles du domaine 1 à 5 entre séparation et commande finale. Sur 14 variantes (42 gestes), treize lisibles, onze positions exactes contre trois pour le suivi systématique. Les trois retours à l’écart initial réussissent tous après la commande 3. Cela motive un contrôle distinct.

### Contrôle supplémentaire après gel du modèle

Après le [gel de la règle](https://github.com/yannick-fontan-1981/sra-playground/commit/29cd07412fd2935874ab6a48ab5abd2277e4ef0f), le banc insère toutes les paires ordonnées de commandes discrètes disponibles après séparation. Il ajoute ainsi 66 séquences de quatre gestes. Le témoin fondé sur la commande prédit le retour du mouvement commun si la dernière commande intermédiaire est celle qui restaurait l’écart lors des essais courts. Neuf pertes de piste, un repère déplacé et deux déplacements de référence non comparables laissent 54 essais.

| Jeu | Essais comparables | Écart relatif | Dernière commande | Toujours suivre | Rester en place |
|---|---:|---:|---:|---:|---:|
| DIM2 | 16 | 16 | 13 | 3 | 13 |
| SKBN | 16 | 16 | 12 | 2 | 14 |
| SS18 | 22 | 12 | 11 | 5 | 0 |
| **Total** | **54** | **44** | **36** | **10** | **27** |

Les huit désaccords avec le témoin de commande favorisent la géométrie. Les dix écarts restaurés sont suivis d’un mouvement commun. Sur SS18, seulement sept des dix-sept écarts différents donnent la réponse révisée prévue.

**Les observations ne sont pas indépendantes.** Après exclusion des grilles déjà présentes dans AN289, AN293 et AN311 dans le même jeu et déduplication des grilles avant la commande finale, il reste sept cas comparables. La géométrie en réussit cinq, la commande quatre. Les trois jeux avaient été sélectionnés parce que le lien inconditionnel y échouait. Les données ne permettent pas d’attribuer à l’écart seul le rôle de cause ni d’extrapoler le gain aux 137 jeux.

## Vérifier et reprendre

Depuis la racine avec Node 24 et PowerShell, la première commande après le choix du chemin contrôle les empreintes, reconstruit les sorties et recalcule les mesures. La suivante vérifie les tests d’intégration.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an312-verify.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

Pour reproduire les commandes physiques, utiliser les moteurs, Python préparé et des répertoires neufs. Les trois captures partent des mêmes reçus. Les mesures publiées peuvent être vérifiées sans relancer ces captures.

```powershell
node "$lab/i1-evidence.mjs" unpack raw312 "$lab/AN228c-native.br"
node "$lab/an289-capture.mjs" raw312 initial312 3 --resume --trial
node "$lab/an289-capture.mjs" raw312 policy312 3 --resume --trial --policy
node "$lab/an289-capture.mjs" raw312 extra312 3 --resume --trial --policy --extended
```

Contrôles effectués sur 303 tests, TypeScript et 35 journaux de continuité SIC avec leurs vérifications associées. Aucune relance intégrale du joueur SIC.

**Priorités de reprise.** Réserver avant l’expérience des familles sans recouvrement avec ces trois jeux. Tester l’écart relatif contre la distance, le contact, la commande, la présence d’un obstacle et l’état précédent. Commencer l’analyse d’erreur par les dix échecs de SS18. Exiger un chemin de retour vérifiable dans la partie sans réinitialisation avant de donner la priorité à un détour. Maintenir les 137 jeux comme contrôle. Mesurer séparément l’extraction des relations, la révision correcte du modèle et les crédits supplémentaires.
