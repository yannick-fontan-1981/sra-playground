# HID-09 · Quand un geste rend le suivant possible

**Le pilote GSA passe de 157 à 174 niveaux réussis sur 923 et de 16 à 19 jeux terminés sur 137.** SEQN et GRAV passent de 0 à 6, THER de 1 à 6. Aucun recul de niveau. Les 134 autres parcours sont identiques, y compris CAVA en 83 gestes et les 25 SS. Le pilote atteint 292 niveaux depuis le niveau 1, en réussit 174 et reste bloqué dès le premier dans 86 jeux.

[Tableau par jeu](jeux.md) · [Campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51413925694) · [Résultats](results.json) · [Confrontation aux hypothèses rivales](rivals.json) · [Contrôles de causalité](validation.json)

## Les cinq vagues

Chaque ligne rejoue les 137 jeux. Les effectifs d’apprentissage sont cumulatifs et reprennent les [lots HID-08](../HID-08-waves.json). Les gains hors lot sont mesurés par rapport au pilote initial parmi les jeux dont les exemples HID-09 restent exclus à cette vague. Ces gains peuvent donc disparaître de la colonne quand le jeu rejoint le lot.

| Vague | Jeux appris | Niveaux | Jeux finis | Gain depuis la précédente | Gain cumulé | Gain hors lot | Niveaux perdus |
|---|---:|---:|---:|---:|---:|---|---:|
| Référence HID-08 | 0 | 157 | 16 | — | — | — | 0 |
| A | 10 | 168 | 18 | +11 | +11 | +5 sur 127, THER | 0 |
| B | 30 | 174 | 19 | +6 | +17 | +11 sur 107, GRAV et THER | 0 |
| C | 60 | 174 | 19 | 0 | +17 | +5 sur 77, THER | 0 |
| D | 100 | 174 | 19 | 0 | +17 | 0 sur 37 | 0 |
| E | 137 | 174 | 19 | 0 | +17 | aucun jeu exclu | 0 |
| Collection du jeu exclue | 112 ou 125 | 174 | 19 | — | +17 | +17 sur 137 | 0 |

**Portée du transfert.** Les sept régularités s’apprennent sur plusieurs jeux. Les trois simulations ont été conçues en étudiant les situations, dont celles des jeux bénéficiaires. Elles utilisent des relations spatiales et des effets observés, sans identifiant, position, couleur de jeu ou solution enregistrée. Chacune des trois reconnaissances structurelles n’a fourni des décisions autonomes que dans un seul jeu. L’exclusion retire les exemples HID-09 de toute la collection concernée. Elle conserve le travail de conception et le socle HID-08. Les 17 gains survivent à cette exclusion. La généralisation des trois simulations à de nouvelles familles reste à démontrer.

## Du geste à la connaissance

Les 923 niveaux fournissent 626 traces manuelles, 214 traces d’auteur, 30 traces autonomes et 53 essais supplémentaires du pilote en pratique isolée. Parmi elles, 862 aboutissent à une réussite et 61 s’arrêtent sans réussite. Ces traces servent à l’enseignement hors ligne. La campagne autonome recommence au premier niveau.

Pour chacun des **41 192 gestes**, le protocole automatique propose un ou plusieurs effets et leur contraire. La première occurrence teste l’effet positif. Les occurrences ultérieures prédisent la polarité majoritaire des essais antérieurs de même contexte dans le jeu. Le choix du contraste peut utiliser le geste suivant de la démonstration. Les prévisions sont calculées avant de lire les effets dans l’analyse hors ligne. Ce sont des hypothèses instrumentées et révisables. Aucun dialogue humain individuel n’est revendiqué.

1. Le moteur rejoue une autre action disponible depuis le même état public. Il rétablit ensuite le préfixe, vérifie la grille factuelle suivante et le passage éventuel du niveau. Le journal conserve les empreintes et les témoins spatiaux.
2. Dans 23 052 cas, l’alternative est le geste suivant B exécuté avant A. On compare A et B isolés, puis AB et B. Les autres contrastes emploient 16 881 directions inversées, 931 points analogues, 33 réflexions et 295 substitutions. Une grille identique peut cacher une mémoire différente. Le contrôle supplémentaire de SIGN a exigé de reconstruire la campagne depuis le début.
3. Le protocole sépare réponse locale et distante, conservation d’une trace, spécificité du point, déplacement axial, mouvement commun, effet conditionnel et spécificité de la commande. Un changement de niveau censure les mesures spatiales ambiguës. Une coïncidence de pixels reste un indice. Deux couleurs alignées peuvent appartenir au même objet.
4. Chaque règle exige deux jeux contributeurs. Chacun doit avoir au moins trois signatures positives, réparties sur deux niveaux ou plus, avec au moins 5 % de réponses positives. Ces seuils sont des choix de conception pour ouvrir une hypothèse. Les fréquences par modalité, richesse de palette et type de région modulent ensuite sa priorité. La vague A ne fournit qu’un contributeur au mouvement commun. La vague B en fournit six et autorise cette simulation.

Le [journal](journal.json.gz) conserve pour chaque test la proposition, son historique, la réponse, le rôle envisagé et les indices observés. Les [profils par jeu](teachers.json) restent hors du pilote. Seuls les agrégats du lot entrent dans [la politique de décision](../../../src/gsa/semantic-policy.mjs).

## Trois raisonnements exécutables

- **Action commune et progression partielle.** Chercher une suite qui termine toutes les lignes. Une ligne achevée peut rester acquise alors qu’un conflit efface un préfixe en cours. Le pilote apprend la correspondance entre symboles et gestes par ses propres essais. SEQN prend 47 gestes. Son niveau 5 est résolu en 10, contre 12 dans la trace.
- **Contact et mouvement collectif.** Simuler ensemble les pièces, les obstacles, les bords correspondants et la possibilité de relâcher une immobilisation. Une position intéressante change les déplacements accessibles. GRAV prend 39 gestes.
- **Contraintes globales.** Quand une action affecte une chaîne, énumérer les préfixes qui respectent simultanément les totaux des lignes et colonnes. Vérifier également les cellules qui devaient rester inchangées. THER prend 25 gestes.

Ces hypothèses enrichissent [l’arbre du monde](../../../src/gsa/world-schema.mjs). Le [simulateur](../../../src/gsa/semantic-relations.mjs) propose un plan, puis le pilote confronte chaque étape au retour public. Sur 111 interventions, 92 effets intermédiaires sont confirmés, une tentative d’association est réfutée et les 18 dernières actions obtiennent le crédit du moteur. Les 103 prévisions complètes de trajectoire correspondent à la suite jouée jusqu’à la réussite. Elles incluent des suffixes qui se recouvrent. **16 des 18 niveaux sont prévus depuis le premier geste.** Sur SEQN 1 et 2, la première prévision complète arrive respectivement à un et trois gestes de la fin.

L’audit des hypothèses rivales compare les états avant le changement de niveau, sur les gestes démontrés et alternatifs. La conservation au contact l’emporte seule dans 49 cas, le préfixe dans 26, l’effacement partiel dans 12. Dans 104 autres cas les deux explications conviennent. Une alternative échappe aux deux explications. Sur SEQN 5, avec les positions visibles [4, 4, 5], la commande 1 laisse ces positions intactes au geste 10 du trajet court. Au geste 12 de l’autre trajet, elle ramène exactement la grille initiale. Le nombre de gestes ou l’historique doit donc rester dans les hypothèses. Cette comparaison ne les départage pas.

## Ce que prouve l’ordre des actions

Sur 822 fins, seul le dernier geste enregistré réussit parmi les deux choix testés. Sur 40, les deux gagnent. À 27 autres étapes, le geste alternatif gagne immédiatement. La démonstration n’est donc pas toujours minimale.

Pour contrôler l’effet du temps, le protocole retient par niveau la première signature conditionnelle positive, la première négative et la paire finale admissible, quand elles existent. Sur les 2 039 essais de permutation des 137 jeux, 15 ne permettent plus la seconde action et 2 024 sont comparables. Cette sélection ciblée limite les conclusions de fréquence.

- Sur 530 paires gagnantes AB où B seul ne gagne pas, **399** perdent le crédit en ordre BA et **131** le conservent. Les six paires de CAVA exigent AB, celles de THER acceptent les deux ordres.
- En soustrayant les écritures communes aux deux actions isolées, quand seule A laisse une empreinte propre, les **191** paires de fin observées échouent en ordre inverse. Quand les deux traces sont séparées, **116 sur 229** réussissent aussi en ordre inverse. La première situation justifie de chercher une condition préalable. La seconde justifie d’essayer plusieurs ordres de complétion.
- Hors fin, 648 des 781 signatures positives changent la grille sous permutation. Les signatures négatives le font aussi dans 560 cas sur 713. L’omission apporte donc peu de discrimination à elle seule.

Le [modèle de risque après essai des deux gestes isolés](pairs.json) est évalué en excluant la collection du jeu. Son erreur quadratique moyenne, ou score de Brier, passe de 0,1912 à 0,1218 pour la perte du crédit et de 0,1660 à 0,1396 pour un changement de grille. Ce diagnostic postérieur à la campagne n’a pas servi à diriger le pilote.

## Les erreurs de prévision restent importantes

Sur les 153 625 tests de signatures évaluables, les probabilités contextuelles hors collection réduisent l’erreur moyenne de 0,1890 à 0,1831, face à la fréquence globale de chaque signature. **79 jeux s’améliorent et 58 se dégradent.** Le bénéfice global vient de la signature conditionnelle. Les six autres stagnent ou se dégradent. Un meilleur score de jeu peut donc masquer une prévision locale moins fiable.

| Exemples appris | Jeux évalués hors lot | Erreur marginale | Erreur contextuelle | Jeux améliorés | Jeux dégradés |
|---|---:|---:|---:|---:|---:|
| A | 127 | 0,1935 | 0,2003 | 45 | 82 |
| B | 107 | 0,1974 | 0,2029 | 32 | 75 |
| C | 77 | 0,1991 | 0,2049 | 23 | 54 |
| D | 37 | 0,1937 | 0,1857 | 33 | 4 |
| E | 0 | — | — | — | — |
| Collection exclue | 137 | 0,1890 | 0,1831 | 79 | 58 |

Le prochain test utile serait de faire choisir au pilote une expérience courte qui départage l’ordre obligatoire, la complétion indépendante et la réinitialisation liée au temps. Les 86 jeux bloqués au départ permettent de mesurer si cette faculté élargit vraiment le nombre de situations traitées.

## Reproduction

Le commit pilote est `379fff5060938e719ab5b032f871469ecaa4c690`. Les 959 reçus de [l’archive](waves.tar.gz) couvrent sept campagnes de 137 jeux en mode `gsa-only`, un pilote anonyme par partie, autorité externe nulle, mêmes ouvertures, graines, budgets et version de Node. Les 137 empreintes des parcours de référence reproduisent HID-08. Une graine par jeu borne la portée du résultat. Les campagnes n’utilisent aucun conseil en ligne de Codex, des oracles ou du moteur de décision SIC. Le code GSA conserve ses dépendances techniques existantes.

Depuis la racine du dépôt sous Node 24, extraire l’archive dans un dossier vide `receipts`, puis exécuter les commandes suivantes.

```sh
node scripts/hid/semantic-report.mjs receipts verified.json
node --test tests/gsa-semantic-causal.test.mjs
```

Le fichier vérifié doit être identique à `docs/hid/HID-09/results.json`. Pour refaire les mesures sur les grilles, extraire l’archive locale HID-09-observations dans un répertoire distinct contenant les trois dossiers indiqués. Les commandes ci-dessous supposent qu’ils sont dans le répertoire parent du dépôt et que le dossier de sortie existe. Les scripts de génération écrivent leurs résultats dans le dossier HID-09. Utiliser une copie de travail dédiée.

```sh
node scripts/hid/semantic-distill.mjs ../hid08-complete ../hid09-branches docs/hid/HID-09
node scripts/hid/semantic-validation.mjs ../hid09-order
node scripts/hid/semantic-pairs.mjs ../hid08-complete ../hid09-branches ../hid09-order
node scripts/hid/semantic-rivals.mjs ../hid08-complete ../hid09-branches
node scripts/hid/semantic-table.mjs
node scripts/hid/semantic-view.mjs ../hid08-complete ../hid09-branches ../hid09-order ../output
```

Pour produire de nouvelles branches et permutations natives, préparer Python avec `node scripts/prepare-python.mjs`, puis utiliser `semantic-branches.mjs` et `semantic-order.mjs` avec le dossier des traces et un dossier de sortie vide pour chacun. Le second script demande le journal du premier passage. Le diagnostic `semantic-reset.mjs` prend les dossiers des traces, des branches et des reçus dans cet ordre.
