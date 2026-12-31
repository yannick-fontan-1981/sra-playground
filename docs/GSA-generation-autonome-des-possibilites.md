# GSA — Génération autonome des possibilités et enrichissement récursif de la modélisation

**Mandat de recherche et de réalisation · 31 décembre 2026 · version 1**
Yannick confie la poursuite de ce chantier à **HID to SRA-Playground**, responsable unique du pilote, du patrimoine AC, de l'intégration et des évaluations. AC reste en pause. Branche commune `feat/gsa-world-models`. Conserver la numérotation U et le registre de résultats de HID.

## 1. Décision de départ

**À partir d'une difficulté qu'il détecte lui-même, GSA peut-il modifier sa représentation, en déduire une possibilité nouvelle, l'éprouver puis l'employer pour résoudre un problème qui lui résistait ?**

La première livraison doit montrer cette chaîne sur un cas de développement, accompagnée d'un contre-exemple où il faut conserver le projet. Si la chaîne casse, publier le premier maillon manquant avec son témoin. Poursuivre le travail à partir de ce constat, y compris si l'hypothèse initiale est réfutée.

Garder les 900 formes comme base expérimentale de départ. Donner la priorité aux relations qu'elles permettent d'exprimer et à leur exploitation en jeu. Une primitive nouvelle est bienvenue lorsqu'un besoin précis l'exige. Le nombre de formes reste une variable expérimentale. L'objectif scientifique est de gagner en autonomie face à des problèmes nouveaux.

Au démarrage, préserver les travaux en cours, relire le dernier état des essais U644 à U647 et suivants, puis identifier le premier point encore ouvert. Si une expérience proposée ici a déjà été menée, en réutiliser les preuves. Inscrire le mandat et les références des livraisons dans le dépôt commun, en respectant ses consignes de versionnement. Ne pas attendre un nouveau tour de validation pour poursuivre les lots autorisés.

## 2. Références et limites de ce que l'on sait

Point de lecture [U647a](https://github.com/yannick-fontan-1981/sra-playground/commit/a91f44a5d25a67c50cecc4650940aec53e4f0978). Ce commit contient déjà une recherche des moyens à partir des effets et une réévaluation du travail restant. Vérifier les résultats en cours avant de lui attribuer un bénéfice.

| Expérience | Ce qu'elle permet de conclure | Question suivante |
|---|---|---|
| U641z sur 138 jeux | 62 jeux terminés, 455/931 niveaux, 16 476 commandes. Sur 16 477 observations du lecteur, 8 163 scènes non reconnues, 5 900 limites de ressources, 518 buts sans projet soutenu, 292 autres abstentions, 1 604 propositions. Les 257 divergences ont été écartées. | Sur quels cas de développement une autre représentation aurait-elle changé un choix utile à temps ? |
| C7h, lecteur seul sur les dix départs ouverts | 41/80. DIM6 terminé en 277 gestes sans l'ancien ordonnancement ni secours global. Le calcul direct à hypothèses égales reproduit les choix. | Quel ordre est réellement découvert et quelle attribution reste programmée ? |
| U644, pilote privé de la nomination dominante étudiée | 39/80 contre 29/80, gains concentrés sur DIM6 et SS07. Dans la configuration intacte de développement, 80/80. | Peut-on préserver les compétences tout en permettant une contribution utile avant l'abstention ? |
| U646 sur SS10 et SS08 | La réattribution identifie deux acteurs sur 11 présentations de SS10. Aucun niveau gagné sur cette ouverture. Sur SS08 une question supplémentaire détourne le modèle d'une enquête en cours. Le résultat isolé passe de 41 à 40/80. | Comment distinguer une incertitude nouvelle d'une incertitude qui doit réellement interrompre le plan ? |

Les nombres d'observations ne mesurent pas le nombre de problèmes indépendants. Un budget épuisé peut revenir à chaque geste. Les 41/80, 39/80, 80/80 et 455/931 relèvent de protocoles différents. Garder les quatre séries séparées, avec leur témoin et leur révision. Les dix départs de développement sont SS04, SS05, DIM6, SS03, SS06, SS07, SS08, SS09, SS10 et SS18. Les cas déjà exposés restent des diagnostics. Tout autre cas cité dans l'historique reste soumis aux autorisations existantes.

## 3. Ce qui doit venir du modèle

Le pilote reçoit les observations publiques, les commandes disponibles, le budget, les gestes réellement effectués et les retours autorisés. Le code fournit les capacités générales de représentation, de recherche et de vérification. Identifier dans la trace qui a fourni chaque élément décisif.

| Préparé statiquement | Construit dans l'épisode | Réservé à l'examinateur |
|---|---|---|
| Types, unités, rôles ouverts, opérateurs, effets possibles, conditions de réfutation et limites | Entités, découpages, correspondances, relations actives, hypothèses concurrentes | Identité du jeu, niveau de diagnostic, famille, transformation appliquée |
| Formes de besoins et moyens de rechercher des producteurs d'effets | But supposé, condition manquante, fonction à remplir, ordre des obligations | But correct connu, trajectoires de référence, repères de gestes et solution |
| Méthodes d'inversion, de comparaison, d'expérimentation et de révision | Question posée, méthode retrouvée, expérience retenue, réponse anticipée, choix ou abstention | Futur natif, branches contrefactuelles, verdicts et étiquettes d'évaluation |

Si l'adaptateur nomme la méthode, fournit la question, affecte les participants ou choisit l'ordre des tâches, le signaler dans le bilan. Conserver cette version comme contrôle assisté. Pour chaque faculté, viser la suppression progressive de ces aides. Une fonction spécialisée peut exécuter un calcul dès lors que la raison de l'appeler, ses données et la vérification de sa conclusion sont identifiables.

## 4. Une boucle commune à exécuter pendant la partie

1. **Percevoir.** Construire plusieurs lectures lorsque l'image est ambiguë. Conserver les indices négatifs, les incertitudes et l'échelle. Séparer ce qui est observé de ce qui est reconstruit sous un objet.
2. **Mettre à jour.** Rattacher le retour au geste réellement joué et aux prévisions formulées auparavant. Un autre raisonnement peut avoir choisi ce geste. Son intention privée ne devient pas une donnée du modèle.
3. **Représenter la finalité.** Maintenir des buts concurrents si nécessaire. Distinguer ce que le plan veut accomplir, les autres conséquences attendues, les indices mesurables et la réussite constatée.
4. **Projeter.** Chercher un plan avec les moyens connus. Enregistrer la première impossibilité localisée, une prévision contradictoire ou la limite de recherche. Un délai de calcul atteint ne constitue jamais une impossibilité physique.
5. **Déduire le manque.** Décrire la plus petite différence qui rendrait une continuation envisageable. Identifier si elle porte sur une entité, un rôle, une loi, une ressource, un ordre, un indice, une méthode, un but ou le budget.
6. **Transformer la représentation.** Retrouver les opérateurs dont les effets répondent à ce manque. Garder le modèle courant comme hypothèse concurrente. Essayer une modification minimale, puis des modifications liées si la première est insuffisante.
7. **Comparer les conséquences.** Calculer les futurs conditionnels, les contraintes détruites et les possibilités de reprise. Chercher une action commune robuste. Si plusieurs modèles recommandent la même suite, différer l'enquête sauf utilité future identifiable ou budget exploratoire explicite.
8. **Décider.** Comparer la continuation du projet, sa réparation, une expérience, un changement de projet et une abstention. Produire le premier geste avec son intention, ses prémisses, son coût et la prochaine observation attendue.
9. **Réviser.** Après retour, corriger seulement les prémisses affectées. Conserver les conclusions encore justifiées par une preuve indépendante. Réévaluer les sous-objectifs devenus inutiles, les obligations à maintenir et le travail restant.
10. **Réexaminer la méthode.** Si la même difficulté persiste, déterminer si la représentation, l'accès aux connaissances, la sélection du raisonnement ou l'exécution est en cause. Changer de niveau de description ou de méthode sous budget. Interrompre une boucle sans fait, distinction ou possibilité supplémentaire.

La première démonstration attendue doit permettre de retrouver le chemin complet de l'observation à la décision, en distinguant le calcul fait avant le geste de l'interprétation produite après le retour.

## 5. Six axes de recherche coordonnés

Les pourcentages suivants donnent un ordre de priorité initial. Les adapter aux résultats. Intégrer le contrôle des coûts et les essais de retrait dès le premier lot.

### A — Construire des interprétations perceptives concurrentes · 20 %

**Question.** Quand une scène échappe à la lecture habituelle, quelles autres unités, relations ou fonctions pourraient la rendre intelligible ?

- Faire varier le regroupement des pixels, la continuité d'une forme, l'objet et ses parties, l'appartenance à une population, la correspondance entre vues, le support caché, le repère et la distinction entre objet, commande, indicateur et illustration d'une loi.
- Pour chaque nouvelle lecture, préciser une conséquence observable qui diffère de la lecture courante. Éviter de projeter toutes les combinaisons de toutes les régions.
- Sur SS10, distinguer changement de contrôle, apparition d'un acteur et changement d'apparence. Vérifier le compte et la loi de déplacement séparément. Sur SS08, protéger l'enquête déjà préparée si la nouvelle distinction n'en modifie aucune prémisse.
- Tester une limite de perception indépendante du signe ou de la couleur. Conserver les mêmes règles sous permutation des symboles, changement de position et distracteurs, lorsque les transformations sont admises et conservent le sens.
- Mesurer les lectures candidates, les erreurs de regroupement, l'instant du premier indice discriminant, la réutilisation de la lecture et la différence sur la décision. Une lecture supplémentaire qui n'apporte aucun choix possible doit être identifiée comme telle.

### B — Fonctions, moyens, obligations et possibilités · 25 %

**Question.** Qu'est-ce qui rendrait possible un effet encore inaccessible, et que doit-on protéger pendant sa réalisation ?

Décrire une fonction par l'effet à obtenir, son bénéficiaire, les moyens admissibles, leurs capacités, le domaine spatial, la durée, les incompatibilités, la condition de libération et les observations qui peuvent invalider chaque prémisse. Garder une pluralité de moyens pour un même effet et une pluralité d'effets pour un même moyen.

| Opération à généraliser | Vérification indispensable |
|---|---|
| Créer une possibilité ou supprimer un obstacle | Le changement débloque-t-il effectivement une continuation ? |
| Substituer, transférer, déléguer | La fonction demandée est-elle préservée sans supprimer une autre fonction nécessaire ? |
| Partager un moyen ou réunir plusieurs moyens | Les lieux, durées et ressources sont-ils compatibles ? Une ressource consommée est-elle comptée deux fois ? |
| Décomposer puis composer | L'ordre est-il déduit des effets produits et détruits ? Que se passe-t-il si deux besoins coïncident ? |
| Conserver, libérer, anticiper | L'accès doit-il durer jusqu'à l'entrée, jusqu'au passage complet ou au-delà ? |
| Contourner, inverser, réinterpréter | Le but exige-t-il vraiment cet accès ? Un obstacle peut-il devenir une butée utile ? |

Partir de DIM6, SS18 et des fonctions déjà implémentées dans les travaux C7 et U647. Vérifier un cas sans porteur disponible, un substitut apparent qui détruit le projet, un passage déjà ouvert et un cas où deux fonctions se satisfont en un seul geste. Réutiliser la même relation hors géométrie, par exemple une mesure susceptible de départager deux incertitudes à la fois. Documenter toute adaptation spécialisée nécessaire.

### C — Inventer des concepts à partir des insuffisances · 20 %

Un échec justifie une question. Il faut ensuite départager les explications du manque avant de créer une primitive.

| Constat | Hypothèses rivales à construire | Épreuve discriminante |
|---|---|---|
| Même observation, conséquences différentes | État interne, historique, délai ou rôle réattribué | Comparer des histoires contrôlées aboutissant à la même vue, puis la même interaction |
| Plusieurs effets incompatibles avec une loi commune | Lois par participant, interaction, mouvement commun du repère | Varier un participant et rechercher les effets croisés |
| Plus d'obligations que de moyens visibles | Substitution, double usage, séquentialité, moyen caché ou mauvais comptage | Tester la compatibilité des intervalles et les conditions nécessaires au transfert |
| Effet sans cause identifiée | Propagation, médiateur, déclencheur absent de la représentation, évolution spontanée | Prédire le premier effet intermédiaire qui différerait entre les hypothèses |
| Prédictions exactes sans progrès | But erroné, destination insuffisante, progression différée | Confronter des états atteignables à des conséquences liées au but |
| Tous les moyens échouent | Mauvaise décomposition, vocable incomplet, sélection fautive ou budget trop faible | Comparer une aide locale, une représentation différente et un supplément de calcul à contenu inchangé |

Chaque concept provisoire doit expliquer une difficulté datée, prévoir un contraste futur et indiquer quand il expire ou doit être retiré. Une variable qui mémorise l'identité d'un état sans conséquence vérifiable demeure une description locale. Maintenir les explications alternatives si les observations ne permettent pas de trancher.

### D — Engendrer des raisonnements et des stratégies · 15 %

Appliquer les opérateurs du monde aux connaissances et aux méthodes. Un objectif d'information permet d'inverser la question « que dois-je savoir pour choisir ? ». Une méthode peut devenir un moyen à préparer, une opération à remplacer ou une hypothèse à réviser.

- Indexer les méthodes par type de question et de résultat produit. À partir d'une information manquante, remonter aux moyens d'observation, de déduction, d'expérimentation ou d'analogie.
- Construire au moins deux continuations lorsque c'est pertinent. Vérifier si l'une reste valable sous les hypothèses concurrentes. Préférer apprendre pendant un geste déjà utile quand la mesure requise est la même.
- Autoriser une expérience dont la valeur est différée si elle est indispensable à une bifurcation ultérieure et réalisable avant son échéance. Contrôler contre le choix selon la valeur immédiate.
- Rendre la révision sélective. Un nouvel indice peut réviser une croyance sans modifier le geste. Une nouvelle question ne doit pas automatiquement interrompre une activité justifiée.
- Comparer les rôles d'observateur, de producteur de prévision, de proposant et de décideur. Donner au modèle les moyens d'expliquer pourquoi une divergence est maintenue ou écartée.
- Tester l'émergence du raisonnement en retirant successivement le nom de la méthode, son déclencheur spécialisé, l'affectation des rôles et l'ordre explicite. Reconnaître les cas encore assistés.

### E — Maîtriser la combinatoire et l'effort de raisonnement · 10 %

- Indexer par effet recherché et type d'argument. Lier d'abord les rôles les plus contraints. Examiner les hypothèses à la demande, partager les sous-problèmes et conserver les dépendances pour invalider localement les calculs.
- Grouper provisoirement les hypothèses qui conduisent à la même décision. Les séparer de nouveau si elles ne prédisent plus le même avenir. Réserver une part du budget à une hypothèse moins bien classée.
- Pour chaque reprise, recalculer le travail restant, le coût de restitution et les besoins qui ont disparu. Dédupliquer les plans dont les effets utiles sont identiques.
- Fixer avant comparaison les limites d'actions, de transitions simulées, de branches, de temps et de mémoire. Comparer une variante disposant de plus de calcul sans changement de représentation.
- Compter séparément construction de la perception, interrogation de l'atlas, projection, recherche et arbitrage. Publier médiane, 95e percentile, maximum, volume de mémoire et fréquence des limites, y compris sur les échecs.
- Sur des cas finis, comparer aux possibilités réellement accessibles par énumération. Mesurer à la fois le coût évité et les solutions éliminées par les filtres. Tester la stabilité en présence de distracteurs.

### F — Reconstruire les compétences et qualifier le transfert · 10 %

Organiser des privations contrôlées sur le développement autorisé. Le moteur ne reçoit aucune indication sur ce qui a été retiré. L'examinateur conserve le détail des aides et des retraits.

| Degré | Ce qui reste fourni | Interprétation d'une réussite |
|---|---|---|
| 1 | Connaissance et indication d'emploi | La méthode sait exécuter une résolution assistée |
| 2 | Connaissance sans indication d'emploi | Le modèle peut découvrir sa pertinence |
| 3 | Principes permettant de reconstruire la connaissance | Il peut retrouver la relation manquante |
| 4 | Opérations générales permettant de recomposer la méthode | Il peut reconstruire une procédure adaptée |
| 5 | Observation publique, budget et patrimoine général | Il identifie seul le besoin, la représentation et le raisonnement à mobiliser |

Tester la privation d'un élément à la fois puis les interactions justifiées. Conserver un contrôle intact, un retrait fictif et une mesure du coût. Une aide de diagnostic n'entre jamais dans un score autonome. Vérifier sur une autre famille que l'absence d'un identifiant ne cache pas un indice équivalent dans l'adaptateur.

## 6. Première campagne à engager dès la reprise

### Lot 1 — Quand une nouvelle interprétation doit-elle changer le projet ?

**Hypothèse.** Le modèle doit pouvoir réviser sa représentation à tout instant, puis déterminer si la modification concerne une prémisse de la décision avant d'interrompre un engagement. Tester aussi le danger inverse, persister dans un projet dont les prémisses sont déjà démenties.

1. Figer le code, les budgets et les résultats de référence. Vérifier si les changements de U647 ou de la série en cours couvrent déjà une partie des essais. Pour le suivi historique, conserver le lecteur à 41/80 et le contrôle U646 à 40/80.
2. Rejouer SS08 et SS10 depuis leur ouverture. Retrouver côté examinateur le besoin, les lectures rivales, le geste de la première divergence et les conséquences. Sur SS08, le geste 102 sert à retrouver l'événement dans la trace. Interdire ce repère au pilote.
3. Pour chaque proposition, enregistrer les relations dont dépend le projet, les effets encore requis, le premier geste dont le résultat changerait selon les hypothèses, la dernière possibilité de vérifier la condition et les actions qui deviennent irréversibles.
4. Comparer à même budget les conditions ci-dessous. Réutiliser les essais existants lorsque la révision et les paramètres permettent une comparaison exacte.
5. Rejouer les conséquences natives après chaque divergence. Répéter sur les dix départs autorisés et les transformations déjà admises. Examiner les pertes et conserver les conclusions négatives.

| Condition | Intervention | Question |
|---|---|---|
| T0 | Version antérieure stable | Quelles occasions et quels résultats souhaite-t-on préserver ? |
| T1 | Réattribution U646 sans filtre supplémentaire | Reproduit-on la régression et la meilleure lecture des participants ? |
| T2 | Mesure passive des prémisses et de la pertinence | L'observation change-t-elle indûment une décision ou un budget ? |
| T3 | Conserver le plan tant que ses prémisses et ses échéances tiennent | Peut-on éviter la régression sans masquer les contradictions ? |
| T4 | Choisir entre poursuite, question et réparation à partir des futurs projetés | Le besoin né du modèle provoque-t-il une décision utile absente en T3 ? |
| T5 | Même calcul en accès direct aux hypothèses et mêmes droits | Quelle contribution revient à l'organisation du patrimoine ? |

**Contre-épreuves obligatoires pour interpréter le résultat.** Prévoir au moins un cas où la seconde question est inutile, un où l'attente fait perdre le dernier créneau, un où deux hypothèses recommandent la même commande, un où une commande d'autrui apporte déjà l'information, et un où l'information change mais la conclusion conserve une justification indépendante. Les situations construites isolent une propriété. Le verdict natif exige un rejeu.

**Condition de réussite locale.** Retrouver le niveau de SS08 sans abandonner la distinction utile sur SS10. Documenter si la lecture supplémentaire y fournit réellement une nouvelle suite d'actions. Le retour à 41/80 répare une perte. Seul un résultat au-delà du témoin ou une nouvelle capacité isolée par retrait constitue une avancée supplémentaire.

### Lot 2 — Faire apparaître un moyen absent dans la première simulation

Reprendre les effets d'accès de U647a, la capacité de double réalisation de DIM6, le déficit d'appuis de SS07 et l'ouverture de SS18. Rechercher une même opération abstraite applicable dans plusieurs de ces cas. Réserver une variante encore inutilisée au moment du gel. Garder séparés les diagnostics connus et les essais de transfert.

- Comparer le premier ensemble de moyens envisagés à celui obtenu après transformation. Montrer le plan nouvellement possible et à quelle prémisse il doit son existence.
- Faire varier uniquement l'accès, la compatibilité des rôles, la consommation d'une ressource ou la durée de maintien. Vérifier l'abandon d'une tâche initialement pertinente après un autre effet.
- Retirer la routine qui fournit l'ordre ou le participant attendu. Décrire toute séquence encore codée et ce qui la remplace. Tester si une autre décomposition suffit.
- Répéter sur un besoin informationnel. Deux conclusions peuvent-elles être acquises par une seule observation ? Une action peut-elle faire perdre le témoin nécessaire à une seconde lecture ?
- Publier les différences de recherche, les premiers gestes effectivement modifiés, les niveaux et les coûts. Si aucune décision ne change, rechercher la cause avant d'étendre le catalogue.

### Lot 3 — Révision de la représentation elle-même

À chaque impasse récurrente, produire un petit ensemble de transformations candidates issues du patrimoine. Reprendre les quatorze questions de U235. Les appliquer successivement aux faits, aux relations, aux opérations et aux méthodes qui les examinent.

| Transformation | Utilisation dans la boucle |
|---|---|
| Abstraction, transposition, échelle | Changer la granularité ou le référentiel en préservant un invariant explicite |
| Substitution, réciprocité, quantification | Changer les porteurs, échanger les rôles ou remettre en cause le nombre d'instances |
| Inversion, décomposition, composition | Retrouver les moyens d'un effet, séparer des lois puis en recomposer les conséquences |
| Conditionnalité, temporalité, variabilité | Découvrir une condition, un délai ou une constante qui doit devenir variable |
| Contrôlabilité, récursivité | Vérifier ce qui dépend de l'action et traiter un raisonnement insuffisant comme un nouvel objet d'étude |

Chaque proposition doit indiquer ce qu'elle modifie, ce qu'elle préserve, où elle pourrait être réfutée et quelle décision elle affecterait. Fixer une profondeur et un budget avant chaque étude. Réexaminer une méthode seulement si la première recherche n'a plus de moyen pertinent ou si une observation invalide son cadre.

### Lot 4 — Étudier la richesse du patrimoine à calcul comparable

Comparer d'abord un répertoire restreint aux formes réellement nécessaires et à leurs dépendances, le répertoire actuel et une version enrichie en relations. Si le mécanisme de découverte consulte effectivement le répertoire, élargir ensuite l'étude à des tailles intermédiaires, par exemple 100 et 300, puis à de nouvelles formes justifiées. Les 27 formes observées sur AC11a constituent un échantillon rétrospectif, inadapté à une preuve indépendante de sélection.

Conserver les mêmes capacités de recherche et de perception, les mêmes limites et le même ordre d'ouverture. Comparer plusieurs sous-ensembles équilibrés par famille et fonction, avec un témoin de même taille composé de formes non pertinentes. Déclarer les dépendances minimales et les appels hors répertoire. Une fonction encore accessible par un raccourci de code rend son retrait nominal insuffisant.

Distinguer quatre changements possibles à nombre de formes constant ou comparable.

1. Enrichir la description des prémisses, des effets et des exceptions.
2. Ajouter des relations exploitables entre formes.
3. Améliorer la découverte à partir d'un besoin du modèle.
4. Ajouter une opération réellement absente et retirer cette opération isolément.

Comparer leur effet et leur coût. Une amélioration avec la même logique codée directement établit la valeur du raisonnement. Pour démontrer l'intérêt spécifique de l'atlas, chercher par exemple une composition inédite retrouvée sans adapter le moteur, un transfert ou une révision rendue possible par une seule modification déclarative. Si l'accès direct fait aussi bien à moindre coût, l'indiquer.

### Lot 5 — Intégrer au pilote et qualifier

Dans l'ordre, tester le lecteur isolé, le pilote intact avec observateur passif, le pilote privé d'une compétence, le relais après abstention et le partage actif de prémisses avant décision. Tester séparément le droit d'apprendre et le droit de prendre la main. Vérifier qu'un résultat passif conserve décisions, questions et gestes. Un droit actif doit rester désactivable.

Conserver les régressions visibles. Ne pas sélectionner une variante exclusivement sur son taux d'intervention. Pour un même effet, comparer contrôle direct, modification de représentation, recherche plus longue et retrait de chaque composante nécessaire. Après gel du protocole et du code, appliquer la procédure de qualification masquée déjà en vigueur. Aucun élargissement des droits de lecture, aucun examen individuel des échecs fermés, aucun enseignement depuis le jury. Ne modifier ni le témoin, ni le site, ni le pilote par défaut du seul fait d'un gain en développement.

## 7. Quels archétypes enrichir ou ajouter ?

Tenir un inventaire des quinze domaines suivants. Le renseigner à partir de cas observés au fil des lots. Éviter un inventaire exhaustif préalable qui retarderait la première expérience.

| Domaine | Exemple de question qui doit devenir calculable |
|---|---|
| Entités et parties | Ce participant apparent est-il un groupe de rôles dissociables ? |
| Fonctions | Quelle propriété de ce moyen satisfait l'obligation ? |
| Possibilités | Quel changement minimal rendrait ce geste utile ? |
| Nécessité et suffisance | La présence est-elle requise, suffisante ou seulement fréquente ? |
| Causalité | Quel intermédiaire sépare l'acte de son effet ? |
| Temps et histoire | Pourquoi la même vue admet-elle deux suites ? |
| Conservation | Qu'est-ce qui doit survivre à une transformation ? |
| Ressources | Un appui ou une observation peut-il être réutilisé ? |
| Équivalences | Deux moyens se remplacent-ils pour cette fonction et cette durée ? |
| Représentations | Quel autre découpage de la scène expose une relation utile ? |
| Incertitude | Quelle mesure pourrait départager des choix futurs ? |
| Buts et intentions | Quelle observation permettrait de réviser la finalité supposée ? |
| Invention conceptuelle | Quelle propriété encore absente produirait une distinction testable ? |
| Métacognition | De quelle donnée une méthode a-t-elle besoin pour répondre ? |
| Stratégies | Quand suspendre un projet et comment le reprendre sans perdre ses acquis ? |

Pour chaque lacune, consigner l'expression actuelle, le cas qui la met en défaut, le calcul implicite éventuel et la tentative de reconstruction par les moyens existants. Classer la réponse en réutilisation, enrichissement d'un archétype, liaison nouvelle, composition temporaire, fusion de doublons, primitive nouvelle ou question ouverte.

**Admission d'une primitive.** Exiger un besoin non couvert, une sémantique typée, une distinction avec le voisin le plus proche, un exemple positif, un contre-exemple, une prédiction contrôlable, un consommateur et un retrait mesurable. Séparer la durée de vie d'une hypothèse de partie de celle d'une connaissance validée. Une composition fréquente ne doit pas devenir une fiche permanente par simple répétition. Réexaminer le passage à 1 800 formes seulement si les besoins documentés le justifient.

## 8. Instrumentation et preuve causale

### Relevé minimal par occasion

Relier par identifiants locaux les événements suivants, en séparant la trace avant décision du retour ultérieur. Conserver les valeurs calculées, les alternatives et leur provenance. Dériver l'explication lisible des faits de la trace.

| Moment | Champs à restituer |
|---|---|
| Avant la difficulté | Identifiant d'épisode, état public, budget, interprétation, projet, but, prédiction et preuves |
| Au blocage | Premier prérequis absent, inconnu, incompatible ou réfuté, source de la question, hypothèses concurrentes |
| À la transformation | Opérateur, variables liées, propriétés conservées, relation créée ou retirée, coût et autres possibilités |
| Avant le geste | Futurs comparés, geste initial, proposition, décision effective, droit d'agir, raison du choix ou du refus |
| Après le geste | Observation, effet du plan, autres effets, contradiction, révision locale, suite conservée ou recalculée |
| Après le rejeu | Version, conditions de retrait, résultat du témoin, premier écart, crédit, pertes, actions, CPU, mémoire |

Pour chaque absence de progrès, localiser la première rupture. Les causes candidates comprennent une scène non reconnue, un but incertain, un besoin non détecté, un concept inexprimable, une méthode non retrouvée, un candidat écarté, une action indisponible, une limite de calcul, une prévision fausse, une occasion manquée et une abstention justifiée. Ne pas regrouper une abstention volontaire avec un échec de calcul.

### Mesures et comparabilité

- Rapporter les occurrences par geste, mais aussi les épisodes, situations distinctes et jeux concernés. Distinguer une panne répétée cent fois de cent difficultés différentes. Indiquer le dénominateur à chaque étape.
- Utiliser les mêmes préfixes publics pour comparer couverture, qualité des lectures et coût avant divergence. Dès que deux politiques choisissent des gestes différents, exécuter chacune dans l'environnement natif à partir du même départ.
- Mesurer séparément question créée, connaissance acquise, hypothèses éliminées, possibilité nouvelle, décision modifiée, réussite attribuable et transfert. Une meilleure prévision peut ne servir à aucun geste.
- Pour deux capacités en interaction, comparer les quatre conditions, aucune, chacune seule et les deux ensemble. Publier les gains et les pertes par jeu ouvert. Sur le masqué, conserver les agrégats permis. Une interaction concentrée dans un seul jeu reste locale.
- Versionner le SHA, la politique, les paramètres, les graines éventuelles, les capacités retirées, le budget et les commandes de reproduction. Vérifier les empreintes de trajectoire. Séparer développement, transformations, énigmes synthétiques et généralisation native.

## 9. Jalons et décisions de poursuite

| Série | Point de comparaison | Jalons exploratoires |
|---|---|---|
| Lecteur autonome, dix départs ouverts | 41/80 avant la régression U646 | Rétablir 41, obtenir un premier gain imputable, puis viser 60 et 80 |
| Pilote avec privation définie dans U644 | 39/80 | Dépasser le témoin à privation identique, puis viser 60 et 80 |
| Pilote intact, mêmes dix jeux | 80/80 | Conserver les crédits et mesurer le coût ainsi que les différences de décision |
| Lecture de scène et ressources | U641z, 49,5 % et 35,8 % des observations | Étudier une division par deux sur dénominateurs comparables, sans déplacer les échecs vers une autre catégorie |
| Panel indépendant | U447z, 62/138 et 455/931 | Première nouvelle réussite admissible puis 5 et 10. Afficher les pertes et les gains nets séparément. |

Ces jalons ne sont ni des prévisions ni des seuils de publication. Un nouveau niveau indépendant est déjà une information à signaler même si le jeu reste incomplet. Ne pas optimiser le nombre de questions ou de formes appelées au détriment du progrès.

**Règles de réorientation.** Si la situation n'est pas lue, agir sur A. Si le moyen manque malgré une lecture adéquate, examiner B puis C. Si l'information est présente mais ignorée, privilégier D. Si l'accès à une méthode est possible mais trop tardif, isoler E. Si le mécanisme paraît utile uniquement sur un cas connu, renforcer F avant d'ajouter des formes. Si les gains se limitent au calcul, conserver l'optimisation et rouvrir la question de la résolution.

## 10. Première remise attendue et rythme des bilans

Commencer maintenant par le lot 1 et le premier essai de construction d'un moyen absent du lot 2, en continuité des travaux engagés. Une première remise comprend un protocole daté, un cas d'intervention, une abstention motivée, une comparaison au témoin, le premier écart causal ou son absence, le coût et le prochain contre-exemple. Poursuivre ensuite les lots autorisés en fonction des résultats, sans attendre d'avoir complété l'inventaire.

À chaque livraison, transmettre à Yannick et à la conversation coordinatrice « GSA — Stratégie et enrichissement par archétypes » le bilan avec lien durable, SHA et limites. Répondre explicitement aux questions suivantes.

1. Qu'est-ce que GSA ne pouvait initialement ni représenter ni envisager ?
2. Quelle information publique lui a permis de détecter lui-même cette insuffisance ?
3. Qu'a-t-il inventé ou recomposé et qu'avait-on encore fourni par programmation ?
4. Quelle première décision a changé, avec quelle observation attendue et quelle conséquence réelle ?
5. Quel contrôle de retrait ou de calcul direct permet d'attribuer le résultat ?
6. Quelles pertes, quels coûts, quelle progression sur chaque périmètre et quelle incertitude subsistent ?
7. Quelle prochaine expérience pourrait invalider l'explication retenue ?

**Critère final.** Démontrer sur une situation réservée qu'à ressources comparables, une difficulté détectée dans le modèle a conduit GSA à construire une possibilité auparavant absente, à la vérifier et à en tirer une décision gagnante, sans indication externe de la méthode ou de l'ordre à suivre.
