# AN529–540 · Modèles explicatifs concurrents et généralisation causale

**Huit premiers niveaux franchis par une même stratégie autonome sur 137 jeux.** Le rappel exact AN527 en franchit six. Après un premier échec, l’arbitrage des modèles ajoute FITE et TRIA et conserve les douze essais réussis du témoin. Le résultat adaptatif est exploratoire, obtenu après examen des régressions. Il a été reproduit sur les mêmes jeux.

[Protocole préalable](AN529-PLAN.md) · [Résultats par jeu et par essai](AN540.json) · [Rejeux natifs](AN540-replay.json) · [Décisions](AN540-decisions.json) · [Substitutions](AN540-swaps.json).

## AN529–531 · Distinguer les rôles et les histoires

L’[audit](AN529.json) reprend les 87 rencontres et leurs premières erreurs sous rappel exact. Le déplacement de l’acteur dépend de la commande dans les 87 plans, celui de la cible aussi dans 11. Première divergence sur 30 arrêts relatifs, 14 écarts de direction, 7 d’amplitude, 16 pertes de liaison et 7 abstentions. Treize plans sans divergence relevée. Une signature perdue ne prouve aucun arrêt.

Sur 106 jeux dont les deux origines de calibration sont visuellement et publiquement identiques, six donnent au moins un retour différent après une même commande, soit 41 conflits. Le moteur sépare les retours par commande précédente lorsqu’elle suffit. Sinon, il indique l’ambiguïté et écarte le bonus de transfert. Un historique plus long, un aléa ou une variable cachée restent possibles.

## AN532–534 · Construire et comparer des explications

À partir de l’action et des deux images publiques, [effect-laws](../../../../../src/gsa/effect-laws.mjs) construit des programmes d’écriture simultanée. Ils expliquent quels sites changent et sous quelles conditions.

- **Fixe.** Refaire une écriture si son ancienne couleur est encore présente au même endroit.
- **Relatif.** Chercher un ensemble de sites d’une couleur ayant subi une translation rigide complète. Replacer les écritures par rapport à ce repère dans la scène courante. Repli sur la position fixe sans repère compatible.
- **Local.** Inventer des règles de la forme « si la couleur centrale et la couleur à un décalage donné sont celles observées, écrire la nouvelle couleur ». Les décalages candidats viennent du voisinage et des translations apprises. Pour une couleur source, choisir le décalage couvrant le plus d’écritures sans contre-exemple dans l’image d’apprentissage. Un seul site contradictoire invalide la règle concernée.
- **Inertie.** Prévoir la persistance de l’image.

[RivalEffects](../../../../../src/gsa/rival-effects.mjs) conserve les observations par commande, utilise le dernier exemple pour transférer et le rappel pour un état déjà rencontré. Pour deux ensembles de modifications prédites et observées, le score vaut deux fois la taille de l’intersection des couples (site, couleur) divisée par la somme des tailles. Deux ensembles vides valent un. Les prédictions sont évaluées avant apprentissage. Les scores cumulés par commande, les scores du jeu pondérés par 0,3 et un a priori fixe départagent les familles. L’expérience ne traverse pas les frontières entre jeux.

L’invention porte donc sur les règles instanciées, leurs conditions et leurs repères. La grammaire des quatre familles et les coefficients de décision sont fournis. Aucun identifiant de jeu ou de niveau ne décide de l’effet à appliquer.

## AN535–537 · Tester un contraste causal

[Expériences appariées](AN535.json). Rejouer le préfixe du premier essai du témoin, figer les prévisions, exécuter la commande du témoin, puis une alternative légale choisie sur la différence attendue et le désaccord des modèles. Refaire la première commande. Les trois branches partent du même historique vérifié. Les 137 contrôles se reproduisent en 873 gestes, préfixes compris. Ces données restent hors de l’apprentissage des parties de qualification.

119 jeux atteignent une scène absente de la calibration. Les 18 autres fournissent des contrôles de rappel. Trois sorties de niveau ou de cadre sont exclues de la comparaison spatiale. Sur les 116 paires inédites mesurables, 99 produisent une différence. On exige exactement les sites divergents et les deux couleurs dans l’ordre des commandes. Les changements communs aux deux réponses s’annulent.

| Prévision | Images exactes sur 232 | Contrastes exacts sur 116 | Contrastes non vides exacts sur 99 |
|---|---:|---:|---:|
| Inertie | 37 | 17 | 0 |
| Fixe | 43 | 18 | 6 |
| Locale | 39 | 14 | 5 |
| Relative | 48 | 24 | 13 |
| Arbitrage | 50 | 24 | 13 |

L’arbitrage obtient neuf contrastes non vides supplémentaires et en perd deux face au fixe. Face au relatif, un de plus et un de moins. Sur la réserve, quatre sur 26 contre trois pour le relatif et zéro pour le fixe. Une seule alternative est sondée par scène, choisie par le moteur. Ces proportions dépendent du protocole de sélection.

Sur les gestes du rappel exact, les prévisions produites en parallèle sont comparables à trajectoire constante. Pour 961 changements d’image lors d’une première observation de l’état public, l’arbitrage obtient 129 images futures exactes contre 118 en local, 77 en relatif et 4 en fixe. Sur les 243 changements de la réserve, 39 contre 34, 20 et 1. Même un choix a posteriori entre les quatre candidats n’en expliquerait que 159 sur 961. Enrichir les modèles reste prioritaire.

## AN538–540 · Décider et contrôler les gains

[Politique](../../../../../src/gsa/causal-revision.mjs). Le planificateur AN528 garde le rappel exact. Pour les commandes à transférer, il favorise un effet visible différent des autres et pénalise l’inertie prédite avec un accord d’au moins trois modèles sur quatre quand une autre commande semble agir. Le bras d’investigation privilégie aussi le désaccord lorsqu’il reste au moins trois gestes.

Calibration AN505 commune de 3 045 gestes, 102 jeux de développement et 35 de réserve déjà connus. Trois essais par jeu depuis le niveau 1 avec huit gestes maximum, mêmes premières commandes scellées et mêmes observations pour les préfixes identiques. Les dix variantes cumulent 32 381 gestes de qualification. Les variantes de famille imposent une prévision pour le classement mais gardent l’indice d’accord commun. Les quatre premières lignes sont la campagne initiale.

| Variante | Gestes | Jeux franchis | Essais réussis sur 411 | Essais gagnés / perdus face au rappel |
|---|---:|---:|---:|---:|
| Rappel exact | 3 231 | 6 | 12 | 0 / 0 |
| Repère relatif | 3 244 | 7 | 10 | 2 / 4 |
| Arbitrage immédiat | 3 244 | 8 | 11 | 2 / 3 |
| Arbitrage et curiosité | 3 242 | 8 | 11 | 2 / 3 |
| Position fixe | 3 244 | 8 | 11 | 3 / 4 |
| Voisinage local | 3 235 | 8 | 13 | 2 / 1 |
| Bonus décalés entre commandes | 3 236 | 6 | 11 | 0 / 1 |
| Éviter seulement l’inertie | 3 240 | 7 | 11 | 1 / 2 |
| Favoriser seulement le contraste | 3 234 | 6 | 11 | 0 / 1 |
| **Arbitrage après premier échec** | **3 231** | **8** | **14** | **2 / 0** |

L’arbitrage immédiat dégrade deux essais AS66 et un ONDE. La variante adaptative conserve le rappel sur le premier essai et sur les suivants si le premier réussit. Après échec, elle exploite les modèles appris dès le deuxième essai. Elle change les parcours de 83 jeux et franchit AS66, COMB, ELAS, FITE, GRAV, ONDE, REGN et TRIA. Sur la réserve, quatre jeux contre trois. Cette variante ajoutée après analyse doit être confirmée sur de nouveaux cas.

- **FITE**, deuxième essai, commandes `1 4 4 4 4 1 2 2`. À la dernière décision, seule la règle locale prévoit 11 écritures pour la commande 2. Les quatre modèles prévoient zéro pour la commande 4. Les deux termes du score sont nécessaires pour changer le choix ici. Remettre 4 fait échouer le parcours. Le passage de niveau interdit de vérifier ces 11 écritures sur le même plateau.
- **TRIA**, deuxième essai, commandes `1 5 5 1 2 2 1 3`. Aux gestes 5 et 7, la politique évite une commande prédite inerte. Remplacer séparément chaque choix par celui du rappel fait échouer le parcours à suffixe constant. Les deux images prédites sont pourtant inexactes. La seule pénalité d’inertie suffit aussi à franchir ce niveau.

Les substitutions portent sur l’arbitrage immédiat, qui retrouve les deux mêmes séquences que la variante adaptative. Sur ses huit passages, 231 substitutions légales, dont 66 conservent le passage. Les 21 séquences gagnantes distinctes des dix variantes sont rejouées au compteur natif. LS19 est atteint par le fixe et SPOR par le local. L’union de dix jeux exige plusieurs politiques. Aucun record historique sur les 923 niveaux n’en découle.

La curiosité modifie 156 choix dans 64 jeux. Sur 17 de ces gestes, au moins un modèle en désaccord prédit exactement la réponse. Sur 138, tous échouent. Un geste reste hors mesure. Aucun passage additionnel. Le désaccord seul est un mauvais guide quand toutes les explications omettent le même mécanisme.

## Reproduction

Depuis ce dossier, sous Node 24 avec les dépendances et le corpus du dépôt. Les exécutions sans `--write` comparent aux reçus conservés.

```powershell
node an529.mjs
node an535.mjs
foreach ($i in 0..2) {
  node an538.mjs --part=$i
  node an538.mjs --part=$i --control
  node an538.mjs --part=$i --adaptive
}
node an540.mjs
node an528-swaps.mjs --causal
node an540-decisions.mjs
node an540-replay.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

397 tests d’intégration réussis, dont les transferts sur des formes, couleurs, commandes et positions différentes, un doublon et des retours contradictoires. Nouvelle exécution des paires et des trois partitions adaptatives conforme aux reçus. Le contrôle auxiliaire `npm run test:sic-continuity` a été interrompu pendant WA30. La continuité SIC reste non vérifiée. Le banc GSA autonome n’utilise pas SIC et ne modifie pas le joueur livré.

## Reprise

AN541–552 proposés. Partir des 802 changements d’image où aucune des quatre propositions n’est exacte sur les 961 du témoin. Séparer la dynamique commune aux commandes de leurs effets propres et apprendre les exceptions de contact, d’apparition et de disparition. Réserver une expérience aux désaccords pour lesquels au moins une hypothèse a déjà réussi en contexte comparable. Tester le choix entre fixe, relatif et local avant le premier échec, avec la variante adaptative comme témoin et une nouvelle réserve. Vérifier séparément les pertes par essai, les passages et les contrastes non vides.
