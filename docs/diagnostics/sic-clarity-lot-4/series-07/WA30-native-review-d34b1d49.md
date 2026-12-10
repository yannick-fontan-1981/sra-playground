# WA30 — revue native finale sur `d34b1d49`

## Résultat vérifié et portée

**WA30 termine 9 niveaux sur 9 en 613 actions depuis le niveau 1, sans récupération.** TypeScript, les trois fichiers de tests ciblés et le rejeu natif réussissent. Trace, effets, préfixes par niveau et budgets sont identiques à F.

Source native : **`d34b1d497de7a9d7ef388d6a1b864c5b6aaaa1da`**. Comparaison éditoriale directe : `1d433334430e6531bba4949b8f08673cb2d48821`.

La revue conserve le même périmètre : **70 actions / 210 champs**, A1, A360–362 et A548–613 (tout le niveau 9). Les 543 autres actions ne reçoivent pas de nouvelle note.

| Canal | Proposés blancs | Héritage conservé orange | Gain depuis 1d |
| --- | ---: | ---: | ---: |
| Why | 65 | 5 | +3 |
| Check | 47 | 23 | 0 |
| Observed | 2 | 68 | 0 |
| Total | 114 | 96 | +3 |

**Note : 4,0/5 pour ces seules 70 actions.** Axes : clarté 4 ; fidélité 4 ; continuité 4 ; utilité des preuves 3 ; présence mécanique 5. Le gain vient des réfutations enfin localisées et datées, et de la relation devant rendue naturellement. La faiblesse des Observed reste visible dans la note.

Aucune admission de production n’a été ajoutée au registre commun. Le reçu indique toujours 0 action qualifiée et 613 non revues par le registre. Les décisions ci-dessus sont les propositions séparées de la revue éditoriale.

## Reçu et intégrité

- [Run 48493388728](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48493388728), job `148969570298`, succès.
- [Artefact 16376052368](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48493388728/artifacts/16376052368), 44 084 794 octets.
- Digest API et journal d’envoi : `a82348d9882740c4ed0e4a63ae874450e7ee3f39dd1fde248bb1ddaab603c82a`.
- **L’archive finale n’a pas été téléchargée ni hachée indépendamment en local.** Cette qualification reste distincte du digest fourni par GitHub et du journal d’envoi.
- Trace publique : `b66300dd5d4096e5a33d3facc34ff9f5ff21fcd6d2238d60f5f69b93a8c9add9`.
- `sameTrace`, `sameEffects`, `sameLevelPrefixes` et `sameBudgets` : true.

Le [reçu natif](native-receipt-d34b1d49.json), les [métadonnées d’archive](artifact-metadata-d34b1d49.json) et l’[audit des sources](../source-identity-d34b1d49.md) sont sauvegardés séparément. La [matrice finale](WA30-native-review-d34b1d49.json.gz) contient les 70 triplets, l’héritage de chaque action, le composé 1d, les faits, les preuves, les Checks natifs et tous les verdicts.

## Identité brute et lecture du delta

**L’identité des faits et des preuves est brute : aucune normalisation d’identifiants de session n’a été nécessaire.** Chaque champ JSON extrait a été comparé par sérialisation, avec son ordre et ses chaînes exactes. Un premier contrôle normalisé a été doublé par ce contrôle brut. Cela ne signifie pas que les lignes d’audit entières sont identiques : leur SHA source et leurs localisateurs diffèrent.

| Élément dans les 70 actions | Résultat |
| --- | --- |
| Commandes | 70 identiques |
| Héritages Why/Check/Observed | 210 champs identiques |
| Faits du choix | 70 identités brutes, aucun ajout ni retrait |
| Preuves et decisionRef | 70 identités brutes pour chacun |
| Check natif complet | 70 identités brutes |
| PNG avant / premier retour / retour stabilisé | 70 identités exactes du contenu binaire |
| Check et Observed composés | 140 champs identiques |
| Why composé | 16 modifiés, 54 identiques |
| Verdicts conservés sans changement | 194 champs |

Les **16 Why modifiés** ont été relus dans l’ordre :
**A553, A558, A559, A563, A574, A587–596, A600**.
Chaque texte a été comparé à l’héritage de la même action et au composé 1d. Les **194 autres champs gardent leur verdict antérieur**.

Les 17 images déjà inspectées sont réutilisées après identité exacte. Quatre nouveaux triptyques ont été inspectés : A558, A559, A574 et A600, soit **21 actions distinctes vues visuellement** en cumul. L’identité de 70 PNG n’est pas présentée comme 70 inspections visuelles.

Les 70 localisateurs offset/bytes/sha256 sont les valeurs exactes émises par le runner. Aucun hachage indépendant des lignes de cette dernière archive n’a été recalculé.

La source finale sélectionne 12 moments décisifs dans ce périmètre : A1, A548, A557, A558, A559, A569, A570, A594, A595, A609, A612, A613. Tous possèdent les champs attendus. **12/12 mesure uniquement la présence**, jamais l’admission. La sélection 1d comptait 10 moments, sans A559 et A570. Le score mécanique 4,8 sur tout WA30 reste séparé de la note de clarté 4,0 limitée.

## Réfutations : le lien manquant est maintenant explicite

### A558 — niveau 9, action 11

Le composé 1d ouvrait par :

> The earlier return contradicted the projected placement.

Le composé final ouvre par :

> The return of action 557 contradicted the projected placement. The earlier route expected a piece with the gray border at row 4, column 12. The return of action 557 showed a piece with the black border at row 4, column 12.

Ces faits étaient déjà disponibles : `revision.expected=[[[11,3],3]]` et `revision.actual=[[[11,3],5]]`. La palette native donne les noms gray et black ; aucune couleur n’est inventée depuis l’image.

La référence exacte est :

`sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:558:frame:994ad51b1e3bc7b6`.

Elle est présente dans evidence et égale **A557.check.observationRef**. Le texte explique une réfutation connue avant le geste A558, pas l’effet futur de celui-ci. Les informations héritées sur la préparation, le dépôt partagé, le côté de reprise, les 5 mouvements du segment, les 9 commandes du trajet et les 7 routes comparées restent conservées. Why passe au blanc proposé.

### A559 — niveau 9, action 12

Le composé final explique :

> The return of action 558 contradicted the projected placement. The earlier route expected no piece at row 4, column 13. The return of action 558 showed a piece with the black border at row 4, column 13.

Les tuples réellement retenus sont `expected=[[[12,3],null]]` et `actual=[[[12,3],5]]`. **null signifie aucune pièce attendue à cette cellule**, pas un receveur vide.

La référence `…:epoch:9:revision:559:frame:22db2a0e523c2aca` figure dans evidence et égale **A558.check.observationRef**. Le lecteur voit pourquoi le dépôt prévu en ligne 4, colonne 13 n’est plus libre et pourquoi le nouveau plan vise la ligne 4, colonne 12. Le trajet, la reprise future possible et les coûts restent explicites. Why passe au blanc proposé.

Le sens des tuples a été vérifié dans `describeWalkDivergence`, appelant inchangé : les lignes 307–318 retiennent les cellules réellement différentes et leurs codes de bord. Le producteur privé n’a ni ajouté de fait ni reconstruit une attente depuis le retour.

## Devant : fait acquis, geste maintenant utile

### A596 — niveau 9, action 49

Héritage :

> The other moving piece is directly in front at row 6, column 5. Contact tests whether it can be removed from the delivery route.

Composé final :

> The other carrier at row 6, column 5 is in front of the controlled carrier at row 7, column 5. Check whether Space clears the route of the delivery.

La relation est prouvée par `pose=[4,6]` + `face=[0,-1]` = `goal=[4,5]`. Le lecteur peut retrouver les deux porteurs et comprendre pourquoi le contact est testé maintenant. Le texte ne promet pas le retrait. Why devient proposé blanc ; Check garde son blanc proposé et Observed son orange antérieur.

A553 et A563 conservent de même la pièce déjà devant le porteur avant Space. À A574 et A600, la tournure naturelle remplace « occupies the facing contact » sans perdre destination, nombre de commandes ou comparaison des routes.

### A587–595 — niveau 9, actions 40–48

« Prepare the contact » remplace « prepare the facing contact ». L’orientation cardinale au point prévu reste explicite, ainsi que la cellule de l’autre porteur. La direction exigée à ce point ne devient pas l’orientation actuelle pendant l’approche.

À A595, la prévision d’arrivée après un tour et la rotation sur place sont conservées. Why reste proposé blanc. Observed reste orange : ses pixels modifiés ne remplacent pas l’arrivée visible au contact.

## Limites conservées, sans fait inventé

Les **cinq Why orange** sont exactement **A548, A549, A570, A612 et A613**.

- **A548–549** : producteur commun de préparation, repères en pixels et témoin historique encore insuffisamment expliqués.
- **A570** : la révision conserve seulement les valeurs scalaires de bord 4/4, issues du bord de repos attendu et du bord observé. La cellule du contact précédent et le rôle explicite de la condition ne sont pas retenus. Ces valeurs égales ne permettent pas de localiser ce que le retour n’a pas vérifié. Le texte générique reste orange.
- **A612–613** : les positions et le compte figés sont correctement datés comme antérieurs. Les observations externes actuelles après revalidation ne figurent toujours pas dans les faits descriptifs. Le vrai témoin de transport A610 reste distinct du soutien immédiat après A611/A612 ; son rang historique demeure une limite commune.

Les 23 Check orange gardent leurs lacunes de localisation des attentes projetées ou de préparation. Les 68 Observed orange gardent leurs pertes de résultats physiques et de preuves de retour. La réussite officielle de A613 ne remplace pas les détails visibles du dépôt et la question du critère complet de victoire.

Ces limites sont des données de preuve absentes ou des chemins communs à rapprocher. Les faits privés disponibles identifiés dans les huit Why orange de 1d ont été traités ; ils ne sont plus classés à tort comme absents.

## Validation technique

Le module joué est `c182c1e69f91eec9106642b80f55987d8779321a` ; le test privé est `e9e187f0a0e37b28867ab76e4dcb7f18cbc816ea`. L’appelant reste `59f5fddc3532000b55b7c35ecc483d74915e32b9`.

Les **19 tests du fichier privé** et les deux autres fichiers ciblés passent dans le gate. Les contre-épreuves couvrent la face non concordante, le but absent, les tuples malformés ou décalés, null, la preuve absente, le témoin historique et les scalaires 4/4. La frontière JSON natif passe. Aucun producteur commun, rendu, palette, recherche, garde ou progression n’a été modifié.

## Actions exactes à ouvrir dans Playground

Sélectionner WA30 et la session associée à la source **`d34b1d49`**.

| Niveau | Actions du niveau | Actions globales | Vérification |
| --- | --- | --- | --- |
| 9 | 6 | 553 | Pièce devant le porteur avant Space |
| 9 | 10–12 | 557–559 | Retour contradictoire, bord puis occupation inattendue, nouveau dépôt |
| 9 | 16 | 563 | Second attachement et reprise depuis l’autre côté |
| 9 | 23 | 570 | Condition de repos encore non localisée |
| 9 | 27 | 574 | Attachement avant livraison directe |
| 9 | 40–49 | 587–596 | Orientation future, arrivée après un tour, contact devenu possible |
| 9 | 53 | 600 | Pièce située à gauche du porteur, livraison suivante |
| 9 | 62–66 | 609–613 | Vrai témoin A610, observations datées et limites finales |

Le périmètre complet reste A1, A360–362 (niveau 6, actions 38–40) et les 66 actions du niveau 9.

## Reprise exacte

Root sauvegarde cette note et la matrice, puis clôt les documents du lot. **Conserver les 96 champs refusés en orange**. Au rapprochement des cinq lots, traiter la préparation commune, le transfert des faits de retour, les attentes projetées, les données externes revalidées et la résolution des témoins historiques. Aucun autre correctif privé ni rejeu n’est demandé dans ce périmètre. Intégration sur main, campagne complète et publication restent au rapprochement collectif.
