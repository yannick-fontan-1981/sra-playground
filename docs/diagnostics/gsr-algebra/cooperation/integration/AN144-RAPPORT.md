# AN121–144 · Deux gains attribuables à la préférence pour la composition

[Code évalué](https://github.com/yannick-fontan-1981/sra-playground/commit/d07e0d2ab8a41ae72965c2fc9624b626ab66f791) · [Campagne 50815960836](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50815960836) · [Méthode par lot](AN144-LOTS.md) · [Jeux](AN144-games.csv) · [Niveaux](AN144-levels.csv) · [Capacités](AN144-capabilities.csv) · [Cohérences](AN144-coherences.csv)

## Décision

Conserver la préférence initiale pour les compositions réalisables dans le périmètre testé. Le gain est étroit. Les deux gains concernent des scènes avec une marque intermédiaire et une cible encadrée. Aucun nouveau niveau au-delà de la référence historique mixte I16b parmi ces deux gains. SS14 L1 restait déjà acquis hors de cette référence. Les autres familles demandent encore des essais de transfert.

| Bras depuis L1 | Niveaux gagnés | Tentés | Commandes | Autorité SIC |
|---|---:|---:|---:|---:|
|AN120c reproduit|140|262|8 446|0|
|Investigations, trajet le plus court|140|262|8 407|0|
|Investigations, priorité initiale à la composition|142|264|8 487|0|

137 jeux par bras, mêmes protocoles, plafonds publics et graines. Le témoin AN120c reproduit ses trajectoires conservées. Les 262 départs de niveau communs sont identiques. 46 jeux avec au moins un crédit, 15 entièrement gagnés, 122 arrêts et 659 niveaux non atteints. 781 niveaux restent à gagner. Les lectures de scène et les primitives communes de SIC et Logos sont réutilisées. Aucun arbitrage ni trajet du joueur SIC dans les décisions.

## Deux comparaisons décisives

- **LS20 L1.** Dès le premier geste, le chemin court vise la cible en 7 gestes et se bloque au contact. Le détour de 13 gestes est dans le budget de 20. Une marque est atteinte au geste 6 avec changement distant. Crédit au geste 13. Au L2, changement distant au geste 17, puis contact bloqué au geste 39. Le signal intermédiaire ne suffit pas.
- **LS19 L1.** Deux trajets de 5 gestes. Première divergence au geste 3. Le bras court arrive sans crédit. Le bras actif passe par la marque au geste 3 et gagne au geste 5. Aucune réaction distante identifiée ici. La nécessité physique de la marque reste à isoler.
- **Autres cas.** Sur SWCH L1, 25 commandes de trajet, sans contact final constaté. SS09 L1 conserve sa procédure. Les trois niveaux où un détour composé est exécuté dès le premier geste sont LS20 L1, LS20 L2 et LS19 L1. Ce choix demeure rare. Une comparaison entre trajets sous un même budget isole l'effet de la politique sur ces parcours, sans démontrer la nécessité de chaque opération.
- **Redondance et coûts.** À succès conservé, les trajectoires gagnantes changent sur TICT L1 (5 → 5) et L2 (19 → 21), REWI L1 (79 → 78), EVAS L2 (70 → 27) et UPST L1 (20 → 23). Zéro perte de niveau. Une variation du trajet ne garantit pas deux preuves indépendantes. La comparaison globale avec AN120c donne 37 jeux avec divergence de commande. Les deux bras d'investigation diffèrent sur deux préfixes communs seulement.

## De l'attente à la preuve

8 487 décisions avec déclenchement, dont 8 206 même sans C01, 6 526 sans C01/C05/C20. 8 421 avec une liaison à une commande, 3 621 avec une commande choisie compatible. 35 655 couples décision/règle et 461 359 instanciations, avec symétries et répétitions. Les 28 règles ont un constructeur et un test. Le moteur réévalue les conditions et peut suspendre les essais. Il ne sait pas encore mener chaque programme à terme.

| Mesure active | Résultat |
|---|---:|
|Règles déclenchées / liées à un geste / examinées sur geste compatible|28 / 26 / 25|
|Instances comparées au retour|28 002|
|Appuis / objections / indéterminées|12 141 / 5 906 / 9 955|
|Au moins une mesure exploitable sur un geste compatible|130 jeux, 211 niveaux|
|Commandes modifiées face au choix interne avant investigation|155|
|Commandes de contraste / de trajectoire|120 / 88|
|Suites avec retour comparé|42|

Les 155 changements sont mesurés sur l'observation courante. Ils ne sont pas 155 divergences indépendantes par rapport au témoin. Les 18 047 mesures tranchées incluent des indices indirects. Les 28 002 instances sont reliées à une action effectivement jouée, souvent pour une autre raison. Elles ne comptent pas autant d'expériences distinctes. Sur C03, par exemple, un seul appui pour 147 objections et deux inconnues. Il faut réduire la priorité des reflets dont le contexte ne prédit rien.

**Limites des trois règles sans essai direct dans la campagne.** C12 et C25 ont respectivement 30 et 42 observations passives tranchées. C18 s'est déclenchée 12 fois dont 8 avec liaison. Quatre commandes ont été protégées et quatre autres relevaient d'un changement de modalité non justifié. Aucun verdict actif pour C18. Sept jeux sans verdict exploitable sur commande compatible (S5I5, SB26, TN36, MEMO, AMZE, RLAI, RSRV).

[Quatre expériences complémentaires](AN144-probes.json) hors score. Repartir du L1, reproduire chaque préfixe et vérifier son empreinte avant la branche alternative et de nouveau avant reprise. Sur REGN L5, ticket 42, la phase attendue apparaît sur le geste initial, disparaît sur l'autre. Ce test de dépendance ne fournit pas une commande d'attente. Sur HOLE L1, ticket 2, le choix d'une autre couleur remplace la sélection initiale (9 → 8), sans crédit. Sur SK48 L1, ticket 3, les objets sont ambigus. Sur GIGO L1, ticket 7, ils ne se déplacent dans aucune des deux branches. La compensation reste indéterminée. Les quatre branches ont des empreintes de retour distinctes. Le moteur actif ne reçoit aucune donnée de ces essais.

## Catalogue

48/443 capacités appelées, contre 43 auparavant. 37 sur le chemin de calcul de décision, 3 en prévision, 8 uniquement après geste. 57 autres signatures compatibles, 338 sans appel ni compatibilité constatée. 61 652 appels avant geste et 29 612 après. L'instrumentation historique de fonctions voit 8 modules sur 57. [Registre des appels](AN144-impact.json).

| Nouvel appel | Fonction effective | Nombre |
|---|---|---:|
|S01|Composer deux chemins avec une garde sur la station|34|
|E03|Raccorder un retour observé à une suite envisageable|48|
|H07|Vérifier la couverture des pixels attendus après déplacement|86|
|M04|Extraire les règles avec objection|3 374|
|E06|Vérifier si chaque règle examinée a reçu au moins un verdict|3 621|

## Reproduction et suite

Les 72 lots de rejeu (24 par bras, jeux en série) ont réussi sur le SHA figé. Pic de 20, durée murale GitHub de 316 s, durée cumulée des lots de 4 768 s. La préparation est distincte. [Chronométrage](AN144-actions.json). L'archive locale décompressée est reconstruite lors du contrôle. 111 tests GSA réussis, TypeScript sans erreur, contrôle de continuité sur 35 journaux historiques. Rejeux natifs indépendants des trois bras pour LS19, LS20, SWCH, HOLE, EVAS et DIM4, soit 1 005 commandes vérifiées. Les contrôles locaux sont séparés de la campagne GitHub.

Depuis la racine avec Node 24, définir `$lab='docs/diagnostics/gsr-algebra/cooperation/integration'` sous PowerShell.

```powershell
node --test "$lab/an144.test.mjs"
node "$lab/an96-verify.mjs" AN144
node "$lab/an96-view.mjs" AN144.html AN144
$dir=Join-Path $env:TEMP 'gsa144-native-verified'
node "$lab/i1-evidence.mjs" unpack $dir "$lab/AN144-native.br"
foreach($code in 'REGN','SK48','GIGO','HOLE'){node "$lab/an-replay.mjs" $dir $code AN144 active --investigate}
```

**Reprise autonome proposée.** Reprendre la dernière tête vérifiée de feat/gsa-world-models, préserver les travaux étrangers, lire AGENTS.md et ce rapport. AN145–150, réviser la priorité par le taux d'objections dans le même contexte et traiter les sept jeux sans mesure. AN151–156, apprendre à produire les contrôles manquants par expérimentation, avec C18 comme test de désambiguïsation. AN157–162, étendre la composition à plusieurs stations, aux sélections et aux acteurs, avec réobservation obligatoire des effets. AN163–168, répliquer la comparaison avec AN144 figé sur 137 jeux et isoler les contributions des capacités décisionnelles. Aucune règle liée à un jeu, aucun pilotage SIC, aucune fusion sur main, aucun déploiement. Ne compter que les crédits natifs.
