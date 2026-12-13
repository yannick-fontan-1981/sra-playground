# RS-05I — Quand la relation visible change le geste

Le 13 décembre 2026, comparaison de la version figée `16918e2f347e6867402e1969d451fb6fcb2ab640` avec [RS-05H](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157135799), dont les empreintes proviennent de `7b40db50fb4c7bd44126341d73e89d85453608d3`. Le code part de `b070125c2`.

**111 jeux, 720 niveaux crédités sur 720, 19 650 gestes contre 19 662.** Les empreintes qui incluent les commandes, les images et les crédits sont identiques sur 110 jeux. Sur ONDE le parcours passe de 7 / 16 / 3 / 6 / 6 / 6 à 7 / 4 / 3 / 6 / 6 / 6. Aucun nouveau niveau, aucune régression observée sur les parcours qualifiés. ONDE a servi au développement. Aucun gain spontané sur les 110 autres jeux.

## Ce qui change dans le moteur

[La mémoire fonctionnelle](../../../../src/sic/functional-memory.ts) recueille le clic qui précède un crédit. [La lecture des relations](../../../../src/sic/visible-relations.ts) recherche un motif encadré dans un groupe aligné, reconnaissable par sa structure et celle des autres motifs. Une renumérotation de la palette et un déplacement sont admis. Les dimensions et la partition interne des couleurs doivent rester compatibles. La mémoire conserve un rôle à la fois. Une ambiguïté, une rupture de la chaîne de preuves ou un clic sur le rôle sans crédit suspendent sa réutilisation.

| Appui | Condition nécessaire pour ce nouveau départage |
| --- | --- |
| C25, persistance conditionnelle | Le rôle associé au crédit se retrouve sur une seule commande candidate dans la nouvelle interface. |
| C08, dépendance | Un clic extérieur précède la disparition d'un cadre et l'apparition d'un autre de même taille et même encre, à distance du clic et des commandes. Le contenu des deux zones est resté stable. Une seule paire convient. |
| C13, cohérence informationnelle | Deux hypothèses prédisent des retours différents sur le crédit. Le rôle peut être propre à l'ancien contexte ou redevenir utile après le changement de sélection. |

[Le choix](../../../../src/sic/public-input-exploration.ts) conserve les plans prioritaires et les départages antérieurs. Il sollicite le contrôle des prémisses d’Inner Voice pour un clic immédiat parmi les essais à égalité. Un déplacement de cadre autorise une hypothèse de dépendance. Il ne prouve pas le lien causal entre les objets du jeu. Aucun nom de jeu, numéro de niveau, point fixe ou valeur de couleur fixe ne pilote le choix.

Sur ONDE, le dernier geste du L1 fournit le crédit. Au L2, après le clic (18,35), le cadre passe de (2,1)–(6,4) à (9,1)–(13,4). Le quatrième geste devient (47,1) au lieu de (45,35) et termine le niveau. En retirant séparément C08 ou C25 depuis le L1, les deux parcours complets reproduisent exactement l'empreinte de H. Retirer C13 sur cette décision redonne aussi le clic (45,35).

## Attribution sur les 28 cohérences

La [matrice des 28 cohérences](coherences.csv) et le [détail des décisions](decisions.csv) combinent deux mesures. Les comparaisons directes viennent des [reçus des 111 jeux](audit.json). Les refus d'une stratégie entière ont été contrôlés séparément par [trois rejeux ciblés](vetoes.json) sur le seul jeu où le cas se présente. Une colonne vide indique un retrait non exécuté pour ce mécanisme.

| Cohérence | Jeux avec décision changée | Décisions modifiées par retrait |
| --- | --- | ---: |
| C13 · Cohérence informationnelle | RECR 12, LP85 3, CONN 3, UPST 2, CATR 1, ONDE 1 | 22 |
| C02 · Complétude | CONN | 3 |
| C20 · Équivalence fonctionnelle | UPST, CATR | 3 |
| C08 · Dépendance | ONDE | 1 |
| C25 · Persistance conditionnelle | ONDE | 1 |

**22 décisions distinctes dans 6 jeux.** Les lignes se recouvrent. Sur 30 comparaisons directes, 19 changent le geste. Les 11 autres sont des comparaisons de plans sur RLAI et RSRV. Le plan fixe et le plan conditionnel y choisissent les mêmes clics. Le retrait de la possibilité d'Undo dans la projection ne modifie aucun de ces choix.

Sur LP85, 35 essais sans effet ont déjà été observés par une autre stratégie. Aux gestes 36, 38 et 39 du L8, la mémoire écarte les 35 essais. Les 105 vérifications correspondent donc à trois refus. Chacun est rejoué isolément depuis L1, avec la même suite de commandes et d'effets jusqu'à la décision. Chacun fait alors répéter (6,6) et coûte un geste supplémentaire. Désactiver le partage sur tout le parcours coûte 35 gestes.

Le diagnostic a observé au moins un examen explicite dans 16 jeux et un résultat positif dans 8. Pour les 23 autres cohérences, aucune influence n'a été établie ici. Le chemin spécialisé des plans de relais n'est jamais entré en jeu. Le diagnostic s'arrête si ce chemin apparaît. La mesure ne couvre ni toute logique analogue codée ailleurs, ni 28 retraits indépendants sur chaque geste. Les 111 jeux sont les 109 du catalogue de référence plus RLAI et RSRV. SS10, SS11 et PRSM ne figurent pas dans ce dénominateur.

## Coût du retrait sur les parcours entiers

[Neuf contrôles locaux](withdrawals.json) commencent au L1 et conservent les budgets d'origine. Le premier geste divergent est rapproché de l'alternative mesurée en situation. Les contrôles ont conservé tous les crédits. Leurs écarts mesurent la valeur d'appuis présents dans la version I. Seule la ligne ONDE correspond au progrès sur H.

| Jeu | Retrait | Version I | Sans appui | Surcoût |
| --- | --- | ---: | ---: | ---: |
| RECR | C13 | 53 | 134 | 81 |
| LP85 | C13 | 154 | 189 | 35 |
| CONN | C02 | 45 | 66 | 21 |
| ONDE | C08 ou C25 séparément | 32 | 44 | 12 |
| CATR | C20 | 119 | 121 | 2 |
| UPST | C20 | 71 | 72 | 1 |
| RLAI | plan fixe sans C13 | 16 | 16 | 0 |
| RSRV | plan fixe sans C13 | 18 | 18 | 0 |

## Portée et prochain test

Les [huit essais natifs](native.mjs) déclinent deux scènes synthétiques, chacune avec transfert, sans transfert, avec ambiguïté et avec contradiction. Orientation, forme, palette et coordonnées des commandes varient. Dans les deux cas positifs le premier clic après le déplacement de sélection reprend la preuve du L1 et termine le L2, soit trois gestes depuis le départ contre cinq. Une ambiguïté empêche la priorité. Quand le clic échoue, la priorité est révoquée et la scène contradictoire reste à un seul crédit.

Le détecteur indépendant relève 107 déplacements de cadre sur six jeux. COMB en présente 78, TEQU 17, RSWP 8, CRAF 2, GARE et ONDE un chacun. Seul ONDE réunit toutes les conditions lors d'un arbitrage. Pour RS-05J, tester sur COMB si le déplacement prédit quelle commande change la configuration, même sans crédit antérieur. Comparer au parcours de 90 gestes. Garder TEQU et RSWP à l'écart des réglages pour mesurer le transfert spontané.

## Vérifications et reproduction

La [campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49166905045) est verte, 29 tâches sur 29. Les [27 lots](lots.json) rejouent chaque jeu depuis le L1, avec un seul worker et les plafonds historiques. Le temps mural du déclenchement au dernier contrôle de cette campagne est de 28 min 33 s. Le pic est de 12 lots simultanés, pour 2 h 31 min 06 s cumulées. Les seules étapes de rejeu représentent 1 h 55 min 55 s, avec un pic de 10. Les empreintes SHA-256 des deux fichiers audit reconstruits localement sont identiques à celles des fichiers agrégés par GitHub. Les [retraits complets](withdrawals.json), les contrôles natifs et les refus isolés sont des mesures locales complémentaires.

Le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49166904515) a réussi sur le même SHA, 31 tâches sur 31, y compris la réconciliation finale par `npm run test:sic-continuity`. Les deux campagnes ont été lancées en parallèle. Le dernier contrôle a terminé après 34 min 15 s au total.

Le premier lancement sur `853a761b8` a été annulé quand cinq tests ont révélé une commande de déplacement sans données de clic. La lecture accepte désormais cette absence. Les huit tests de routage et le contrôle TypeScript sont passés sur la correction. Toutes les mesures consolidées se rapportent au moteur corrigé.

Pour reproduire les tableaux depuis la racine du dépôt avec Node 24, les données compactes sont incluses. Les reçus complets sont dans les artefacts de chaque lot sur Actions, avec une rétention de 30 jours.

```sh
d=docs/diagnostics/sic-raisonnement-symbolique/rs05i
node "$d/native.mjs"
node "$d/compare.mjs" "$d/reference.json" "$d/audit.json" "$d" 16918e2f347e6867402e1969d451fb6fcb2ab640 "$d/vetoes.json"
```

Pour le contrôle par retrait complet, utiliser `node --import "./$d/withdraw.mjs" scripts/check-sic-chronological.mjs CODE auto sortie.jsonl 1 sic` avec `WITHOUT` égal à la cohérence et `SIC_REPLAY_REFERENCES` égal à `docs/architecture/sic-replay-reference-levels-20261126.json`. Pour les refus, remplacer le module par `veto.mjs` et régler `VETO_ORDER` successivement à 0, 143, 145 et 146 sur LP85. Passer les quatre fichiers à `veto-report.mjs`, après le nom du fichier JSON à produire. Les fichiers consolidés ajoutent ces trois refus aux 19 décisions directes du rapport GitHub brut.
