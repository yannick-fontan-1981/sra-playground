# GSA · Un moteur symbolique général, composable et vérifiable

**Plan du 16 décembre 2026 · U0 à U9 · [bilan et preuves](universal/README.md) · [suivi des 267 capacités](universal/REGISTRE-267.md).** Ce document remplace l’ordre de priorité des lots C. Les résultats acquis restent des références. C19 et C20 sont suspendus. Un prototype peut être repris pour éprouver une opération générale. Aucune victoire particulière ne conditionne la suite.

## Le résultat que l’on cherche

Face à un univers inédit, l’agent doit pouvoir exprimer ce qu’il observe et ce qu’il ignore, produire plusieurs explications, retrouver un raisonnement utile ailleurs, imaginer un test qui les départage, réviser ses concepts, composer un plan et expliquer pourquoi il change d’avis. On doit pouvoir remplacer une grille par un flux d’événements ou un système de relations sans réécrire ce raisonnement.

**Complet** se mesure par rapport à une version publiée du répertoire, à des domaines déclarés et à des épreuves reproductibles. **Universel** est l’ambition de transférer les opérations et d’étendre le langage quand il manque un concept. Une batterie finie ne certifie pas tous les mondes possibles. Tout calcul annonce ses hypothèses et ses limites. « Inconnu », « contradictoire » et « budget épuisé » restent distinguables.

### Pourquoi changer de cap

- [C5](INVENTAIRE.md) a posé 267 questions réparties en 28 familles. Ses 71 appuis, 18 modules ou usages de laboratoire, 3 contrôles externes, 156 points à vérifier et 19 extensions décrivent le repérage initial. Le niveau actuel de maîtrise reste à mesurer.
- [C8–C10](C8-C10.md) ont montré un choix de méthode pertinent depuis une autre famille. Sur DIM2, le bon choix générique et le rappel aboutissent au même parcours de 66 gestes. Gain marginal mesuré nul. Une seule source et une cible déjà étudiée limitent la conclusion.
- Les gains de résolution servent de tests de conservation. L’effort premier va à la découverte autonome, au transfert et aux capacités qui manquent pour les faire fonctionner.

## Une première expérience qui dicte l’architecture

Une grille présente trois acteurs et trois places. Un atelier décrit par des événements comporte trois outils et trois postes. Un graphe contient trois producteurs et trois consommateurs. Le vocabulaire et les identifiants changent. Le moteur ignore si seule la quantité compte, si toute affectation distincte suffit ou si chaque paire doit être compatible.

1. Partant des observations publiques, construire plusieurs découpages et repérer l’égalité des effectifs. Conserver aussi la possibilité d’une coïncidence.
2. Retrouver ailleurs une **question** utile. L’échange de deux rôles conserve le nombre de places occupées. Change-t-il le résultat ? Si aucun échange n’est accessible, chercher une autre intervention ou signaler que les modèles restent indiscernables.
3. Écrire les prédictions avant l’essai. Un échange accepté réfute une correspondance unique pour ces deux rôles. Il laisse ouvertes plusieurs autres lois. Un échec peut venir de l’accès au poste. Contrôler le trajet et les effets parasites.
4. Si l’exclusivité reste plausible, tester une réutilisation. Comparer ensuite les affectations autorisées, puis vérifier leur réalisation dans le temps.
5. Introduire un leurre de même apparence où la réutilisation est permise. Vérifier que l’agent abandonne l’exclusivité sans perdre les autres acquis. Dans un second monde, laisser la règle dépendre de l’historique.

Les exemples servent à concevoir les tests. Garder d’autres familles secrètes pendant le développement. Ne fournir au moteur ni la partition des rôles, ni la loi, ni le choix de la permutation. Tester séparément le raisonnement sur faits fournis et son autonomie depuis l’observation brute. La différence localise une difficulté de perception. U2 et U9 éprouvent certains éléments de cette expérience. La découverte autonome de toute la partition des rôles, depuis trois représentations brutes et sans adaptateur de domaine, reste ouverte.

## Dix lots bornés

Chaque famille a un responsable principal. Une capacité utile intervient dès le premier essai qui l’exige. Les numéros indiquent l’ordre des bilans. Les décomptes indiquent le périmètre à examiner, sans préjuger des validations.

| Lot | Familles | Questions | Livraison et épreuve décisive |
|---|---|---:|---|
| U0 · Mesure et diagnostic | X | 9 | Registre des 267 entrées, état de référence figé, témoins et première trace de bout en bout. Retirer une preuve, détecter une fuite et localiser la première décision modifiée. |
| U1 · Langage et preuves | A E F G | 40 | Réutiliser Logos pour les termes, types, relations, jointures, quantificateurs, règles, égalités, nombres et ensembles. Deux preuves indépendantes soutiennent une conclusion. En retirer une, puis les deux. Isoler une contradiction et vérifier une récursion bornée. |
| U2 · Analogie autonome | O AA AB | 30 | Mémoire de cas, de schémas et d’efficacité des méthodes. Transférer une question ou une opération, prédire un effet inédit, reconnaître un faux ami et mesurer l’avantage face au meilleur choix générique. |
| U3 · Construction du monde observé | B C D H I | 47 | Segmentation, identité, mémoire adressable, espace et temps. Retrouver un rôle à travers occultation, transformation et retard. Garder plusieurs identités lorsque les traces ne permettent pas de choisir. |
| U4 · Explication et expérience | J K L M T | 47 | Causalité, incertitude, états cachés, abduction, induction et intervention. Même image, deux historiques. Prédire puis départager temporisation, état interne et cause externe. Vérifier aussi un cas indécidable avec les actions disponibles. |
| U5 · Invention et refonte | N U V | 26 | Inventer prédicats, variables, procédures et représentations. Mettre tous les modèles initiaux en défaut. Exiger une prédiction nouvelle hors apprentissage, pénaliser la mémorisation et tester le retour à l’ancien modèle. |
| U6 · Buts et plans | P Q R S | 39 | Inférer les buts, propager les contraintes, remonter les préconditions, simuler et corriger un plan. Comparer le retrait ou le remplacement d’une action différée, y compris quand deux actions ne servent qu’ensemble. |
| U7 · Métacognition | W | 9 | Choisir entre méthodes, chercher, demander une observation, agir ou s’abstenir. Injecter une erreur d’identité puis de loi, vérifier que le diagnostic change et que le budget va à l’organe utile. |
| U8 · Limites de domaine | Y Z | 20 | Éprouver les intentions et croyances d’autrui, la stratégie, les normes, les langages, la preuve, le calcul exact et les dynamiques hybrides. Pour chaque entrée, implémenter et tester l’opération ou déclarer précisément la lacune. |
| U9 · Qualification croisée | Toutes | 0 | Rejouer le registre figé, les combinaisons inédites et les témoins trompeurs. Vérifier les régressions et publier les limites par famille. Aucun double comptage. |

**Total des responsabilités principales · 267.** U0 met en place le suivi de toutes les lignes. U1 commence par le minimum nécessaire à U2. Dès U0, une première comparaison sans mémoire et avec rappel existant fixe le témoin. Dès U1, rejouer une analogie simple avec preuves rétractables. Le premier bilan de transfert arrive en U2 même si d’autres opérations logiques restent à construire. Chaque bilan garde les manques ouverts et les rattache à une épreuve précise. U9 clôt la campagne, sans transformer les lacunes en validations.

## Comment les organes coopèrent

Conserver le moteur natif, ses observations publiques et son canal unique d’action. Adapter les modules existants autour d’une mémoire de travail commune. Chaque opération déclare ce qu’elle sait lire, produire et réfuter, sa portée, ses prérequis, son coût limite et son motif d’arrêt. Les spécialistes restent interchangeables dès lors qu’ils rendent le même type de résultat vérifiable.

| Objet partagé | Ce que le destinataire doit pouvoir faire |
|---|---|
| Fait daté et provenance | Distinguer observation, inférence, rappel et simulation. Retrouver les sources indépendantes d’une conclusion. |
| Question et modèles rivaux | Demander une preuve, porter plusieurs interprétations, publier une prédiction datée et le résultat qui la réfuterait. |
| But, contraintes et proposition | Relier une expérience ou un plan au but, signaler ses risques, ses coûts et les mondes où il échoue. |
| Décision et retour | Comparer avec le témoin, corriger les dépendances touchées, archiver les erreurs et réévaluer la méthode après changement de version. |

À chaque cycle, vérifier les observations, réviser les justifications, sélectionner la question qui bloque, demander des propositions concurrentes, arbitrer sous budget puis confronter la prédiction au retour. Une simulation ne confirme jamais sa propre hypothèse. Une seule observation reproduite par plusieurs modules garde une seule provenance. Prévoir une voie simple sans rappel et une voie indépendante de contrôle. En cas de désaccord, chercher un test discriminant avant de voter.

**Les [28 cohérences](../causal-01/COHERENCES.md) traversent les lots.** Pour chacune, tracer l’indice, l’opération qui le détecte, les hypothèses rivales, le but ou l’expérience proposé, sa priorité, la décision effective et son retour. Exiger un déclenchement valide, un cas voisin où s’abstenir et un retrait qui mesure l’influence. Distinguer les identifiants de cohérence et de capacité, par exemple `coherence/C01` et `capacite/C01`.

### Réemploi avant développement

- U0–U2 reprennent [la mesure des imports](../mesurer-imports.mjs), [le protocole d’analogie](ANALOGIE.md), [le filtrage des sources](held-methods.mjs), les termes, relations, épisodes et mémoires de méthodes existants. Examiner séparément les brouillons locaux d’inférence, de précédence et d’analogie. Ils ne constituent aucune preuve d’intégration.
- U3–U7 reprennent les modules de suivi et de permanence, d’états invisibles, d’expérimentation, de régression, de contribution causale et de procédures [dans l’algèbre TypeScript](../../../../src/sic/algebra). Rejouer les opérations sur deux représentations avant d’en extraire une interface partagée.
- Si une primitive manque, écrire sa sémantique et un petit oracle indépendant. Comparer ensuite réemploi, adaptation TypeScript et recours à un solveur de référence pour les tests. Éviter une réécriture globale. Les limites de calcul font partie du contrat.

## Protocole de preuve du transfert

**Trois mémoires, trois retraits séparés.** Un cas conserve les faits utiles et les échecs. Un schéma conserve une relation abstraite avec ses conditions. Une méthode conserve le problème rencontré et ce que l’opération a changé, y compris les interactions, son coût et sa version. Aucun souvenir ne vaut confirmation dans la cible.

1. L’évaluateur exclut la cible, ses variantes, ses dérivés et toute sa famille avant indexation, apprentissage, réglage et sélection des méthodes. Geler les partitions, budgets, graines et critères avant les essais. Les identifiants servent uniquement à l’évaluation.
2. Au même préfixe et à budget total égal, comparer politique générique sans mémoire externe, ressemblance de surface, cas structurés, schémas seuls, méthodes seules, combinaison et souvenirs permutés. Choisir la meilleure politique générique sur validation séparée. Inclure le coût de récupération et de vérification.
3. Mesurer séparément les prédictions justes et fausses, les observations nécessaires avant identification, les décisions changées, les transferts nuisibles, les coûts et le résultat final. Pour chaque paire, calculer le gain de réussite et, à réussite comparable, l’économie d’expériences. Publier les écarts par famille, leurs effectifs et leur incertitude. Un gain de vitesse reste un gain de vitesse.
4. Exiger une trace reliant souvenir, hypothèse, essai et retour. Rejouer sans ce souvenir et avec un souvenir trompeur. Tester aussi la recombinaison de deux méthodes jamais vues ensemble. Si le retrait simple est neutre, retirer les deux puis chacune pour distinguer redondance et complémentarité.
5. **Seuil proposé pour parler de transfert utile** · gain sur le critère principal fixé à l’avance, reproduit dans au moins deux familles réservées dont une hors grille, sans dépasser les limites de régression annoncées avant essai. Si les données restent trop rares ou incertaines, conclure « non établi ». Si un test réservé sert à corriger le moteur, le déplacer en développement et renouveler la réserve.

## Tableau de bord et arbitrage

Chaque entrée conserve son identifiant, sa définition, ses dépendances, ses opérations et versions, ses preuves, son test positif, son contre-exemple, son essai réservé, son dernier échec et le prochain test discriminant. Les preuves expirent si leurs dépendances changent. La qualification d’un outil de contrôle porte sur sa détection d’erreurs injectées. Elle ne donne aucun crédit d’autonomie au moteur.

| Axe indépendant | Question de contrôle |
|---|---|
| Correction | L’opération satisfait-elle son contrat, y compris aux limites et sur contre-exemple ? |
| Accessibilité | Le moteur l’appelle-t-il spontanément au moment pertinent et sait-il s’en abstenir ? |
| Influence | Le retrait change-t-il le raisonnement ou le choix, et dans quel sens ? |
| Transfert | L’effet se reproduit-il sur une structure réservée avec un autre vocabulaire ou une autre modalité ? |
| Robustesse et coût | Quelles perturbations, limites de budget ou pertes d’un organe le moteur supporte-t-il ? |

Afficher par famille les nombres de preuves valides, échecs, absences d’essai, résultats indécis et exclusions justifiées. Garder le dénominateur initial visible. Une famille entière manquante reste visible même si la moyenne globale est élevée. Réserver l’expression « répertoire complet sur ce périmètre » aux entrées satisfaisant tous leurs critères applicables, avec exclusions explicites. Ne jamais convertir les 267 lignes en pourcentage d’intelligence.

**Ordre de choix du travail suivant.** Corriger d’abord toute fuite ou preuve invalide. Chercher ensuite la première rupture qui explique des échecs dans plusieurs familles. Sur le même préfixe, substituer en diagnostic une perception correcte, une hypothèse ou un plan à la fois. Ces aides restent hors moteur et hors score. Privilégier la correction qui débloque le plus de situations différentes à coût comparable. Si aucun mécanisme connu ne suffit, ouvrir une question de capacité avec contre-exemple et maintenir une liste des échecs inexpliqués.

**Fin de chaque lot.** Publier la différence du registre, une trace réussie et une trace réfutée, la meilleure comparaison générique, les régressions, le coût et la décision de poursuivre, corriger ou suspendre. Réutiliser les traces courtes en développement. Réserver les campagnes longues aux changements du moteur qui les exigent et à la qualification. Les jeux connus, dont SS12, SS17, DIMS et DIM2, restent des témoins de continuité. Un niveau gagné seul ne valide aucun lot.

## Décision après U9

Le premier parcours du répertoire est terminé. Les 267 questions ont un essai portant sur au moins un aspect. La [matrice par famille et par question](universal/REGISTRE-267.md) garde visibles 977 couples capacité et axe non testés sur 1 335. Aucune entrée ne réunit les cinq axes positifs. Les lots de progression par niveau C19 et C20 restent suspendus.

### Priorité 1 · Comparer la mémoire externe et la meilleure méthode locale

Le rappel inter-univers a une preuve positive de transfert sur un aspect de 15 entrées sur 30. Son avantage sur le choix d’expériences disparaît avec le témoin local renforcé. Le prochain travail porte d’abord sur O06, AA04, AB04 et W08, dont les mesures d’influence sont indécises. Identifier les situations où un autre univers apporte une expérience inaccessible ou coûteuse localement. Les isoler d’après les informations disponibles avant l’action. Écarter les jeux apparentés et leurs dérivés avant tout apprentissage, réserver de nouvelles familles et comparer le même départ avec rappel, sans rappel et avec souvenirs permutés. Mesurer les effets nuisibles même quand le résultat final reste identique.

### Priorité 2 · Transformer les erreurs du modèle en questions

Les appuis partagés ont changé une décision native. Le modèle de mouvement reste en difficulté devant des zones disjointes qui bougent ensemble et des effets éloignés. Décomposer les modifications après une commande en plusieurs couches concurrentes. Garder séparées la présence, l’arrivée et la direction de franchissement. Rejouer SS05 et SS08 comme exemples de développement. Exiger une prédiction complète et une expérience de réfutation sur d’autres mondes réservés. Compter les omissions, les erreurs et les arrêts trop tôt.

### Priorité 3 · Vérifier la coopération dans le joueur

L’inventaire statique, la réussite isolée et une décision du joueur sont trois mesures différentes. Conserver une trace de ce qui déclenche ou bloque chaque rappel, des modèles retenus, de la question choisie et du retour. Tester son retrait au même préfixe. Les essais actuels de sélection de méthode réduisent le coût des comparaisons en laboratoire. Avant de confier au rappel un rôle dans le joueur, vérifier que le gain se maintient à budget égal, coût de recherche compris. Les 28 cohérences attendues restent une liste distincte dont les décisions natives sont à attester séparément.
