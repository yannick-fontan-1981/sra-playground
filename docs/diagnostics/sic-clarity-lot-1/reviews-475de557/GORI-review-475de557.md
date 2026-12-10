# GORI — revue chronologique des 46 actions, source `475de557`

## Résultat vérifié et portée

Rejeu natif depuis L1 sur `475de557a0086129a9bf0c3bd9283dd24c66c830`, branche `codex/sic-clarity-lot-1`, run `48466663429`, job `148880312237` : **6/6 niveaux, 46 actions**, réparties **2, 6, 7, 3, 25, 3**. Les six préfixes et la trace `42300732e791649c4f0644baa828503be1239d5129dd795174dd6f85f6617639` sont identiques à F. Les contrôles natifs et la reconstruction des 32 certificats du producteur modifié passent. Les 14 actions de la famille d’exploration conservent des clauses capturées et exactement rendues ; elles ne sont pas déclarées indépendamment recomposées depuis leurs faits.

Les **46 actions ont été lues dans l’ordre**, avec **138 comparaisons** Why, Check et Observed contre les textes hérités de la même action. Les faits et les branches source ont été rapprochés des cas décisifs. Toutes les images d’animation n’ont pas été inspectées visuellement ; ce rapport qualifie la revue chronologique du texte et de ses faits, pas une reproduction manuelle dans le Playground livré.

| Canal | Candidats admis sur ce texte exact | Candidats refusés, hérité conservé |
| --- | ---: | ---: |
| Why | 28 | 18 |
| Check | 24 | 22 |
| Observed | 2 | 44 |

Les verdicts détaillés sont dans [GORI-editorial-475de557.json](GORI-editorial-475de557.json). Ils s’appliquent à cette source et ces phrases exactes. Ils ne rendent pas les autres champs blancs et ne créditent pas les corrections suivantes.

## Ce qui explique mieux le plan

### L3 A13 → A14 → A15 : préparer le réglage avant de reprendre la même visée

À **A14**, l’hérité disait :

> The previous path ended near an obstacle. The model projects that increasing the gauge lets the same aim clear it.

Le candidat de cette source dit :

> The earlier route ended at the obstacle at pixel (51, 45). Right increased the gauge at pixel (28, 61) by 3 pixels. The model of the measured motion predicts that the route of Click at pixel (14, 25) can clear the obstacle at the setting of 37 pixels. SIC uses Right to prepare the setting of 37 pixels before the next test of Click at pixel (14, 25).

Le Why explique où le parcours précédent a rencontré l’obstacle, quel contrôle a déjà augmenté la jauge et quelle visée sera reprise après la préparation. Les faits sélectionnés sont `impact.point=[13,24]`, `impact.obstacle=[46,30,53,57]`, `count=34`, `adjustment.delta=3`. L’impact vient du retour A13, référence de révision 14 ; l’augmentation précédente vient de la révision 13. Le sélecteur teste effectivement la projection à `count + delta` dans cette branche. **Why est admis ; Check reste refusé** car le garde natif vérifie seulement une hausse et l’immobilité des pièces, pas un nouveau compte exact.

À **A15**, le même clic est maintenant motivé par la jauge réellement mesurée à 37 et par la projection qui dégage l’obstacle et atteint la cible. Le Check nomme le départ et la cible. Le résultat composé ne garde pourtant que la fin du niveau et perd l’arrivée suivie sur la cible : **Observed reste orange**.

### L6 A46 : la visée sert un contact et évite les portails observés

L’hérité donnait la jauge, la cible, la visée et une absence de contact avec les portails sans les localiser. Le candidat conserve ces quatre éléments :

> The gauge at pixel (28, 61) has a fill of 29 pixels. The measured motion predicts that Click at pixel (32, 4) can bring the moving piece to the stationary piece at pixel (60, 42). The projected route avoids the visible portal at pixel (36, 10), the visible portal at pixel (20, 14), the visible portal at pixel (17, 8), and the visible portal at pixel (60, 16).

`projected=[31,3]`, `count=29`, `peer=[55,37,63,45]` et les quatre boîtes de `avoidedPortals` ont été retenus avant la commande. Les coordonnées natives sont à base zéro ; les pixels composés sont à base un. Le Why décrit une prévision, sans transformer la victoire ultérieure en motif du choix. **Why et Check sont admis ; Observed ne l’est pas**, car “SIC completed level 6” omet encore le contact suivi dans l’animation.

## Défauts trouvés avant de relancer

| Actions | Lacune du candidat `475de557` | Fait réellement utilisé et correction préparée |
| --- | --- | --- |
| A5, A6, A9–A12, A14, A16–A17, A19–A20, A23–A29, A45 | Le Check annonce le compte courant plus le dernier delta, alors que le garde attend seulement une hausse. | `expectedSign=1`. Retirer la destination numérique du Check ; garder le delta passé dans Why. |
| A6, A12 | Une projection trouve un contact au compte courant, puis le texte dit seulement qu’elle a besoin de « confirmed support ». On ne comprend pas pourquoi SIC augmente encore la jauge. | Le sélecteur exige `contact_solution` au compte courant **et** au compte inférieur. Dire cette condition sans la présenter comme un contact physiquement confirmé. |
| A23 | La préparation suivante perd l’observation héritée du dernier essai animé à ce réglage. | `priorTrial.aim.count=29`, point `[19,23]`, révision 23 : rétablir le mouvement observé et le contact encore non confirmé avant la hausse. |
| A1 | Le Check demande de suivre une pièce mobile alors qu’aucun mouvement n’a encore été mesuré. | `measuredFrameCount=0`, pas de source ni de cible : vérifier d’abord si une pièce bouge. |
| A13 | Le Why garde une source non confirmée mais perd le fait que plusieurs candidats sont possibles. | `sourceCandidate` vient du cas `current_source_peer_not_unique` : conserver les candidats multiples. |

Le premier défaut est matériellement visible à **A5** : le Check candidat attend **25 → 28**, alors que le reçu constate **25 → 27**. Les mêmes extrapolations contredisent les valeurs mesurées à **A12, A16, A24, A26, A28**. Les treize autres Checks de cette forme restent refusés même si leur nombre tombe juste : le contrat réellement contrôlé n’est pas une répétition du delta précédent.

Les corrections sont groupées dans le helper du producteur et ses tests ; elles ne modifient ni les commandes, ni le modèle, ni les sélecteurs, ni les textes hérités. **12/12 tests ciblés** passent localement et le diff est propre. Leur qualification native appartient au prochain SHA et au prochain rejeu, pas à ce rapport.

## Lacunes communes à rapprocher entre lots

Les dossiers précis et les tests proposés sont ajoutés à [common-integration-gori-regn.md](../common-integration-gori-regn.md) :

- Les résultats de trajectoire, de jauge et de contact sont réduits à un compteur ou une fin de niveau. La chaîne entre le retour et le geste suivant disparaît notamment à A1→A2, A13→A14 et A43→A44.
- A7 est `undecided` et A29 `magnitude_adjustment_unconfirmed`, mais Observed émet une contradiction générique. Un garde non satisfait ne prouve pas seul une contradiction physique.
- A29→A30 n’explique pas pourquoi le contrôle de jauge connu cède la place à l’exploration publique. A32–A43 Why classent les clics sans conserver leur question expérimentale locale/ailleurs.
- A42 omet le centre noir devenu gris dans un patch de cinq pixels : le compte des remplacements de la seule couleur sélectionnée vaut quatre, celui des changements ciblés vaut cinq.
- A32/A40 répètent plusieurs formulations d’un même retour inchangé ; l’hérité est plus clair.

Les deux Observed admis, **A30/A31**, nomment et mesurent la barre cyan qui rétrécit de 22 à 19 puis revient à 22 pixels. Le fait `nativeCheck.observationFacts.rectangle` garde ses bornes avant/après et sa couleur. Cette amélioration de résultat n’admet ni le Why ni le Check de ces actions.

## Note limitée au périmètre relu

**3,0/5 sur les 46 actions natives de `475de557`.** Barème commun : `(clarté + fidélité + enchaînement + preuves + couverture décisive) / 5`.

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 3 | Les préparations et les contacts sont localisés ; les contrôles imprécis, la répétition et les résultats génériques restent gênants. |
| Fidélité | 2 | Les 19 extrapolations de delta dépassent le garde réel ; les résultats communs confondent encore plusieurs statuts de connaissance. |
| Enchaînement | 2 | La préparation d’obstacle est lisible, mais de nombreux retours physiques et le passage à l’exploration manquent. |
| Preuves | 3 | Les faits, le moment de capture et les observations sont conservés ; 32 certificats familiaux sont reconstruits indépendamment. La phrase n’utilise pas encore plusieurs preuves utiles. |
| Couverture décisive candidate | 5 | Les 27 moments retenus sur ce parcours ont leurs trois textes candidats et leurs faits liés. C’est une présence de contenu, distincte de l’admission. |

La note F historique **1,4/5**, provisoire sur **A1/A32/A46** et source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, reste intacte. Aucun score REGN ni aucun autre jeu n’est modifié par cette revue. L’absence de qualification de toutes les images et de toutes les variantes hors parcours reste déclarée.

## Actions à ouvrir et prochaine action exacte

Dans la vue de revue du Playground, utiliser `?game=GORI&action=N`, où **N est le numéro cumulé depuis L1** : **A1**, **A5–A6**, **A12–A15**, **A21–A23**, **A29–A32**, **A42–A46**. Ouvrir chaque champ séparément ; les preuves sont dans l’entrée de même séquence du fichier natif.

Prochaine action : **rejouer GORI depuis L1 sur le SHA gelé comprenant les corrections groupées, vérifier les 46 commandes et les six préfixes contre F, puis relire les champs modifiés sur ce nouveau reçu**. Ne pas recompiler la preuve `475de557` avec le helper modifié pour la présenter comme un nouveau résultat. Après cette revue, poursuivre CD82 sur son producteur propre, en relisant d’abord ses reçus et notes.
