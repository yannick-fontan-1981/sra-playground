# A0 à A11 · GSA en autonomie

**86 niveaux sur 923** dans 25 jeux, dont 10 jeux terminés. Le pilote initial obtenait 17 niveaux. Au total 69 gains, 0 perte, 0 victoire absente des 773 de la référence mixte I16b. Il reste **837 niveaux** dont 687 déjà gagnés avec SIC. La distillation est partielle.

[137 jeux](A11-games.csv) · [923 niveaux](A11-levels.csv) · [Familles](A11-families.csv) · [Capacités](A11-capabilities.csv) · [Premières divergences](A11-divergences.csv) · [Bilan vérifiable](A11.json)

## Ce qui joue

Les trois campagnes partent du L1, sans saut, même graine par jeu, mêmes budgets de livraison et même partition inter-jeux. Chaque campagne compare le pilote I16b et un pilote enrichi sur 24 lots équilibrés par bras. Les trois témoins reproduisent exactement les mêmes commandes et retours. Sur les 213 niveaux atteints dans C, 86 gagnés et 127 arrêts dont 125 au plafond de gestes, une fin de partie et une exploration épuisée. Les **710 niveaux suivants restent non atteints**.

| Pilote | Victoires | Écart avec le précédent | Code et campagne |
|---|---:|---:|---|
| Initial | 17 | | [I16b](I16-SUIVI.md) |
| A · géométrie et mouvement conjoint | 49 | +32 | [21b985dc1](https://github.com/yannick-fontan-1981/sra-playground/commit/21b985dc1651abdd21ab053c8bdded1770c44156) · [Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50715617789) |
| B · contraintes et rôles | 72 | +23 | [5e3bed5da](https://github.com/yannick-fontan-1981/sra-playground/commit/5e3bed5da29076384b16f66a2ed8f889439ee548) · [Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50716416862) |
| C · choix conditionnels et permutations | 86 | +14 | [ec9b48146](https://github.com/yannick-fontan-1981/sra-playground/commit/ec9b48146ed38bdbc21807f2e329defc3de6878f) · [Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50717551037) |

Le [pilote](../../../../../src/gsa/autonomous.ts) arbitre et libère un geste par observation. Le [banc](native-meter.mjs) interdit la construction du décideur natif SIC sous `GSA_A11=1`. Le [parcours solo](i16-solo.mjs) fonctionne avec les commandes et observations publiques. En C, 7 573 tickets reliés à une commande, son effet et sa révision, 0 autorisation SIC. Les retours comportent 662 prédictions confirmées et 13 réfutées, les crédits étant comptés séparément. Les autres gestes n'ont souvent qu'une indication de changement ou d'immobilité. Aucun plan de SIC à l'exécution. Les lecteurs, simulateurs, algèbres et le pilote initial réutilisent du code partagé avec SIC. Les calculs de géométrie exposés dans trois modules SIC ne changent pas leurs décisions. Ce mode reste activé sur le banc natif, hors site.

## Avancement, avec limites

| Lot | Preuve obtenue | Limite |
|---|---|---|
| A0 | [Écart initial](A0.json) de 756 victoires sur I16b | Une référence historique, sans oracle en partie |
| A1 | 123 familles recensées, 122 observées, 666 succès avec un seul décideur | Les 69 gains concernent 13 familles terminales. Une victoire peut dépendre de plusieurs méthodes |
| A2 | 443 fiches indexées et rapprochement des traces | 5 identifiants reliés aux étapes historiques. 17 identifiants déclarés dans les décisions de C. Les appels instrumentés sont comptés séparément dans `third.active.calls`. Aucune équivalence générale déduite de ces étiquettes |
| A3 | Observation, propositions, coût, choix, geste, retour et révision dans les 137 jeux | 5 153 explorations et 1 538 répétitions, soit 88 % des gestes |
| A4 | Symétries, périodicités, appariements, champs fléchés et suivi | Jeux terminés dont SYME, DNOI, SB26 et AMZE. Des symétries fortuites persistent |
| A5 | Test des commandes, déplacements corrélés, changement de pièce et contacts simulés | Les modèles initiaux de contact et de terrain demeurent fournis. DIM4 à DIM6 bloquent au L1 |
| A6 | Propagation des contraintes de connexion, couverture, conservation et empilement | PIPE, ZIPP et HANO terminés. Reconnaissance conditionnelle au lecteur de scène |
| A7 | Recherche bornée, réévaluation après chaque geste et plan conditionnel | Une recherche interrompue ne démontre aucune impossibilité |
| A8 | Réutilisation de la mémoire hors famille I9 et rappel prudent des commandes entre niveaux compatibles | Les 55 choix par contraste n'apportent aucun gain démontré dans les deux retraits ciblés |
| A9 | Induction et élimination de permutations, révision des lois compatibles | LP85 atteint 3/8. Les familles de transformations et les deux lois des compteurs sont fournies |
| A10 | Pénalité des erreurs, rejet local, confirmation, arbitrage par coût et retour à l'exploration | Une sonde immobile peut faire abandonner trop tôt une hypothèse utile |
| A11 | 822 parcours archivés, trois confrontations complètes et sept retraits ciblés | 0 dépassement du mixte. L'objectif 923 reste ouvert |

Les jeux terminés sont AMZE, DNOI, HANO, PIPE, REGN, RLAI, RSRV, SB26, SYME et ZIPP. Depuis un même état public de départ, **38** victoires suivent une suite différente du mixte, dont **8** plus courtes. 34 suivent la même suite. Les 14 autres ont des départs différents. Une différence de gestes ne prouve pas deux raisonnements indépendants.

## Tests de contribution

[Retraits isolés](A11-omit.json) sur le même code C, en local depuis L1. Le contrôle complet provient des traces GitHub. Chaque retrait coupe une seule offre ou une seule classe d'offres. Vérification de la graine, du budget, du départ et de l'état précédant le premier changement de commande.

| Jeu | Mécanisme retiré | Avec → sans | Premier geste différent |
|---|---|---|---|
| DIMS | Simulation des rôles | 1 → 0 | 1 |
| LP85 | Apprentissage des permutations | 3 → 0 | 1 |
| M0R0 | Déplacements couplés | 1 → 0 | 2 |
| RLAI et RSRV | Propositions distinguant les lois par le retour | 6 → 1 chacun | 3 |
| AS66 et FITE | Vote par analogie | 2 → 2 chacun | 12 et 39 |

Les deux derniers parcours gagnants communs coûtent 125 gestes avec le vote contre 95 sans lui. La sélection des jeux est ciblée. Les retraits mesurent une dépendance du parcours, sans attribuer chaque victoire ultérieure à une cause unique.

Sur **DIMS L1**, trois tests de rôle, un changement de pièce et 26 gestes de plan donnent 30 gestes contre 34 en mixte. DIM2 et DIM3 L1 demandent 12 gestes contre 15. La réutilisation d'une direction requiert un déplacement compatible, une configuration lisible et une commande disponible. **M0R0 L1** fournit quatre sondes, puis quatorze prévisions confirmées avant le crédit au geste 19. Les tests changent taille, couleur, position, orientation, contour du distracteur et commandes. Deux paires ambiguës ne suffisent pas à établir le couplage. Une contradiction retire la prédiction locale. Ces tests ne prouvent pas le transfert à toute forme d'acteur.

Pour **RLAI et RSRV**, le calcul sépare les hypothèses par valeurs observables après chaque choix. Des hypothèses encore indiscernables partagent la même suite. Le classement maximise le nombre de scénarios gagnants, puis minimise le pire coût et le coût total. Vérification par énumération indépendante de 1 536 cas binaires à un ou deux gestes. Le nombre de sous-problèmes croît avec les sous-ensembles d'offres, les états des compteurs et les modèles. Le lecteur borne les offres à dix.

## Suite

Priorité à la composition d'acteurs. 66 crédits mixtes restent associés à cette famille, dont 12 arrêts directs et 54 niveaux encore inaccessibles. Sur SS06 à SS09, les deux pilotes commencent par la même commande. Dès la deuxième, GSA répète alors que le mixte change de décision. Distinguer rotation sur place, translation et changement de contrôle avant de répéter. Vérifier sur SS12 et HDL2, puis refaire la confrontation complète. L'exploration publique laisse aussi 47 crédits à reprendre. Pour l'analogie, exiger un bénéfice prédit sur le coût restant et le vérifier par retrait. Une extrapolation linéaire vers 923 serait fragile tant que les parcours gagnés se limitent à un sous-ensemble du mixte.

## Contrôles et durée

TypeScript `--noEmit` réussi. Les [tests A11](a11.test.mjs) avec I9 et I16 donnent 22/22. Les archives décompressées reproduisent les agrégats, avec vérification des trois empreintes par parcours. Le tableau HTML est autonome. Son script a été testé par simulation des filtres et comptage des lignes.

Le [contrôle de continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50716906517) a tourné sur B, dernière révision des interfaces partagées avec SIC. C ajoute uniquement des changements dans `src/gsa` et dans le workflow autonome. Les [35 manifestes](A11-continuity.json) de 36 jeux ont été contrôlés sur B et `npm run test:sic-continuity` retourne 0 pour les 35 fichiers. Le workflow global échoue sur l'épreuve acteur SS09, avec 3/8 en 358 gestes et budget épuisé au L4. Les tableaux de décisions, effets et usages sont identiques à I16b. SS08 réussit. La réconciliation GitHub rejette donc le résultat global. Les [traces de continuité et de SS09](A11-continuity.json.gz) sont conservées.

[Horodatages GitHub](A11-actions.json) du premier lancement à la fin du dernier contrôle, 31 min 49 s, pic de 20 lots. Les 144 lots autonomes totalisent 2 h 01 min 06 s de jobs, avec 10 min 05,663 s cumulées dans les niveaux des 822 parcours. La dernière campagne seule dure 4 min 17 s, avec 3 min 00,442 s dans les niveaux du bras C et 1 min 02,458 s dans ceux du témoin. En incluant la continuité, les 181 lots totalisent 4 h 00 min 55 s de jobs. Les sept retraits locaux cumulent séparément 9,899 s dans les niveaux.

## Reproduction

Node 24 depuis la racine. Extraire chaque archive dans un dossier vide. Les scripts de comparaison interviennent uniquement après les parties.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/i1-evidence.mjs" unpack mixte "$lab/I16b-native.br"
node "$lab/a0.mjs" mixte "$lab/A0.json"
foreach ($i in 'a','b','c') {
  node "$lab/i1-evidence.mjs" unpack "brut-$i" "$lab/A11$i-native.br"
}
node "$lab/a11-review.mjs" brut-a brut-b brut-c "$lab"
node "$lab/a11-compare.mjs" mixte brut-c "$lab"
node "$lab/i1-evidence.mjs" unpack sans "$lab/A11-without.br"
node "$lab/a11-omit-review.mjs" brut-c sans "$lab"
node "$lab/a11-view.mjs" A11.html
node --test "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```

Pour rejouer un retrait ciblé au SHA C, reprendre les variables du [workflow](../../../../../.github/workflows/gsa-a11.yml). Définir `A11_OMIT` à `roles`, `cycles`, `coupling` ou `split`, et précharger le fichier [a11-omit.mjs](a11-omit.mjs) via `NODE_OPTIONS=--import=<URL locale du fichier>`. Pour le retrait du contraste, précharger [i16-ablate.mjs](i16-ablate.mjs) à la place. Exécuter `node "$lab/i1-run.mjs" active DIMS "sans/roles"` en adaptant le jeu et le dossier. Le préchargement concerne exclusivement ces essais locaux.

Branche `feat/gsa-world-models`. Aucune fusion sur main ni publication du site.
