# WA30 — revue indépendante du reçu d6af9503

**70 actions, 210 champs relus dans l’ordre.** Périmètre : A1, A360–362 et tout le niveau 9, A548–613. Les 543 autres actions ne reçoivent pas de note éditoriale ici. Cette revue est celle du source `d6af95037f371627148990af41a02c7880a2aa41`, avant les nouvelles corrections demandées à l’issue de la revue.

| Canal | Candidat éligible au blanc | Texte hérité à garder en orange |
| --- | ---: | ---: |
| Why | 14 | 56 |
| Check | 42 | 28 |
| Observed | 2 | 68 |

Il s’agit de propositions d’admission par champ. Le registre n’est pas modifié ; l’admission effective reste nulle. Une amélioration de Check ne compense pas la perte d’un détail dans Why.

La note est **3,1/5 sur ces seules 70 actions** : clarté 2,5 ; fidélité 2,5 ; continuité 2,5 ; utilité des preuves 3 ; présence aux moments décisifs 5. La présence mécanique est de 8/8 sur A1, A548, A557, A558, A569, A609, A612, A613. Elle n’autorise aucun blanc. Le corpus F de la revue initiale retenait A549 à la place d’A612 ; la comparaison de couverture n’est donc pas un jugement sur huit événements strictement identiques.

## Reçu et contrôle des preuves

Run `48474969792`, archive `16368625263`, fichier `series07-d6af9503.zip`, SHA256 `9081993a742589ed34fdd7bab3851bcecdb2d6cc2c8f08e900a9a9ae5bdbcba6`. Le reçu natif rapporte WA30 depuis L1 : 9/9 niveaux, 613 actions, trace `b66300dd5d4096e5a33d3facc34ff9f5ff21fcd6d2238d60f5f69b93a8c9add9`. TypeScript, tests, traces, effets, préfixes et budgets concordent avec F. Ce résultat atteste le parcours ; il ne valide pas la clarté des phrases.

Les 70 lignes détaillées ont été relues dans `candidate.jsonl.audit.jsonl` à leurs offsets, avec contrôle de chaque SHA256. Les images publiques et le certificat de choix correspondent exactement à `WA30-review.json`. Les 210 textes hérités sont identiques à ceux du dossier F. Les vérifications sont conservées dans `WA30-d6af9503-native-verification.json`.

13 triptyques inspectés : A1, A360, A548, A549, A553, A557, A569, A575, A595, A596, A609, A610, A613. Le JSON compressé associé contient les 210 verdicts indépendants, chaque texte avant/après, les faits, preuves, offsets, hashes et huit dossiers de correction.

## Gains effectivement vérifiés

**A360 → A361 → A362, niveau 6.** Le coût complet restant est maintenant 11 → 10 → 9, à partir de `delivery.actions - index`, au lieu de répéter la valeur du début du préfixe. La pièce chargée est localisée dans la scène du pas courant. A361 hérité disait encore « part at row 8, column 15 » ; le nouveau Why indique la pièce blanche à row 7, column 15, le transporteur à row 7, column 14 et la cible row 5, column 8. Les Check suivent séparément le transporteur, la pièce, l’orientation et les autres pièces.

Les Why éligibles sont A360–362, A574–576, A600–607. Sur les prises A574/A600, le geste Space devient explicitement un test d’attachement au service de la livraison. Sur les transports, les positions actuelles remplacent l’ancien site initial et le nombre restant suit le préfixe. Les preuves restent celles que le producteur avait effectivement utilisées.

**A548 et A549, Observed seulement.** Le nouveau texte conserve l’arrivée réellement observée et l’échec de la position indiquée, tout en donnant le déplacement depuis la position précédente. Les images confirment ce contraste. Ce sont les deux Observed éligibles ; le Why et le Check préparés restent orange.

## Pertes propres au producteur à corriger

### WI1 — Handoff et coût de transfert

A550 indique désormais la bonne pièce, la bonne position de préparation et la future reprise, mais perd les **5 commandes de mouvement de la route complète** : il ne garde que les 3 mouvements de la portion courante. Les deux nombres existent dans les faits (`transfer.moves=5`, `route.remaining=3`) et n’ont pas la même portée. A553 perd de même les 2 mouvements encore prévus après le test de prise.

A554–555 et A564–567 perdent l’espace prévu pour le transporteur et la pièce chargée. La phrase « placement enables pickup » transforme aussi l’essai de reprise par l’autre transporteur en un effet plus assuré. Le simple mot « site » ne dit plus qu’il s’agit d’un point de transfert partagé, distinct d’un receveur final.

Tests à conserver : A550 (3 contre 5), A553 (2 mouvements), A554 (deux objets doivent passer), A556 (détachement puis essai de reprise à un site partagé). Les faits doivent rester identiques ; le sens de l’étape, son coût et l’incertitude doivent être réparés dans la phrase.

### WI2 — Préparer un attachement et tourner sur place

Dans les approches de livraison directe, « prepare the contact » ne conserve pas l’explication héritée : se mettre face à la pièce pour tester son attachement. Sur A562, la position de préparation est déjà atteinte ; Up change seulement l’orientation. Le nouveau Why dit encore que le transporteur approche la case qu’il occupe. `pose`, `face`, `transfer.contact/part` et `prediction` permettent de distinguer ces situations sans inventer un mouvement.

### WI3 — Le repos appartient aussi au Why de détachement

A577/A608 demandent dans le nouveau Why si la pièce reste après le détachement. L’héritage précisait aussi son état de repos. Le nouveau Check mentionne le repos mais ne répare pas ce manque du Why. La position et l’orientation du transporteur doivent être préservées dans les Check d’interaction lorsque le garde les surveille.

### WI4 — Préparer puis tester le contact avec l’autre transporteur

A587–594 gardent la position de préparation mais omettent la case de l’autre transporteur. A587 doit conserver row 11, column 4 pour la préparation et row 12, column 4 pour l’autre pièce. A595 conserve bien la prévision d’une arrivée en un tour ; le lien avec le changement d’orientation sur place doit encore être exprimé. A596 perd dans Check la conservation de l’orientation du transporteur contrôlé. L’image confirme la disparition après le test ; elle ne justifie pas de raconter cette disparition avant le geste.

### WI5 — Check contradictoire pendant l’attente

A609 et A611–613 demandent successivement que les autres pièces conservent leurs positions, puis que la pièce transportée par l’autre acteur bouge. `partExpectation='unchanged'` vient de la construction du chemin, mais la branche `deliveryWait` autorise ces transports externes et revalide leur progression. Cette garantie générale d’immobilité ne doit pas être rendue pendant l’attente.

### WI6 — Absence d’une pièce au repos et faits figés dans le préfixe

`pending` signifie que la condition de repos n’est pas vérifiée sur le receveur. Cela ne signifie pas que la case est physiquement vide : « unfilled receivers remain empty » est trop fort.

Sur A612/A613, `reserved.box=[7,7]` et les cinq receveurs de `pending` proviennent encore du début du préfixe A611. Les retours externes ont déjà été acquis, mais ces champs du certificat n’ont pas été reconstruits depuis `deliveryWaitReturns`. Leur position et leur nombre ne doivent pas être présentés comme actuels. Les qualifier explicitement comme observations antérieures évite une fausse précision ; rafraîchir ces faits depuis le retour revalidé reste un travail distinct, avec une preuve de capture à la bonne action. Ne jamais calculer une position nouvelle à partir de la seule commande du transporteur contrôlé.

## Limites communes et faits encore manquants

**WI7 — Quels marqueurs vérifier ?** Les Check de 21 actions parlent des « projected positions and borders » sans conserver dans leur certificat la liste des cellules et valeurs surveillées. A557 exige de regarder row 4, column 12 ; la couleur observée est 5 au lieu de 3. A558 trouve une pièce à row 4, column 13 là où aucune n’était prévue. Le garde natif possède ces attentes ; la phrase et ses faits doivent les transporter explicitement. L’ajout d’une formule « tracked pieces » ne suffit pas à rendre ce Check blanc.

**WI8 — Observed.** Les pixels changés et les translations d’un « pattern » omettent très souvent le transporteur, la pièce chargée, leur orientation ou le progrès dans les receveurs. A557/A558/A569 omettent la condition précise qui a réfuté la route, alors que le déplacement propre a réussi. A595 perd l’arrivée de l’autre transporteur au bon moment. A596 perd la disparition et le lien avec son interférence antérieure.

**A613.** Le seul « SIC completed level 9 » ne conserve pas le receveur nouvellement occupé row 6, column 8, les 9/13 receveurs montrant une pièce au repos dans l’image retenue, ni le fait que l’arrangement gagnant complet reste ouvert. Les quatre conditions non observées ne peuvent pas être déduites du compteur officiel.

## Reprise exacte

Corriger le module privé de WA30, sans modifier le choix, le garde, la progression ou les faits du caller. Ajouter les contre-épreuves WI1–WI6. Geler les nouveaux blobs, rejouer WA30 seul ou avec HPDL/MIND depuis L1, puis comparer les nouveaux 210 champs à cette revue d6af. Les corrections futures n’héritent pas de la note ni des admissions de ce reçu.

Dans Playground, ouvrir WA30 A360→A361→A362 ; puis niveau 9 A550→A553→A554→A556, A557→A558→A559, A562→A563, A569→A570, A574→A577, A587→A595→A596, et A609→A613. Valider chaque canal sur sa propre preuve.
