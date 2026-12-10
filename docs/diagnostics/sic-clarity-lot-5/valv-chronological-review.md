# VALV — lecture chronologique des 57 actions

SHA relu : `b458cf9af5346b6952867536f338bfaabe653128`. La lecture a commencé sur `aaba4cd8c5c9c4702faa8ff8f590f45b7850e6e5` ; les57 textes hérités, Why, Check, proposedObserved et les faits source/retour sont identiques au SHA b458. Le nouvel export choisit une alternative Observed au lieu de concaténer les alternatives ; aucun doublon d’export n’est compté comme un défaut du viewer.

Portée : les57 actions dans l’ordre, **171 champs Why/Check/Observed**, plus les57 retours proposés séparément. Reçu vérifié par le coordinateur :6/6 niveaux,57 actions, `[10,8,8,3,13,15]`, parcours identique à F. Les références, offsets, tailles, empreintes de lignes et textes exacts figurent dans `valv-chronological-review.json`. Il ne s’agit pas d’une nouvelle campagne globale ou d’une validation du site publié.

## Note limitée à cette portée

Selon `../sic-choice-rationale-109/explainability-rubric.md`, la note des **textes composés actuels** est **3.0/5** : clarté3, fidélité3, enchaînement2, utilité des preuves2, présence décisive5. La cinquième valeur provient de23/23 moments avec contenu dynamique et preuves préalables liées, parmi15 variantes ; elle ne vaut aucune admission sémantique.

Les Why et Check nomment maintenant les contrôles, les champs et plusieurs seuils effectivement utilisés. Le seuil d’une rangée explique notamment le changement entre charge et essai de libération. En revanche, les57 Observed projetés restent des compteurs de pixels ou une victoire officielle : la réponse aux hypothèses se perd, comme les différences entre réserve, relais, stockage et récepteurs. La répétition d’un essai après un retour incomplet et certains résultats de référence restent à expliquer. Ces défauts déterminent les scores2 de continuité et de preuve ; les hashes seuls ne les compensent pas.

La chaîne hypothétique utilisant `proposedObserved` recevrait **3.6/5** sur la même portée (3.5,2.5,3,4,5). Cette note est séparée, ne crédite pas le renderer et reste bloquée par les mauvaises paires d’images A26/A42/A57. La note historique F0.4 sur ses échantillons n’est pas réécrite.

## Décisions indépendantes

- Why : 42/57 éligibles au blanc sur ces lignes précises.
- Check : 41/57 éligibles au blanc sur ces lignes précises.
- Observed actuel : **0/57**, hérité orange conservé.
- Observed proposé : 29/57 jugés éligibles seulement après raccordement commun et vérification du rendu. Aucun registre n’est modifié par cette revue.

Les deux types d’Observed ne sont jamais additionnés. Une bonne phrase Why ne qualifie pas son Check ou son Observed. Les verdicts portent sur le texte exact au SHA relu ; les lignes modifiées ensuite doivent être relues.

## Ruptures rencontrées dans l’ordre

- **L1 A1–A4** : A1 mesure trois spans et autorise une répétition. A2 perd dans le retour proposé le fait que deux directions répètent le premier essai. A3 retrouve bien les apparences après le premier clic mais le candidat ne dit que les nombres ; A4 retrouve les apparences initiales et découvre un contrôle aligné, liaison à conserver explicitement.
- **L1 A5–A10** : A5 isole un champ sans déplacer les contenus. Les retours proposés distinguent utilement champ actif, champ préservé et réserve. À partir d’A7, le Why continue de raconter le retournement du contrôle au lieu de rattacher la répétition au dernier essai. A8–A10 : le champ à(15,25) peut rester inchangé alors que la réserve diminue ; le Check portant conjointement sur deux champs ne correspond pas au matcher qui exige un changement hors du champ isolé. A10 doit garder la condition gagnante exacte ouverte.
- **L2 A11–A18** : ouverture du relais, ouverture du récepteur fermé, deux amorçages du relais puis distribution. A13/A14 n’ajoutent rien aux récepteurs : le nouveau retour doit identifier le gain du relais. A16 remplit le récepteur à(18,7), A17 le ferme, A18 n’alimente plus que celui à(48,7). Le motif générique «prepared receivers» masque ces changements de destinataire.
- **L3 A19–A26** : les tests de charge54→45→36→27→18→9 sont désormais reliés au seuil d’une rangée dans Why. A26 demande une sortie du stockage. La mesure avant action9vides→frame7,9vides rate le stockage plein intermédiaire. Dans les images publiques, la frame6 a0pixel vide puis la frame7 en a9, tandis que chaque récepteur passe81→63. Cette paire doit fonder l’Observed de libération.
- **L4 A27–A29** : sélection des deux réserves séparées par leur position et leur contenu54. Les retours proposés localisent les gains des trois récepteurs et le bon réservoir qui baisse. Check doit conserver le minimum «au moins un» hérité, sans laisser entendre que les trois doivent répondre.
- **L5 A30–A42** : conserver le motif visuel de la grille de perte à A30. Les retours A34/A36/A39/A41 laissent correctement la destination ouverte quand seule la source baisse. A42 partage le défaut de témoin A26 : frames6→7, stockage0→9vides et quatre récepteurs81→63.
- **L6 A43–A57** : A44 ouvre le relais entrant en préservant une branche paire ; le Check doit situer cette branche. A46–A48 amorcent le relais à(51,36) avant tout gain de stockage : «incoming relay changed» reste insuffisant. A50/A53/A56 ne prouvent aucune destination. A57 doit comparer frames7→8 : stockage0→9vides, trois récepteurs81→63.

## Correction prioritaire et prochain geste

Le producteur commun `observeSupplyRelease` ne retient pas de `beforeFrameIndex`. La correction propre à VALV doit retrouver, dans la même animation et avant le changement de scène, la dernière image de stockage plein antérieure au témoin sélectionné. Elle doit conserver cette paire dans la preuve et la mesure typée. Si cette preuve manque, elle doit laisser l’origine stockage non confirmée, sans remplacer silencieusement la libération demandée par une affirmation source→récepteurs.

Les comparaisons A2–A4 doivent reprendre `fieldDirections` et les digests de `local.history[0/1]`, ceux réellement utilisés par le moteur. Ne pas déduire une égalité d’apparence du seul nombre de pixels. Proposer un test où le span est identique mais la couleur change, un retour opaque et une reprise du même sens ; le verdict doit rester distinct.

Après cette correction : geler un nouveau SHA, exécuter les tests et rejouer **VALV seul depuis L1**, vérifier de nouveau57 actions et les mêmes six parcours. Relire les champs modifiés, surtout A2–A4, A10, A26, A42, A57. Les journaux du replay restent dans les artefacts. Les intégrations du renderer et les admissions finales demeurent au rapprochement commun.

## Grille des lignes

W/C : B=éligible au blanc sur ce texte exact, O=orange. R=Observed actuel, P=proposé séparé. Les raisons et les preuves ligne par ligne sont dans le JSON.

| Action | Niveau | W | C | R | P |
|---|---|---|---|---|---|
| 1 | 1 | B | B | O | B |
| 2 | 1 | O | B | O | O |
| 3 | 1 | B | B | O | O |
| 4 | 1 | B | B | O | O |
| 5 | 1 | B | B | O | B |
| 6 | 1 | B | B | O | B |
| 7 | 1 | O | B | O | B |
| 8 | 1 | O | O | O | B |
| 9 | 1 | O | O | O | B |
| 10 | 1 | O | O | O | O |
| 11 | 2 | O | B | O | B |
| 12 | 2 | B | B | O | B |
| 13 | 2 | O | O | O | O |
| 14 | 2 | O | O | O | O |
| 15 | 2 | O | O | O | B |
| 16 | 2 | O | O | O | B |
| 17 | 2 | B | B | O | B |
| 18 | 2 | O | O | O | B |
| 19 | 3 | B | B | O | B |
| 20 | 3 | B | B | O | B |
| 21 | 3 | B | B | O | O |
| 22 | 3 | B | B | O | O |
| 23 | 3 | B | B | O | O |
| 24 | 3 | B | B | O | O |
| 25 | 3 | B | B | O | O |
| 26 | 3 | B | O | O | O |
| 27 | 4 | B | B | O | B |
| 28 | 4 | B | O | O | B |
| 29 | 4 | B | O | O | B |
| 30 | 5 | O | B | O | B |
| 31 | 5 | B | B | O | B |
| 32 | 5 | B | B | O | B |
| 33 | 5 | B | B | O | O |
| 34 | 5 | B | B | O | B |
| 35 | 5 | B | B | O | O |
| 36 | 5 | B | B | O | B |
| 37 | 5 | B | B | O | O |
| 38 | 5 | B | B | O | O |
| 39 | 5 | B | B | O | B |
| 40 | 5 | B | B | O | O |
| 41 | 5 | B | O | O | B |
| 42 | 5 | O | O | O | O |
| 43 | 6 | O | B | O | B |
| 44 | 6 | B | O | O | O |
| 45 | 6 | B | B | O | B |
| 46 | 6 | B | B | O | O |
| 47 | 6 | B | B | O | O |
| 48 | 6 | B | B | O | O |
| 49 | 6 | B | B | O | O |
| 50 | 6 | B | B | O | B |
| 51 | 6 | B | B | O | O |
| 52 | 6 | B | B | O | O |
| 53 | 6 | B | B | O | B |
| 54 | 6 | B | B | O | O |
| 55 | 6 | B | B | O | O |
| 56 | 6 | B | O | O | B |
| 57 | 6 | O | O | O | O |
