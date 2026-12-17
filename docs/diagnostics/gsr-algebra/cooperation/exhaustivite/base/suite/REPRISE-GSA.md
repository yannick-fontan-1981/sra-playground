# REPRISE-GSA · Après B124, consolidation GI01

## 1. Références durables et règle de reprise

- Dépôt : https://github.com/yannick-fontan-1981/sra-playground
- Branche de recherche : `feat/gsa-world-models`.
- Base d'entrée vérifiée : `b807736559edbd17fa692afabec1f43350bd4593`.
- **Dernière référence Git vérifiée lors de cette rédaction : `3c5234a078d79c46927723e53eb0c988b1479888`.** Elle contient les programmes, preuves B119–B123, matrice des 46 contrats et reçu des essais. Les dix blobs ont été comparés avec leurs fichiers locaux.
- Ce document, B124 et le sommaire sont ajoutés par un commit documentaire descendant. **Toujours relire la tête distante actuelle et poursuivre depuis elle**, plutôt que revenir au commit de résultats. Une référence de tête plus récente est attendue après cette livraison documentaire.
- Répertoire : `docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/`.

Les lots B119–B124 sont achevés au sens de leur programme de recherche : audit des 46 fiches, constructions communes, preuves, contre-exemples, contrôles et bilan. **Les 46 capacités ne sont pas intégralement réduites.** Le joueur, les jeux et le site n'ont pas été modifiés. Aucun merge sur `main` n'a été effectué. La branche de recherche est la mémoire de cette livraison.

Avant toute modification, lire les `AGENTS.md` applicables, vérifier les références distantes, l'état du checkout et les éventuels changements étrangers. Préserver ces changements. Ne pas utiliser de réinitialisation destructive pour retrouver les références ci-dessus. Si la numérotation B125 est déjà occupée, reprendre le dernier lot réellement intégré et réserver les numéros suivants.

## 2. Fichiers à lire et fichiers livrés

Lecture courte initiale :

1. `B124.md` : résultat scientifique, compteurs et prochaines obligations.
2. `B119.md` et les seules entrées utiles de `gi01-matrice.json`.
3. `B120-B122.md` : contrats et preuves des trois programmes E07.
4. `B123.md` : limites de croissance, monotonie, anonymat et information.
5. `B123-RECHERCHE.md` : quatrième construction E07 + S et protocole de budget.

Fichiers créés par B119–B124 :

- `B119.md`
- `B120-B122.md`
- `B123.md`
- `B123-RECHERCHE.md`
- `B124.md`
- `gi01-matrice.json`
- `gi01.mjs`
- `gi01-recherche.mjs`
- `controle-gi01.mjs`
- `controle-gi01-recherche.mjs`
- `gi01-resultats.json`
- `REPRISE-GSA.md`

Fichier existant modifié : `README.md`, pour les liens de bilan et les commandes de reproduction. Les index B104/B72 et les compteurs historiques n'ont pas été réécrits pour donner artificiellement de nouveaux statuts.

Sources à réutiliser : `B103.md`, `INDEX-B104.md`, `INDEX-B72.md`, `../OPERATIONS.md`, `../voies.txt`, `B72-B76.md`, `B107-B112.md`, `B113-B118.md`, puis les lignes du catalogue concernées. Les preuves et programmes antérieurs restent disponibles ; ne pas reconstruire tout le corpus sans raison.

## 3. État exact de la connaissance

La candidate de référence reste E07 + S, avec C selon le contrat d'information négative. E07 seul couvre plusieurs fragments finis où domaine, ordre et deux polarités sont déjà disponibles. C ne doit pas être retiré en faisant calculer les absences par l'adaptateur. S n'est pas nécessaire par le seul fait qu'une méthode historique utilisait `liste`.

| Compteur | Valeur conservée |
|---|---:|
| Catalogue | 443 |
| Traductions historiques établies | 47 |
| Contrats à justifier intégralement | 396 |
| Groupes de consolidation | 31 |
| Combinaisons exactes de dépendances | 69 |
| GI01 audité | 46 : 2 décisions, 5 familles, 5 relations, 34 témoins |
| Constructions mathématiques nouvelles de B119–B124 | 4 |
| Fragments directement exercés | 5 |
| Applications conditionnelles supplémentaires | 4 |
| Nouvelles promotions intégrales | **0** |

### Constructions utilisables

`minimalWitness(gates, output, variableCount, options)` reçoit un circuit acyclique monotone ET/OU. E07 évalue et supprime des variables dans l'ordre fourni. Il retourne un support minimal par inclusion ou un certificat d'insatisfiabilité du circuit. Fournir un circuit de domaine correct reste une obligation. Le résultat n'est pas nécessairement de cardinalité minimum.

`determinants(rows, labels, options)` reçoit des données binaires complètes. E07 construit les clauses de différences entre lignes de cibles opposées. La famille des sous-ensembles rencontrant toutes ces clauses est exactement celle des déterminants observés. Le programme construit aussi un témoin minimal et décide l'appartenance d'un candidat fourni. Il ne généralise pas automatiquement au monde et n'individualise pas tous les déterminants minimaux.

`stableMatching(menPreferences, womenPreferences, options)` reçoit deux populations équilibrées aux préférences strictes complètes. E07 réalise la proposition différée et produit un appariement stable optimal pour les proposeurs. Les n² tours sont codés par paires de positions déjà présentes. L'adaptateur ne choisit pas les partenaires. Ties, capacités, populations déséquilibrées et autres modèles sont hors contrat.

`booleanSearch(circuit, {mode, maxCandidates})` génère et évalue les valuations dans un programme positif E07 + S. Le mode `first` produit le premier modèle ou une absence prouvée après épuisement. Le mode `all` produit la famille explicite et distingue sa complétude. Un résultat `satisfiable` peut coexister avec une famille incomplète ; `unknown` n'est jamais une réfutation. Le compteur JavaScript reste matériellement borné aux entiers sûrs, contrairement à la sémantique mathématique de S.

Les fragments directement exercés concernent **M01, E8-08, Q06, Z11, E2-01**. Les applications conditionnelles concernent **F06, L03, L05, X07**. Ne pas écrire « neuf capacités réduites intégralement ». Le minimiseur ne construit pas seul le prédicat d'inconsistance, de diagnostic, d'explication ou de conservation d'un défaut.

## 4. Contrôles et résultats reproductibles

Depuis `suite/` avec Node 24, les trois commandes principales sont :

```sh
node consolidation.mjs
node controle-gi01.mjs
node controle-gi01-recherche.mjs
```

Pour ne relancer qu'un sous-banc pertinent :

```sh
node controle-gi01.mjs --only catalogue
node controle-gi01.mjs --only circuits
node controle-gi01.mjs --only determinants
node controle-gi01.mjs --only stable
node controle-gi01.mjs --only limits
```

Résultats exécutés et enregistrés dans `gi01-resultats.json` : 31 fonctions monotones, 400 appels ; 5 054 tables/cibles et 37 477 requêtes d'appartenance ; appariements exhaustifs jusqu'à taille 2, 648 profils de taille 3 sur trois côtés proposeurs fixés, 36 renommages et 48 exemples de taille 4 ; 278 fonctions booléennes et 5 356 requêtes sur modes et budgets ; une famille explicite de 256 modèles ; limites et égalité des 46 identifiants. Les tests de taille 3 des appariements ne couvrent pas tous les profils.

Le reçu donne les empreintes des scripts effectivement exécutés. Le premier banc a pris environ 12,41 s et le second 6,55 s sur le runtime local de cette session. Ce ne sont pas des comparaisons normalisées de performance. Le pic mémoire n'a pas été mesuré. Les tests sont destinés à la correction des constructions, sans campagne de jeux.

Les dix programmes prioritaires antérieurs ont été retrouvés et leurs contrôles pertinents exécutés avec succès, notamment couplages, arbres, concepts, expressions, extrêmes, bornes GI04, dérivations GI04 et consolidation. Une installation partielle du dossier local peut faire échouer les vérifications de liens de `carte.mjs` ; utiliser le dépôt complet pour la reprise, sans modifier le contrôle afin de masquer des fichiers absents.

## 5. Obstacles qu'il faut conserver explicitement

- La matrice de compatibilités locales ne suffit pas aux contraintes conjointes. Garder injection, ressources partagées et égalités de variables dans la représentation.
- Un ordre ou des bits négatifs sont une information d'entrée. Leur calcul ne doit pas être dissimulé dans un décodeur.
- « Minimal par inclusion », « de taille minimum », « 1-minimal » et « plus petit élément » sont différents. X07 peut être non monotone. E25-04 peut avoir plusieurs partitions minimales incomparables.
- Une famille exacte compacte doit déclarer ses services effectifs ; une formule dont les modèles sont les solutions ne constitue pas automatiquement un solveur.
- L'acceptation sceptique dans les extensions préférées E4-02 exige de traiter la maximalité. Un ensemble admissible omettant un argument n'est pas à lui seul un contre-exemple sceptique.
- Les plans doivent respecter les observations effectivement disponibles. Des plans distincts choisis selon le monde caché ne forment pas nécessairement une politique exécutable.
- Une absence observée pendant un préfixe de calcul ne prouve ni impossibilité ni fin de famille.
- Une croissance de sortie explicite établit une nécessité relative de création d'adresses, pas une nécessité de S pour toute décision ou tout témoin.
- L'expressivité universelle relative à un codage ne fournit ni les lois physiques, ni une convention de langue, ni les préférences, ni la vérité d'une cause cachée.

## 6. Programme recommandé B125–B130

Les numéros restent à vérifier sur la branche distante avant usage. Adapter les lots aux résultats, sans transformer une limite découverte en validation.

| Lot proposé | Travail | Condition d'achèvement |
|---|---|---|
| B125 | Fixer les contrats complets de G02 et E3-03 depuis leurs sources, avec cas vides, entrée positive/polarisée, clés et ordre | Entrées/sorties formelles, frontières de représentation, obligations intégrales explicites ; tests qui distinguent contrat complet et variante restreinte |
| B126 | Composer les règles de G02/E3-03 depuis les entrées admises et auditer le décodeur | Preuves uniformes, coût de préparation compté, juge exhaustif indépendant ; promotion uniquement si toutes les obligations du contrat sont satisfaites |
| B127 | Reprendre Q02 et E8-08 : obligations d'affectation et modèle exact de préférences | Comparaison avec les noyaux existants, variantes négatives, preuve des éventuelles restrictions ; pas de changement tacite de sémantique pour obtenir une promotion |
| B128 | Construire un prédicat monotone depuis un fragment de règles de domaine pour F06/L05 | Circuit ou calcul E07 réellement produit depuis la théorie, ni oracle ni verdict précalculé ; coût et préservation sémantique démontrés |
| B129 | Composer ce prédicat avec GI01-MIN et confronter des diagnostics ou conflits minimaux à un juge indépendant | Cas positifs/négatifs/non monotones, retraits, contre-exemples de cardinalité et budget ; comparaison avec calcul direct |
| B130 | Consolider la portée exacte et décider de poursuivre GI01 ou de passer à GI03 | Compteurs séparant intégral, conditionnel, partiel et ouvert ; reçu d'exécution et reprise actualisée |

Estimation de planification : 3–5 petits lots pour les quatre premiers contrats candidats à consolidation, puis 2–4 pour une composition de domaine et ses contre-exemples. Réviser après B125. Ne pas extrapoler une date de fermeture des 396 contrats à partir du nombre de tests ; certaines obligations portent sur une information absente ou une question mathématique non résolue.

## 7. Prompt autonome à copier

```text
# GSA — Reprendre après B124 et fermer les contrats de domaine

Reprends réellement le dépôt yannick-fontan-1981/sra-playground,
branche feat/gsa-world-models, sans travailler sur main.

Dernier commit de résultats vérifié lors de la rédaction de cette transmission :
3c5234a078d79c46927723e53eb0c988b1479888.
Un commit documentaire descendant ajoute B124.md, REPRISE-GSA.md et le sommaire.
Vérifie la tête distante et reprends la version la plus récente, en préservant
les travaux existants. Lis les AGENTS.md applicables. Vérifie que B125 est libre.

Répertoire :
docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/

Lis d'abord REPRISE-GSA.md, B124.md et les seules entrées pertinentes de
gi01-matrice.json, puis les preuves et sources nécessaires.

État strict : 443 capacités ; 47 traductions historiques établies ;
396 contrats encore à justifier intégralement ; 31 groupes et 69 profils.
B119–B124 ont audité les 46 capacités GI01 et livré 4 constructions formelles :
minimalWitness, determinants, stableMatching avec E07 seul ;
booleanSearch avec E07+S, certificats d'épuisement et budgets indéterminés.
5 fragments directement exercés : M01, E8-08, Q06, Z11, E2-01.
4 applications conditionnelles : F06, L03, L05, X07, dont le prédicat de domaine
reste à construire. Aucune nouvelle promotion intégrale.

Reproduis les contrôles pertinents : node consolidation.mjs,
node controle-gi01.mjs, node controle-gi01-recherche.mjs.
Le reçu gi01-resultats.json contient les périmètres et empreintes testés.
N'assimile pas les 5 356 requêtes booléennes à 5 356 capacités, ni les 648 profils
de taille 3 à tous les profils d'appariement de cette taille.

Priorité : lever la distance entre contrat du catalogue et entrée du noyau.
Commence B125 par les contrats complets G02/E3-03, puis Q02/E8-08 ;
construis ensuite réellement le prédicat monotone d'un fragment déclaré
de F06/L05 avant de le transmettre au minimiseur. Le programme B125–B130
figure dans REPRISE-GSA.md ; adapte-le aux preuves et contre-exemples.

Pour chaque résultat : entrées/sorties formelles, construction algébrique,
générateurs réellement utilisés, correction, complétude, terminaison,
coûts, conditions, contre-exemples et juge indépendant sur petits domaines.
Ne déplace aucun solveur, complément, choix ou calcul de minimalité dans
l'hôte ou le décodeur. Une représentation compacte n'est pas une liste
explicite ; un budget épuisé n'est pas une preuve d'impossibilité.
Conserve la distinction entre minimalité par inclusion et cardinalité,
entre calculabilité et efficacité, et entre information et calcul.

Travaille seulement dans le chantier théorique. Aucun changement du joueur,
aucune campagne de jeux, aucun merge sur main et aucun déploiement du site.
Je t'autorise à créer/modifier les fichiers scientifiques et contrôles,
à effectuer des commits cohérents et à les pousser sur feat/gsa-world-models.
Vérifie les références distantes après chaque push. Si l'écriture est bloquée,
prépare un patch applicable sans prétendre l'avoir intégré.

Poursuis par petits lots jusqu'au bilan prévu, sans arrêt de confirmation
entre les opérations déjà autorisées. Mets à jour README, REPRISE-GSA,
la matrice et les reçus utiles. Termine par un bilan synthétique, les
compteurs stricts, les SHA complets vérifiés, les liens permanents,
l'estimation révisée du travail restant et un nouveau prompt autonome.
```
