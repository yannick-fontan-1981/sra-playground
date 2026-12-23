# HID-10 · Construire et mettre à l’épreuve une explication pendant la partie

**Le pilote passe de 174 à 177 niveaux réussis sur 923.** AR25 atteint le niveau 3, TU93 le niveau 2. Les 19 jeux déjà terminés le restent. Aucune perte de niveau sur les 137 jeux. Le nombre de jeux bloqués au départ passe de 86 à 84.

[Résultats par jeu et par condition](results.json) · [Campagne des 144 lots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51420397888) · [Reçus des 771 parties](runs.tar.gz) · [86 comparaisons natives](interventions.json.gz)

## Mesure

Le SHA du pilote est `52319b4b079032125b9107ca6096c62b8796dc77`. Chaque partie part du niveau 1. Le moteur conserve l’identité, le pilote reçoit des observations anonymisées et les commandes disponibles. Les budgets, ouvertures, graines, partitions et versions de Node sont identiques à l’intérieur de chaque comparaison. Un seul pilote par partie, en mode `gsa-only`, sans commande autorisée par SIC, sans conseil en ligne de Codex ou d’oracle, sans accès au moteur pour essayer des branches. La mesure conserve le socle GSA, y compris ses données antérieures et ses dépendances techniques.

Les 24 lots ciblés précèdent les cinq campagnes de 24 lots chacune. Les 86 empreintes des premiers parcours correspondent exactement à leurs répétitions dans le catalogue. La référence reproduit les 137 parcours HID-09. Les exécutions ont pris 525 secondes de temps mural avec 20 lots simultanés au maximum et environ 3 912 secondes de jeu cumulées.

| Condition | Jeux | Niveaux | Gain par rapport au témoin associé | Pertes |
|---|---:|---:|---:|---:|
| D’abord les jeux bloqués | 86 | 3 | +3 | 0 |
| Référence HID-09 | 137 | 174 | — | — |
| HID-10 | 137 | 177 | +3 | 0 |
| HID-10 réinitialisé entre niveaux | 137 | 177 | +3 | 0 |
| Référence avec collection exclue | 137 | 173 | — | — |
| HID-10 avec collection exclue | 137 | 176 | +3 | 0 |

L’exclusion retire toute la collection évaluée des exemples HID-08 et HID-09. Elle change deux parcours préexistants, POLA et SELE. SELE perd un niveau dans **les deux** conditions d’exclusion. L’effet propre de HID-10 reste de trois niveaux. Une même graine et des jeux examinés en conception ne suffisent pas à prouver un transfert sur des jeux inédits. Les règles ne consultent aucun nom de jeu, niveau, couleur absolue, position fixe ni parcours témoin.

## Ce que le pilote apprend en ligne

L’[enquête](../../../src/gsa/causal-inquiry.mjs) construit des prédictions concurrentes. L’effet peut être indépendant du geste, dépendre de la commande, de la géométrie du point visé ou de l’effet précédent combiné à la commande. Avant le geste, chaque explication distribue sa probabilité sur six effets visibles. Le pilote apprend sur ses seuls retours publics. Un compteur lissé par catégorie évite d’attribuer une probabilité nulle à un effet encore inconnu. Les familles sont classées par la réduction passée de l’erreur quadratique face à la fréquence indépendante du geste. Chaque prévision est enregistrée avant le retour qui la teste.

Cette mesure sépare grille inchangée, réponse proche, distante ou couplée, translation axiale et autres changements. Le passage de niveau est enregistré séparément. Identifier une translation n’identifie pas à lui seul un objet contrôlé. Une explication qui prédit mieux les effets observés doit encore résister à une intervention différente.

Les [simulations spatiales](../../../src/gsa/causal-relations.mjs) cherchent des relations exploitables. Elles comparent un réseau de sites reliés à des lacunes infranchissables, un réceptacle à une décoration et un motif mobile à une copie fixe. Un mouvement opposé à la prévision peut inverser la correspondance entre commande et axe. Un blocage local interdit un arc du parcours. Quand le motif est dupliqué, une commande sans effet peut motiver un test de l’autre axe, puis un transfert de contrôle.

| Jeu | Avant | Après | Observation décisive |
|---|---:|---:|---|
| AR25 | 0 | 2 | Au geste 11 le mouvement horizontal contredit la prévision. La correspondance inversée donne ensuite la réussite en 17 gestes. Au niveau 2 le premier test échoue. Deux essais sur l’autre axe, puis la sélection de la forme, rendent la destination accessible en 12 gestes au total. Le niveau 3 reste bloqué. |
| TU93 | 0 | 1 | La référence consomme 18 gestes avant le premier déplacement du marqueur. Le pilote reconstruit les liaisons et termine en 18 gestes. Au niveau 2 il réutilise le rôle du mobile, puis rencontre une interception après six gestes. |
| SWCH | 0 | 0 | Le mouvement est identifié. La reconstruction des obstacles invisibles reste insuffisante avant la reprise. |
| DIM2 | 2 | 2 | Une similarité de formes au niveau 3 entraîne quatre tentatives dont trois sont réfutées. Aucune perte de niveau, mais une fausse piste réelle. |

Les 133 autres parcours sont identiques, dont CAVA en 83 gestes. Les 8 951 actions du pilote complet, contre 8 908 initialement, comprennent les niveaux nouvellement atteints. Sur 69 décisions des simulations, 56 retours intermédiaires correspondent à l’effet attendu, 10 le contredisent et 3 obtiennent le crédit prévu. Le mécanisme de remplacement d’un geste sans effet par une expérience discriminante n’a remporté aucun arbitrage en partie réelle. Les prédictions statistiques sont principalement des instruments d’observation dans cette version.

**Attribution.** Retirer la mémoire HID-10 entre niveaux ne change que le parcours de TU93. Le score reste identique. Les gains se reproduisent sans mémoire entre niveaux et sans les exemples de la collection. Les deux mécanismes gagnants n’ont chacun résolu des niveaux que dans un jeu. Le bénéfice d’une mémoire persistante et le transfert des simulations à plusieurs familles restent ouverts.

## Prévoir et intervenir

Le score de Brier multicatégorie est la somme des carrés des écarts aux six indicatrices, moyennée par geste hors crédit. Plus il est faible, meilleure est la prévision. Le témoin statistique est une fréquence indépendante du geste, distincte du pilote de référence qui sert à mesurer les niveaux gagnés.

| Périmètre | Effets notés | Erreur indépendante | Erreur conditionnelle | Jeux améliorés | Jeux dégradés |
|---|---:|---:|---:|---:|---:|
| 86 bloqués | 3 870 | 0,5352 | 0,4350 | 45 | 18 |
| Catalogue complet | 8 774 | 0,5183 | 0,3932 | 74 | 21 |

Sur les 1 766 désaccords entre deux prévisions explicites avec au moins deux précédents pour l’hypothèse conditionnelle, elle a raison 1 162 fois, le témoin 189 fois. Les deux se trompent 415 fois. Les conséquences des actions non choisies restent inconnues en partie.

Le [contrôle après jeu](../../../scripts/hid/causal-challenge.mjs) reconstruit le même préfixe depuis la première grille dans chaque jeu bloqué. Il cherche un contraste entre deux distributions apprises, au plus tard au douzième geste du premier niveau. Les clics sont échantillonnés par type de voisinage et couleur observée. Il vérifie l’empreinte du préfixe, le retour original et la prévision antérieure avant d’essayer l’autre commande. Aucun résultat ne retourne au pilote.

- Les grilles diffèrent dans 57 cas sur 86. Les catégories d’effet diffèrent dans 55 cas. La catégorie peut dépendre du point ou de la direction du geste.
- Dans 36 cas, les deux gestes disposent chacun d’au moins deux précédents et d’une prévision non ambiguë. Les deux prévisions sont justes dans 17 cas.
- Parmi ces 36 cas, **seuls trois** annoncent deux effets différents. Deux sont intégralement corrects. Les autres réussites portent sur des effets annoncés semblables. Aucun geste alternatif n’a suffi à gagner immédiatement.

Le prochain objectif utile est de proposer activement des expériences qui opposent deux mécanismes sur des conséquences spatiales précises. La priorité est de distinguer un objet mobile d’un indicateur indépendant, puis de tester la persistance du changement et la condition de réussite.

## Contrôles et reproduction

Les 30 tests GSA, les 53 tests HID, la capture de 50 cas et la compilation TypeScript passent. La suite SIC indépendante a vérifié WA30 puis a été interrompue pendant SS01. Elle reste incomplète et aucun de ses parcours n’entre dans le bilan GSA.

Depuis la racine avec Node 24, extraire `runs.tar.gz` dans un dossier vide nommé `receipts`. Le rapport reproduit doit être identique à `results.json`. L’auditeur rejette une modification du contenu d’un reçu sans mise à jour de son empreinte.

```sh
node scripts/hid/causal-report.mjs receipts verified.json
node --test tests/gsa-causal-inquiry.test.mjs
node scripts/hid/causal-view.mjs .
```

Pour renouveler le diagnostic natif dans une copie de travail dédiée, préparer Python puis exécuter les deux commandes suivantes. L’auditeur écrit l’archive des 86 interventions dans ce dossier.

```sh
node scripts/prepare-python.mjs
node scripts/hid/causal-challenge.mjs receipts interventions
node scripts/hid/causal-audit.mjs receipts interventions
```
