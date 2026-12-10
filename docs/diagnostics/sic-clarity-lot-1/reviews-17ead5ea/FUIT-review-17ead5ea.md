# FUIT — pousser, saisir et toucher sont trois gestes distincts

[Reçu](../native-17ead5ea/FUIT-receipt.json) du [run 48473060324](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48473060324), source `17ead5ea26d49f15c37a1e45d2ae9bf143feacda`. Le [catalogue](FUIT-editorial-17ead5ea.json) rapproche les deux textes par champ, les faits disponibles et les emplacements de [preuve](../native-17ead5ea/FUIT-source-proof.json.gz). Les 189 jonctions entre observations correspondent. Les phrases sont celles du producteur commun capturé. Il n’y a pas de recomposition indépendante de cette famille dans l’extracteur.

| Canal | Blanc | Orange | Motif décisif |
| --- | ---: | ---: | --- |
| Why | 0 | 190 | À chaque geste, l’hérité situe une destination ou un contact que le candidat omet. À 43 reprises le plan de prise d’un obstacle est annoncé comme une capture. |
| Check | 0 | 190 | Aucun candidat. Les contrôles hérités distinguent les positions des acteurs, les réponses alternatives et les changements d’état des obstacles. |
| Observed | 0 | 190 | Pour 180 actions le nombre de pixels remplace le retour physique. Quatre mouvements d’un motif sans identité perdent la relation entre la pièce et l’obstacle. Six fins de niveau perdent l’arrivée visible. |

## Lecture des six parcours

- **L1, A1–48.** Après Down, la pièce passe de (8, 7) à (8, 12). La cible va à droite en (28, 17), alors que la route l’attendait en (23, 22). Douze autres ordres de direction expliquent la réponse. Dire que 36 pixels ont changé ne donne pas le motif de la révision à A2. Les retours A1, A14, A17, A21, A28, A37 et A40 contredisent les prévisions. Après A28, la nouvelle route passe de quatre à trente commandes. Le lecteur doit voir quelle réponse vient de l’imposer. A48 teste le contact en (8, 7).
- **L2, A49–66.** A51–52 déplacent l’obstacle pour libérer le point d’arrivée. Le premier contact A61 laisse une cible en (53, 22). Les poussées A62–64 préparent le contact A66. La durée seule ne permet pas de suivre ce changement de cible.
- **L3, A67–91.** A76–81 puis A83–85 dégagent le trajet. A87 atteint (43, 17). A88–89 dégagent l’accès à la cible restante avant le contact en (33, 7).
- **L4, A92–138.** Au contact A112, une cible reste en (48, 17). A113 reprend la poursuite par la gauche avec 26 mouvements projetés. La mention du trajet le plus court ne restitue ni le retour qui a identifié cette cible, ni la destination du nouveau trajet.
- **L5, A139–164.** A157 saisit l’obstacle en (33, 17). A158 le transporte en (38, 17), où A159 le dépose pour bloquer une fuite. A161 prend un autre obstacle en (38, 32). A162–163 l’emportent jusqu’au dernier contact A164. Une prévision de prise, une pièce déjà tenue et un dépôt exigent des contrôles différents.
- **L6, A165–190.** A174 est le pas à droite vers (18, 47). La distance à la cible la plus proche passe de 12 à 11 cases. Le plan prévoit encore 17 commandes dont 14 avant la prise de l’obstacle en (33, 22). Le retour confirme les deux cibles en (33, 7) et (43, 17). La prise survient à A188, puis les contacts à A189 et A190. Le candidat anticipe la capture en effaçant le préalable.

## Dossier commun et note

Dans `src/sic/choice-motion-rationales.ts`, `reactiveApproachChoice` associe `milestone=pickup` au mot « capture ». Contre-épreuve proposée sur A174 et A188–190 avec les faits avant commande, puis contrôle sur les retours acquis. Conserver la prise comme hypothèse avant le changement d’apparence et distinguer l’obstacle tenu de chacune des deux cibles. Aucun changement de producteur commun ici.

**1,4/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté 1,5 pour une intention reconnaissable mais sans lieu. Fidélité 1,5 pour les horizons et les révisions attestés, avec 43 confusions de prise. Enchaînement 1 pour les ruptures après les refus et les changements de cible. Preuves 3 pour les observations reliées, dont la phrase affiche peu de contenu. Couverture 0 sur 33 moments mécaniques, toujours 0 sur les 190 actions faute de Check. Cette note bornée au texte de la série 04 laisse la note historique F inchangée.
