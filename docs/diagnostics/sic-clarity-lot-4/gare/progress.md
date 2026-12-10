# GARE — reprise du lot 4

Branche : `codex/sic-clarity-lot-4`. Base main : `966661d1a2537918c5bb9be20f980efafdabd2ef`.
Dernière source rejouée et relue : **6148e78ed7574c5b6a00d4ff17d9d289f8783249**.
Run **48466933820**, job **148881220470**. Checkpoint parent : **ffd0e748**.
GitHub source canonique ; aucun merge main ni publication de site dans ce lot.

## Résultat vérifié et note

GARE depuis L1, six niveaux, 56 actions (**7/9/2/16/16/6**), aucun reset/undo,
un worker. Empreinte et six préfixes identiques à F. L'audit parent explique
`sameEffects=false` par 25 différences de longueur d'evidence à l'index9,
les indices physiques0–8 restent identiques.

La revue `review-6148e78e.json/.md` conserve les 56 actions et les trois champs
comparés séparément. 42 triptyques et les quatre frames gagnantes3/7/3/5 ont été vus.
**2,8/5** seulement sur ce périmètre ; F **0,9/5 sur A1/A56** reste historique.
Aucun champ n'est admis automatiquement : l'hérité reste orange.

## Correction spécifique suivante, prête pour le prochain SHA

Le premier producteur avait créé40Why/40Check traçables mais sautait les
transferts intermédiaires. La seconde correction reprend la trace exacte de
`project()`, sans modifier le comparateur, les commandes ni l'état de sélection.

- Le geste courant explique les transferts qu'il déclenche, y compris les
  dépôts/reprises n'ayant pas encore rempli ou dévoilé un objectif.
- Les transferts d'une même charge sont groupés en une chaîne avec leurs sites.
- Le train est qualifié chargé ou vide d'après ses cases mesurées.
- Un train vidé est nommé explicitement, ce qui explique son retour à l'étape suivante.
- Le transfert du prochain geste est daté « when the next move is complete » ;
  l'effet terminal plus lointain est daté après les mouvements restants.
- Le Check nomme chaque réception finale et chaque objectif dévoilé, y compris
  le L enlevé qui découvre T à L6A51.
- La prémisse « no available alignment » et l'égalité de progrès avant un
  départage par nombre de transferts sont préservées.
- La répétition `over N cells` est retirée du producteur ; direction et distance
  restent dans la phrase de déplacement courant.

La preuve de continuation reste `continuationEvidence`, écrite seulement après
le retour concordant dans `record()`, jamais l'observation courante par défaut.
Aucun nouvel état de planification n'est ajouté. Les positions de transfert
sont présentées comme des projections, et le retour mesuré reste séparé.

## Exemples avant / après local, non encore qualifiés nativement

**L4A22→A23** : avant, le Why annonçait un déplacement à gauche puis à droite
sans la reprise de T. Le nouveau producteur nomme le déplacement de T
**(15,44)→(15,34)** via **(15,39)**, le train désormais vide à **(15,44)**,
puis son retour vers **(25,44)** pour recevoir L. La régression appelle le vrai
producteur sur les frames publiques, enregistre le retour concordant, puis
vérifie que A23 cite cette référence exacte.

**L4A25→A26→A27** : le dépôt de T **(45,34)→(45,44)** via **(45,39)**
est annoncé puis vérifié avant le remplissage final à **(45,54)** via **(45,49)**.
Le terminal ne paraît plus immédiat lorsqu'il reste deux gestes.

**L6A51** : les sept transferts comprennent désormais la cascade C depuis
**(40,4)** vers **(40,44)** et la levée L **(35,44)→(35,34)** qui découvre T.
Why et Check portent les deux effets.

## Tests exécutés localement

Node24.22.3, **11tests réussis, 0échec** :
`tests/sic-choice-rail-transfer-rationale.test.ts`,
`tests/sic-observed-rail-transfers.test.ts`,
`tests/sic-rail-transfer-clarity.test.ts`.
Le troisième fichier utilise exclusivement les frames publiques du run6148,
avec les routes retenues enregistrées, dans
`tests/fixtures/sic-rail-transfer-clarity.json`.
Cas réels A22→23, A25→26→27, A51 et A53 ; pas de coordonnées en production.

Ces tests locaux ne remplacent pas le prochain rejeu depuisL1. Pas de hausse
de note ni d'admission basée sur ce futur candidat.

## Intégration commune restant ouverte

1. Lexique `train/rail/arm` et formulation des noms de lieux :
   `carrier/cell/projected transfer` reste moins direct que l'hérité.
   Comparer séparément Why/Check sur A17–18/A22–27/A51–56.
2. Adaptateur Observed pour `sic.rail-transfer-return.v1` dans
   `resolution-reasoning.ts`. Tester retour concordant, contradictoire,
   victoire avec image et victoire sans image. Ne jamais réutiliser une
   projection comme observation.
3. Les16actionsL1–L2 appartiennent au producteur commun
   `sic_framed_reception` et gardent Why/Check absents.
4. Admission blanche par champ après rapprochement et revue, pas de règle élargie ici.

## Prochaine action exacte

Le parent commit/push les cinq fichiers source/test/fixture de cette correction,
relève le nouveauSHA, exécute les trois tests et le typecheck,
puis rejoue **GARE depuisL1, un worker**. Comparer les six préfixes,
commandes et effets physiques à6148/F. Relire les40actions du producteur modifié,
en priorité **L4A22→23 et A25→27, L6A51→56** ; conserver tous les journaux en artefacts.
La note2,8 reste attribuée à6148jusqu'à cette relecture.

Actions exactes Playground : GARE L3A17–18 ; L4A19–34 (focus21–27) ;
L5A35–36,39–41,44–50 ; L6A51–56. Ces numéros sont les séquences globales.
