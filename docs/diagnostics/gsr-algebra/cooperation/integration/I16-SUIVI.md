# I13 à I16b · Qu’est-ce qui a effectivement fait gagner SIC ?

**Cinq crédits récupérés sur SS12, aucune perte.** Une décision différente au geste 8 débloque le premier niveau. Le moteur commun résout ensuite quatre niveaux supplémentaires. Ces cinq niveaux avaient déjà été atteints dans les [travaux historiques](../C6-C7.md). Aucun inédit historique démontré. Le moteur hybride gagne 773 niveaux sur 923 et termine 113 des 137 jeux. Les 150 niveaux restants incluent ceux que l’agent n’a jamais atteints.

[Par jeu](I16b.csv) · [Par niveau](I16b-levels.csv) · [Décisions et tickets](I16b.json) · [Première campagne](I16.json) · [Générateur du tableau interactif](i16-view.mjs)

## Quel est le bon périmètre de priorité ?

| Politique | Crédits | Jeux terminés | Gestes | Limites de temps |
|---|---:|---:|---:|---:|
| I12 rejoué sur le SHA final | 767 | 112 | 23 455 | 3 |
| GSA prioritaire sur les comparaisons établies, puis SIC | 773 | 113 | 23 741 | 2 |
| Pilote GSA autonome sans planificateur SIC | 17 | 1 | 7 521 | 0 |

La référence conserve le GSA déjà présent dans I12. Ce contraste évalue l’apport supplémentaire de I13–I16b. Les 137 départs et les empreintes des préfixes communs concordent. Les 47 196 gestes natifs des deux bras ont chacun une prévision, un ticket, une commande appliquée et un retour réconciliés. La durée du pilote isolé et ses arrêts précoces ne mesurent pas une économie de calcul à tâche accomplie.

- **Version large écartée.** [23f9d2c4f](https://github.com/yannick-fontan-1981/sra-playground/commit/23f9d2c4fdf44d8877f1ee72259e4c2fef2697cb) a obtenu 762 contre 767. Un avantage appris de B sur A pouvait empêcher la préparation d’un troisième geste C. Sur DC22, le vote du geste 336 comparait ACTION1 à ACTION4 alors que le témoin préparait ACTION3. Onze crédits perdus sur CGWL (6), HDLE (3) et DC22 (2). Trois cohortes ont échoué, exchange-access, public-panel et guarded-passengers. Les reçus sans manifeste sont marqués comme tels.
- **Correction retenue.** [e9ed3c7d4](https://github.com/yannick-fontan-1981/sra-playground/commit/e9ed3c7d403e4366f9af2d283669f17bfb20cb94) calcule le vote GSA avant la sélection. Il a priorité si l’action que SIC remplacerait est précisément la commande comparée et que la décision est isolée, non engagée. Le contrôle des entrées, les protections, les retours et les tickets restent natifs. Les onze crédits sont restaurés. Parmi 43 votes anticipés observés sur les tickets, 39 sont laissés de côté et quatre admis. Sur DIM6 L4 (gestes 28 et 57), DIM3 L4 (6) et HDLE L6 (17), ces quatre votes produisent un changement visible, sans crédit dans les huit gestes et sans différer de I12. Aucun gain marginal attribuable à ce vote.
- **Limites de temps.** WA30 passe de 8 à 9 avec 610 gestes communs puis trois gestes supplémentaires. Le témoin expire. Aucun gain causal imputé. DIM3 et DIM4 expirent dans les deux bras, respectivement à trois et zéro crédits. DIMS reste à 1/9, DIM2 à 2/8, DIM5 à 2/6 et DIM6 à 3/8. Les 24 jeux incomplets sont filtrables dans le tableau.

## I13–I15 · Un plan trop long peut contenir une expérience réalisable

1. **Sous-but.** Le modèle de mouvement SIC propose un transfert projeté entre des acteurs et des destinations observés. Les commandes sont calibrées par leurs retours, les rôles restent des hypothèses. [GSA](../../../../../src/sic/gsa-projection.ts) extrait le préfixe jusqu’au premier transfert. Les commandes de sélection d’acteur comptent dans le coût. Le calcul est limité à 256 étapes, sur un objectif conjoint d’occupation non ordonné. Il ne traite pas toute la bibliothèque des 443 capacités.
2. **Contribution.** Pour la première transition et le premier transfert, GSA rejoue le modèle avec puis sans la transition, à suffixe fixé. Un suffixe devenu inexécutable s’arrête à son dernier état calculable. Une ambiguïté, une incohérence du rejeu complet ou un objectif illisible empêchent de passer outre le rejet de SIC. La fonction existante [contributions](../../../../../src/sic/algebra/causal-contribution.ts) calcule `(critères gagnés − perdus) × (coût complet + 1) + coût sans − coût avec`. Ce score ordinal dépend du modèle et du parcours. Il ne donne aucune probabilité de victoire.
3. **Simulation et révision.** Un plan complet trop long reste un témoin conditionnel si le sous-but tient dans le budget, si les deux omissions dégradent les critères et si leurs scores sont positifs. Le moteur peut alors tester sa première hypothèse. Il émet au plus 16 gestes à la fois et vérifie le résultat de chacun. Aucune rallonge du budget. Il conserve les mécanismes de révision existants de [motion-study](../../../../../src/sic/motion-study.ts).

**SS12 L1.** Après sept retours concordants dans le niveau, le contrôle de deux acteurs et deux destinations est suffisamment décrit pour simuler un transfert. Au geste 8, ACTION2 remplace ACTION1. Le plan complet coûte 75 gestes pour un solde de 73, mais son premier transfert coûte 58. Les scores de la première transition et du transfert valent 115 et 136. Le geste 8 concorde avec la prévision. Le 9 la contredit, le ticket est interrompu. Au geste 10, un nouveau calcul donne 68 gestes pour un solde de 71. Les commandes de transfert sont émises aux gestes 60 et 73. Les cinq crédits coûtent 77, 47, 68, 51 et 43 gestes. Le sixième niveau échoue en 80 gestes. Une seule divergence initiale produit ce gain en cascade.

**Contrôle physique local.** [77 suppressions individuelles](I16b-omit.json) depuis le début du niveau avec le distributeur public et sans replanification. La trace intacte reproduit chaque empreinte. Seule la suppression du geste 63 conserve le crédit en 76 gestes. Parmi les 76 autres suppressions, 70 suffixes vont au bout sans crédit et 6 ne peuvent pas se terminer. Retirer le geste 8, 60 ou 73 fait échouer le parcours. Ces contrefactuels mesurent une dépendance à suffixe fixé. Un essai exploratoire local qui laissait simplement passer le plan trop long avait lui aussi réussi L1 en 77 gestes. L’expérience établit la valeur de la réouverture du plan. La supériorité de la formule de score sur une règle plus simple reste à tester.

## I16 · Redondance et analogie

Le [pilote](../../../../../src/sic/gsa-pilot.ts) partage l’observation, les commandes publiques et la mémoire préexistante. Il réemploie la recherche de transitions observées pour atteindre une commande non testée, répète une commande active sur de nouvelles positions et utilise les prévisions de paires de commandes en cas de contraste. Le contexte local est renouvelé à la frontière du niveau. La table utilisée exclut la famille du jeu cible. Le [banc isolé](i16-solo.mjs) ne consulte aucun plan SIC. Il ne reproduit pas tous les modules du moteur hybride, notamment la construction des plans de transfert, et ne dispose pas de ses récupérations.

Les 17 crédits autonomes se répètent sur les deux SHA. REGN est terminé (6), AS66, FITE, ONDE et REWI atteignent 2 chacun, RLAI, THER et TICT atteignent 1 chacun. Sur 14 départs de niveau de même empreinte, huit suites diffèrent sans inclusion, cinq contiennent la suite entière du témoin et une la raccourcit. Trois départs sont différents. Les 14 paires comparables coûtent 421 gestes autonomes contre 168 en référence. REGN L4 passe de 59 à 6 et ONDE L1 de 7 à 2. Une suite distincte ne prouve pas une méthode conceptuellement indépendante.

Le vote de comparaison intervient dans des parcours autonomes gagnants sur deux jeux. [Rejeux locaux sans ce vote](I16b-contrast.json) à graine et budget inchangés, sélectionnés après observation. AS66 conserve deux crédits en 56 gestes au lieu de 85 et FITE deux en 39 au lieu de 40. Ce contrôle retire le vote complet, il n’isole pas les seuls poids inter-jeux. Aucun des 17 crédits ne démontre un gain dû au transfert inter-jeux. Le pilote autonome reste expérimental.

## Validation

**Continuité finale.** Les 35 manifestes correspondent au SHA et aux empreintes des 36 jeux. La réconciliation locale `npm run test:sic-continuity` des 35 fichiers retourne 0. Le workflow global reste rouge. L’épreuve acteur SS09 atteint 3/8 en 358 commandes puis épuise le budget de L4, comme dans I12. Le contrôle final exige aussi cette épreuve. [Manifestes](I16b-continuity.json) et [reçus](I16b-continuity.json.gz).

**Durées.** Depuis le premier lancement GitHub jusqu’au dernier contrôle des deux campagnes qui se chevauchent, 53 min 54 s, pic de 20 lots simultanés. Les 822 parcours cumulent 8 h 51 min 20,521 s dans les niveaux. La [campagne initiale](I16-actions.json) et son contrôle durent 30 min 35 s, la [campagne finale](I16b-actions.json) et son contrôle 48 min, attente en file comprise. Les 411 parcours finaux cumulent 4 h 25 min 01,892 s.

Les 35 tests ciblés et la compilation TypeScript passent. Les scénarios de transfert modifient les commandes, l’orientation, la position et le motif coloré de la scène de test. Ils contrôlent les omissions, le changement d’acteur, les égalités, la réfutation, la récupération et les tickets de la boucle. Ce sont des épreuves synthétiques du calcul et de la boucle. Seul SS12 a déclenché cette réouverture d’un plan sur la campagne réelle. La généralisation à d’autres familles reste à démontrer.

Les [premiers rejeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50701488419) et leur [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50701491571) sont séparés des [rejeux corrigés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50702149850) et de leur [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50704866827). Chaque campagne fige un SHA sur 72 lots équilibrés, avec 24 lots par bras, un seul worker par jeu depuis le niveau 1, mêmes graines et plafonds de livraison. Les 923 lignes distinguent les échecs des niveaux jamais atteints. Les parties locales complémentaires sont exclues du score de campagne.

### Reproduction hors ligne

Depuis la racine, avec Node 24 et des dossiers d’extraction neufs. Dans les archives, `active` désigne la priorité GSA, `observe` la politique I12 active et `base` le pilote isolé. Le lecteur vérifie pour chaque partie les trois empreintes, le SHA, les plafonds, le pli d’exclusion, la graine, les commandes et les crédits.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/i9.test.mjs" "$lab/i2-loop.test.mjs" "$lab/i3c.test.mjs" "$lab/i16.test.mjs"
node "$lab/i1-evidence.mjs" unpack brut-a "$lab/I16-native.br"
node "$lab/i1-evidence.mjs" unpack brut-b "$lab/I16b-native.br"
node "$lab/i1-evidence.mjs" unpack sans-vote "$lab/I16-without.br"
node "$lab/i16-review.mjs" brut-a controle-a
node "$lab/i16-review.mjs" brut-b controle-b --final
node "$lab/i16-contrast.mjs" brut-a brut-b sans-vote controle-votes.json
node "$lab/i16-omit.mjs" brut-b controle-retraits.json
node "$lab/i16-view.mjs" bilan.html
```

Le tableau utilise les bilans archivés. Le [préchargement de contrôle](i16-ablate.mjs) a servi uniquement aux deux rejeux locaux avec le bras autonome et les options du workflow. Les scénarios d’omission sont des vérifications a posteriori, sans séquence intégrée au joueur.

**Suite recommandée.** Partir de SS12 L6 et DIM6 L4. Produire plusieurs sous-buts concurrents, y compris en l’absence d’une projection, puis comparer à budget égal le préfixe utile, la seule relaxation du rejet et l’abstention. Sur les 17 crédits autonomes, isoler la valeur de la répétition et de l’exploration avant de les faire intervenir davantage dans SIC. Garder les 137 jeux comme contrôle de régression.

Branche `feat/gsa-world-models`, sans fusion sur main et sans mise à jour du site.
