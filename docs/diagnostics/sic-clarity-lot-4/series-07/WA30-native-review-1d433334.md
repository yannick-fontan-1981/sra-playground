# WA30 — archive de la revue native `1d433334`

## Résultat et périmètre

**9 niveaux sur 9, 613 actions, aucune récupération**, depuis le niveau 1. Les quatre comparaisons avec F sont vraies : commandes/trace, effets, préfixes par niveau et budgets. Cette réussite ne vaut pas admission éditoriale.

Source relue : `1d433334430e6531bba4949b8f08673cb2d48821`. Comparaison directe : `d2bb9230ca263f06a019e71bf52acae5dee4c097`.

La revue couvre **70 actions / 210 champs** : A1, A360–362 et A548–613, soit tout le niveau 9. Les 543 autres actions ne reçoivent pas de nouvelle note.

| Canal | Proposés blancs | Héritage orange | Gain depuis d2bb |
| --- | ---: | ---: | ---: |
| Why | 62 | 8 | +23 |
| Check | 47 | 23 | 0 |
| Observed | 2 | 68 | 0 |
| Total | 111 | 99 | +23 |

**Note : 3,8/5 sur ces seules 70 actions**, contre 3,5 auparavant. Axes : clarté 3,5 ; fidélité 4 ; continuité 3,5 ; utilité des preuves 3 ; présence mécanique 5. Le registre commun reste inchangé : le reçu compte 0 action qualifiée et 613 non revues. Les blancs ci-dessus sont des propositions documentées.

## Reçu et qualification d’intégrité

[Run 48487371366](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487371366), job `148949497168`, succès. [Artefact 16374740258](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487371366/artifacts/16374740258), 44 080 982 octets. Digest API et journal d’envoi : `2fc147fb9642023ce20b58b30dbde342f37e4690308298e8466d440391edd504`.

**Exécuteur hors ligne : cette archive finale n’a pas été téléchargée ni hachée indépendamment en local.** Les 70 localisateurs offset/bytes/sha256 sont les exports exacts du runner, pas des hachages d’audit recalculés.

TypeScript, les trois fichiers de tests ciblés et le rejeu natif ont un code de sortie 0. Trace : `b66300dd5d4096e5a33d3facc34ff9f5ff21fcd6d2238d60f5f69b93a8c9add9`.

Le [reçu JSON](WA30-native-receipt-1d433334.json) conserve l’objet `SIC_SERIES` exact et les métadonnées de provenance séparées. La [matrice](WA30-native-review-1d433334.json.gz) conserve chaque triplet, l’héritage de la même action, le composé d2bb, les faits, les preuves, le Check natif, les localisateurs et les trois décisions indépendantes.

## Lecture chronologique et identités

Les **28 Why modifiés** ont été relus dans l’ordre : A550–568 puis A587–595, contre l’héritage et le composé d2bb de la même action. Les **182 autres champs** sont textuellement identiques et gardent exactement leur verdict précédent.

Les 70 commandes, les 210 champs hérités, les références de preuve après normalisation des identifiants de session et les 70 PNG sont identiques. Les seuls faits ajoutés sont **52 cellules `receivingContact` : 19 dans le trajet choisi et 33 dans les alternatives réellement évaluées**. Après retrait de cette seule clé, tous les faits sont identiques. Les alternatives ne doivent donc pas être décrites comme totalement inchangées.

Les images déjà inspectées sont réutilisées après identité : A1, A360, A548, A549, A550, A553, A557, A562, A569, A575, A595, A596, A609, A610, A612 et A613. Les PNG finaux A550, A553, A587 et A595 ont été inspectés dans ce passage : **17 actions distinctes vues**, et non 70.

La source finale sélectionne 10 moments dans le périmètre : A1, A548, A557, A558, A569, A594, A595, A609, A612, A613. Tous possèdent les champs attendus. D2bb en sélectionnait 8, sans A594 et A595. **10/10 mesure seulement la présence**, sans admission. Le score mécanique 4,8 de WA30 entier ne remplace pas cette note humaine limitée.

Après réinitialisation du store, la matrice d2bb commise, blob `87734a4da5f880e2d24bd58fe5378f484706dd9d`, a été relue et son gzip contrôlé (CRC et longueur). Ses 70 lignes correspondent aux lignes WA30 du journal d2bb. Les deux journaux ont été récupérés à nouveau et les identités recalculées. Les jugements sont ceux effectivement formulés avant l’interruption ; ils ne sont pas inférés de la victoire.

## Avant/après et preuves

### A550 — niveau 9, action 3 : retrouver le côté de reprise

Héritage : “The other piece can then try collecting it from the other side.”

D2bb : “The placement at row 4, column 12 may allow the other carrier to test the pickup of the piece with the dark gray border at row 6, column 12.”

Final : “The placement at row 4, column 12 may allow the other carrier to test the pickup of the piece with the dark gray border at row 6, column 12 from row 3, column 12.”

Les faits `transfer.landing=[11,3]` et `transfer.receivingContact=[11,2]` localisent dépôt et reprise. Les 3 mouvements du segment, les 5 commandes de mouvement du trajet et les 7 routes comparées restent distincts. La phrase décrit une reprise future possible, sans inventer la présence actuelle d’un transporteur à cet endroit. Why est proposé blanc.

Le contact provient du port réellement choisi dans `planSectorRelay`, [oriented-delivery.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/1d433334430e6531bba4949b8f08673cb2d48821/src/sic/oriented-delivery.ts), ligne 1188 : `receivingContact: add(stage.end.cargo, face)`. Les ports mesurés par `sector-delivery.ts` relient le secteur de départ au secteur receveur selon ce `face`. Le code sait qu’un transporteur existe dans le secteur receveur ; il n’identifie pas lequel. Les deux lignes d’appelant ajoutent la rétention descriptive et son type, sans changer recherche, garde ou progression.

### A553 — niveau 9, action 6 : pourquoi Space maintenant

Héritage : “The part at row 6, column 12 is in front.”

Final : “The piece with the gray border at row 6, column 12 occupies the facing contact of the controlled carrier at row 7, column 12.”

`pose=[11,6]` + `face=[0,-1]` = `part=[11,5]`. La pièce est déjà devant le porteur : Space peut tester son attachement, avant le transport et la reprise envisagée de l’autre côté. A563 porte la même relation avec ses propres cellules. A562 conserve la rotation sur place préalable ; A556 et A568 séparent dépôt atteint, maintien après détachement et reprise éventuelle.

### A587 — niveau 9, action 40 : orientation au point prévu

D2bb : “The contact of the other carrier at row 12, column 4 requires the alignment at row 11, column 4. Check whether the contact clears the route of the delivery.”

Final : “The controlled carrier must have the downward orientation at row 11, column 4 to prepare the facing contact with the other carrier at row 12, column 4. Check whether the contact clears the route of the delivery.”

`stance=[3,10]` et `goal=[3,11]` donnent la direction vers le bas au futur point de contact, distincte de l’orientation courante pendant l’approche. Le but reste un essai de dégagement du trajet, sans annoncer son succès. A595 conserve en plus l’arrivée prédite après un tour et la rotation sur place. Son Observed reste orange : “51 pixels changed” perd l’arrivée visible de l’autre porteur.

“Facing contact” reste peu idiomatique. Les cellules et la direction explicite rendent ici la relation compréhensible, mais une variante privée “is in front of” avec les clauses existantes est préférable. L’archive juge le texte réellement joué ; aucune variante future n’est admise d’avance.

## Huit Why orange : propriété exacte

| Actions globales | Lacune conservée | Propriété |
| --- | --- | --- |
| 548–549 | Préparation, repère en pixels et témoin historique insuffisants | Préparation et rendu communs |
| 558–559 | “projected placement” perd les cellules et bords réellement retenus | **Privé, faits disponibles** dans revision.expected et revision.actual |
| 570 | “projected placement” ne localise pas la condition réfutée | Les seules valeurs scalaires de bord expected=4 et actual=4 ne suffisent pas à identifier cette condition |
| 596 | “occupies the contact” perd “directly in front” | **Privé, faits disponibles** : pose [4,6] + face [0,-1] = goal [4,5] |
| 612–613 | Positions et compte correctement datés comme antérieurs, mais données externes actuelles absentes ; vrai témoin A610 non numéroté | Retour revalidé à retenir et rang historique à rendre |

La relecture des huit Why corrige une classification initiale trop large : **A558 retient réellement** revision.expected=[[[11,3],3]] et revision.actual=[[[11,3],5]], soit le bord attendu 3 puis le bord observé 5 à la ligne 4, colonne 12. **A559 retient réellement** expected=[[[12,3],null]] et actual=[[[12,3],5]], soit l’absence de pièce attendue puis une pièce au bord 5 à la ligne 4, colonne 13. Leur rendu peut être corrigé dans le producteur privé. Les attentes du Check projeté courant restent un problème distinct. À A570, les scalaires expected=4 et actual=4 proviennent du bord de repos et du bord observé (describeWalkDivergence, ligne 323), pas de comptes. La cellule withdrawnContact et le rôle de cette attente ne sont pas retenus dans sa révision ; ces deux valeurs égales ne permettent pas de reconstruire la condition de repos contradictoire.

Les **23 Check orange** restent les deux préparations et les 21 contrôles projetés insuffisamment localisés. Les **68 Observed orange** restent indépendants : leurs descriptions génériques perdent des résultats physiques utiles. À A613, la victoire officielle ne remplace pas la nouvelle pièce au repos en ligne 6, colonne 8, les 9 pièces visiblement au repos sur 13 et la question du critère complet de victoire.

## Actions exactes à ouvrir dans Playground

Sélectionner WA30 et la session associée au source `1d433334`.

| Niveau | Actions dans le niveau | Actions globales | Objet |
| --- | --- | --- | --- |
| 1 | 1 | 1 | Premier choix |
| 6 | 38–40 | 360–362 | Chaîne antérieure conservée |
| 9 | 1–2 | 548–549 | Préparation orange |
| 9 | 3–9 | 550–556 | Approche, pièce en face, attachement, transport, dépôt, reprise |
| 9 | 10–12 | 557–559 | Réfutation et changement de dépôt |
| 9 | 15–16 | 562–563 | Rotation sur place puis Space |
| 9 | 21–23 | 568–570 | Dépôt, retour non conforme, nouveau plan |
| 9 | 40–49 | 587–596 | Orientation, arrivée prévue, contact |
| 9 | 62–66 | 609–613 | Dégagement, vrai témoin, attentes revalidées, victoire |

## Reprise exacte

Archiver cette revue sur la branche dédiée avec **A596 encore orange sur 1d433334**. Préparer ensuite l’ultime correction privée autorisée de la relation devant et de sa tournure naturelle, avec tests causaux, sans modifier l’appelant ni la recherche. Rendre aussi les tuples de réfutation réellement retenus à A558–559 ; ne pas reconstruire la condition absente à A570 ni les positions externes A612–613. Root seul commet et demande le dernier rejeu WA30 depuis le niveau 1 ; aucun autre jeu n’est relancé.
