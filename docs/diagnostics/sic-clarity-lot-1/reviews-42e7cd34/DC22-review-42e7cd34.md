# DC22 — 630 actions lues du premier essai au dernier contact

Sur le [reçu du run 48471840399](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471840399), source propre `42e7cd34789dd5807f255b8952930dd635c1bd3d`, **7 champs sur 1 890** apportent un gain de clarté sans perte de précision. L'essentiel du raisonnement reste plus lisible dans le texte hérité. Le lecteur doit notamment savoir quelle pièce répond au premier geste, ce que révèle un contact et pourquoi un essai refusé change le chemin.

| Champ | Admis | Orange | Actions admises |
|---|---:|---:|---|
| Why | 1 | 629 | A570 |
| Check | 0 | 630 | Aucune |
| Observed | 6 | 624 | A502, A513, A579–582 |

Le [catalogue](DC22-editorial-42e7cd34.json) conserve les deux textes, leurs empreintes, la décision par champ et les chemins de preuve. Les 614 Check sans candidat ont tous un texte hérité. Les 16 autres restent également orange. Aucune action n'a trois champs admis.

## Où le fil se perd

| Parcours | Explication nécessaire | Faits à reprendre dans la preuve de l’action |
|---|---|---|
| L1, A1–22 | A1 teste Up entre deux pièces, l'une en ligne 21, colonne 25, l'autre en ligne 41, colonne 11. La seconde arrive en ligne 39, colonne 11, l'autre reste fixe. « 9 pixels changed » ne permet pas d'identifier la pièce commandée. A7–9 montre ensuite pourquoi cliquer avant de marcher. | `choice.facts.model.scene`, `step`, `route`, A8 `laterLanding`, état public avant et après chaque geste. |
| L2, A23–66 | A25 prépare la recherche d'une commande manquante. Au contact A42, elle apparaît. A43 peut alors la tester depuis l'appui actuel. Le compteur de pixels et le classement du bouton effacent cette découverte. | `acquisition`, A42 `step.acquisition.at=[16,52]`, `nativeCheck.reason=new_control_appeared_on_contact`, A43 `step.command`. |
| L3, A67–111 | L'approche A87–90 conduit à la première dalle. A91 teste le transfert vers la ligne 47, colonne 13. A95 révèle le contrôle essayé à A96. Préparer, franchir et essayer ce contrôle ont des résultats différents. | `step`, `route`, `knownTransfer`, `receipt.nativeCheck` et positions après commande. |
| L4, A112–187 | Les deux configurations de départ réapparaissent après six et huit pressions à A117 et A125. À A151, le terrain changerait sous le curseur. SIC attend d'arriver en ligne 33, colonne 19 avant de cliquer à A155. La phrase sur l'appui sûr ne précise ni ce risque ni le lieu d'attente. | `model.cycles`, `current`, `step.next`, `route`, `remaining` et les retours du cycle. |
| L5, A188–372 | A195 change la forme de l'outil. C'est A196 qui montre le déplacement commun avec le support. A197 ne laisse qu'un changement temporaire. A280 révèle un contrôle. Le refus A335 fait passer le trajet prévu de 24 à 37 gestes. À A336, le nouveau Why signale le refus, mais omet la case de repli et le but. A349 atteint la case auparavant refusée après modification du terrain. | `model.grip`, `held`, `expectedTool` si présent, A336 `refused.from=[18,44]`, `refused.landing=[20,44]`, `step.expectedActor=[16,44]`, `route.destination=[10,50]` et les retours A339–345. |
| L6, A373–630 | Douze arrivées prédites sont réfutées avant les essais sur les ouvertures. Les quatre commandes révélées en A454 permettent de préparer un motif en A460–462. A492 vérifie le transfert. Après le transport A551–570, SIC doit dégager le motif à A573, le changer à A574–576 et rejoindre le marqueur à A578. Les refus A600–628 n'expliquent plus où la pièce est restée. A630 perd le contact final en ligne 8, colonne 48 et l'incertitude sur la condition exacte de victoire. | `preview.witness`, `nativeCheck.observationFacts`, `source.walk`, `selectorDepth`, `source.transport`, retours du panneau, `publicAfter` et `officialCompletion`. |

## Comparaisons déterminantes

**A373–384.** Le retrait de « while the matching pieces stay in place » est justifié par `preview.peers=[]`. En revanche, « pixel (29.5, 53.5) » en A373 est le centre d'une silhouette. Le rendre comme un pixel isolé égare le lecteur. Conserver les centres sans les arrondir, comme dans la revue REGN. Les douze retours ont `status=contradicted`. A385 et A386 ajoutent une autre difficulté. Le témoin de Down cité dans `choice.facts.effect.evidence` appartient aux révisions 381 et 382 **du niveau 6**. « At the earlier level » n'est pas établi par cette preuve. L'hérité doit aussi être corrigé.

**A389.** Les quatre choix A387–390 ont été recomposés par le producteur de la source figée. Les trois premiers emplacements affichés sont bien dans les quatorze boîtes. Les phrases ont néanmoins des problèmes différents.

- **Why** décrit le retour à une configuration connue après A388. Left et Right ont chacun zéro retour dans la comparaison. Parmi les deux autres entrées dites « to test », Down a déjà un retour. La phrase ne distingue pas cet essai antérieur du premier essai de Right. Le lecteur ignore à quoi doit correspondre « a matching piece » puisque `tracked=null`.
- **Check** conserve traversée, arrêt et maintien à l'extérieur. L'hérité énumère ces possibilités en une phrase sans répéter trois fois « a matching piece » et « a candidate opening ».
- **Observed** se réduit à « 9 pixels changed. » Le reçu distingue une zone de huit pixels et un autre pixel. La forme verte apparaît deux pixels plus à gauche, les ouvertures restent visuellement inchangées à la fin, et ni le contrôle direct ni l'entrée ne sont établis. Le verdict natif reste `undecided`.

**A553 et A570.** Le même Why ne mérite pas le même verdict à ces deux instants. À A553, les retours conservés pour le clic en (51, 33) à A518, A527 et A540 ramènent chacun le couple outil-support au même emplacement. Une commande différente a déplacé les deux. La preuve d'un mouvement commun sous ce clic précis manque encore. À A570, A569 vient de fournir cette preuve. Le coût restant vaut un et `source.transport.bridge.first` prévoit un déplacement de quatre pixels vers le haut, de la boîte de support `[12,12,31,15]` à `[12,8,31,11]`. L'angle supérieur gauche projeté est bien (13, 9) en coordonnées affichées. Le Why suivant donne enfin la commande vérifiée et la cible immédiate du passage, là où l'hérité disait seulement « another step toward the crossing ».

> The tool and the support moved together with Click at pixel (51, 33). The projected crossing requires the placement of the support at pixel (13, 9).

**A502, A513 et A579–582.** Le résultat de chaque clic tient en une phrase située, par exemple « The board did not change after Click at pixel (51, 41). » à A502. Le contrôle natif constate la stabilité de la surface et du panneau. Chaque retour conserve une seule image, zéro pixel modifié et des empreintes publiques identiques. A407 reste orange malgré une formulation similaire car l'hérité explique pourquoi une direction peut encore tester la sélection. A497 comporte un pixel changé et reste distinct.

## Note et portée

**1,7/5** selon le [barème commun](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2** pour les intentions identifiables mais rarement situées. Fidélité **2,5** pour la distinction entre hypothèse et effet, affaiblie par les attributions A255–264, A385–386 et A553. Enchaînement **1,5** pour les ruptures entre contacts, apparitions de commandes et révisions. Preuves **2** pour les positions et retours bien documentés mais souvent remplacés par des totaux de pixels dans la phrase.

La couverture mécanique porte sur **15/81** moments avec triplet candidat, faits et preuve préalable, pour 51 variantes de décision, les bornes des niveaux et les retours défavorables, sans récupération. La lecture y ajoute 50 moments déterminants qui préparent ou vérifient les changements décrits ci-dessus. Ce sont A7, 9, 18, 42, 43, 90, 95, 117, 125, 132, 151, 155, 175, 196, 197, 214, 223, 227, 232, 243, 252, 254, 272, 280, 281, 292, 308, 312, 316, 330, 345, 349, 364, 388, 396, 400, 454, 491, 492, 511, 515, 524, 550, 570, 572, 576, 578, 582, 621 et 629. La couverture étendue vaut **16/131**, soit **0,6/5**. La moyenne des cinq axes vaut 1,72 avant arrondi. La note F de 1,9/5 sur trois échantillons demeure inchangée. Ces périmètres différents ne mesurent pas une évolution de la qualité à eux seuls.

Les six [préfixes et la trace](../native-42e7cd34/DC22-route-comparison.json) concordent avec F pour 22, 44, 45, 76, 185 et 258 actions. Les 1 260 empreintes d'observation ont été recalculées et les tableaux comparés aux données du viewer. Les 629 transitions successives concordent en empreinte et en référence d'observation. Le [fichier de preuve](../native-42e7cd34/DC22-source-proof.json.gz) a pour SHA-256 `722362f02bb38d9776d66028cf33478808e5712a1561ce2cb4b6306e20a53129`. Le validateur du viewer accepte les 1 890 comparaisons. Ces contrôles ne comprennent aucune inspection exhaustive des animations dans un navigateur et ne changent pas le registre commun.

Prochaine correction à tester lors du rapprochement des producteurs communs, sur A335–336 puis A349, conserver les deux cases, la portée du refus sur la surface observée et la reprise du passage après changement de terrain. Pour le producteur de cavités, distinguer les commandes encore inédites de celles déjà essayées et nommer ce que la pièce devrait avoir en commun avec une forme visible, ou garder la question ouverte.
