# Attentes des routes d’acteurs — premier lot proposé pour E

## État

Ce lot ajoute une attente composée **avant la commande** au critère `actors.follow_required_route`. Il est préparé séparément de D. Il ne modifie ni la sélection des commandes, ni les modèles, ni les gardes, ni les budgets. Il ne qualifie automatiquement aucune phrase et n’ajoute aucune entrée au registre de qualification. Les formulations héritées restent le repli orange tant que la variante du canal concerné n’a pas été admise.

Le point de départ est C, `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800`. Les 903 opérations de ce critère ont été reliées à leurs événements natifs par les offsets et les SHA-256 des reçus. La vérification locale et les empreintes du patch sont consignées dans `actor-route-expectations-local-acceptance.json`.

## Pourquoi une phrase construite à partir de `step.to` ne suffit pas

C conserve `expected_after = step.to`, mais son composeur de raisons d’acteurs ne produit aucune clause `expected`. Une simple conversion de cette position oublierait des effets qui interviennent dans le garde natif :

- SS07, action **12** : la pièce verte doit bouger et la pièce orange rester à sa position.
- SS07, action **17** : il faut vérifier le destinataire des commandes ; il n’existe pas de destination de déplacement.
- SS07, action **64** : le déplacement du réflecteur fait partie de la prédiction. Le seul déplacement du personnage ne suffit pas à confirmer le retour.
- SS06, action **87** : le modèle prévoit simultanément l’ouverture de sept passages et la fermeture de sept autres.

Le composeur Why `choice-actor-rationales.ts` conserve exactement son empreinte D. Seul le producteur `observed-actor-composition.ts` appelle le nouveau module après la composition de la raison. Le nouveau producteur retient donc les cibles du garde natif dans `choice.facts.forecast`. Les champs `after` sont ceux de la projection conservée **avant l’exécution**, jamais ceux de l’observation rendue par la commande. `choice.expected` est construit à partir de ces valeurs. Le composeur n’accepte aucun texte hérité et aucune observation postérieure.

## Inventaire de C

| Jeu | Opérations du critère |
| --- | ---: |
| SS06 | 165 |
| SS07 | 364 |
| SS08 | 189 |
| SS09 | 185 |
| Total | 903 |

| Contrat natif | Opérations | Projection disponible |
| --- | ---: | --- |
| Relais | 766 | `step.relay.before/after`, modèles de passages et de supports |
| Plateformes | 16 | `step.platform.before/after`, phases des plateformes |
| Transport sans sélection | 28 | `step.transport.state/after` |
| Sélection | 93 | `step.select`, dont quatre sélections avec un état de transport complet |

Les 810 mouvements comprennent 54 opérations avec changement de position d’un réflecteur. Une opération, **SS09 niveau 4, action 223**, est un `subjectTrial` : son retour reste indécis et clôt le préfixe. Elle ne reçoit pas la prédiction affirmative d’une route. Les 902 autres opérations constituent un potentiel de structuration, à mesurer sur une candidate E figée ; ce nombre n’est ni un résultat de campagne E, ni un nombre de phrases qualifiées.

## Lien entre les faits et les clauses

| Fait retenu avant la commande | Composition | Contrôle natif de retour |
| --- | --- | --- |
| Destinataire actuel et `step.select` | Déplacement du repère de sélection vers la pièce visée | Identité de `scene.active` ; pose complète pour le transport |
| Positions projetées de chaque acteur | Déplacement de la pièce ou maintien de sa position | `relayAgreement`, `platformAgreement` ou `poseId` |
| Anciennes et nouvelles positions des objets, réflecteurs, supports et motifs indépendants | Déplacement, apparition ou disparition des groupes qui changent | Même comparaison native de la pose |
| État prévu des passages et occupation de leur contrôle | Ouverture ou fermeture des passages concernés | Contrat de phase de `relayAgreement` |
| État prévu des plateformes | Activation ou fin de maintien de leur support | Contrat de phase du modèle de plateformes |

Les groupes de matière inchangés sont conservés dans le certificat mais ne sont pas tous répétés dans la phrase. Les positions de chaque acteur sont annoncées, y compris celles des acteurs immobiles. Les intervalles ne remplacent une liste de positions que lorsque **toutes** les positions sont contiguës sur le même axe ; le nombre de passages et les deux extrémités restent explicites.

Exemple composé de SS06 action 87 :

> Check whether the red piece stays at row 6, column 4. Check whether the orange piece moves from row 11, column 3 to row 12, column 3. Check whether 7 passages open between row 8, column 13 and row 14, column 13. Check whether 7 passages close between row 8, column 7 and row 14, column 7.

Cette attente ne prétend pas établir à elle seule pourquoi la route a été choisie. La raison, l’attente et le résultat conservent leurs revues propres.

## Vérification effectuée

Le rejeu natif a démarré au niveau 1 dans chaque jeu :

- SS07 : niveaux 1 et 2 terminés en 113 actions, arrivée au niveau 3.
- SS06 : niveaux 1 à 3 terminés en 166 actions, arrivée au niveau 4.

Les **154** opérations `actors.follow_required_route` de ces parcours ont les mêmes commandes, les mêmes images avant et les mêmes images après que C. Les 125 autres actions permettent la reconstruction de l’apprentissage depuis le niveau 1 ; elles ne sont pas comptées dans ce dénominateur de comparaison spécifique au critère.

Ce diagnostic de famille utilise `500 - index_global` comme nombre de commandes restantes. Il vérifie la production et la causalité des attentes ; il ne remplace pas la campagne SIC complète avec ses budgets figés.

Les cinq préfixes natifs conservés dans `tests/fixtures/sic-actor-route-prefix-public.json.gz` suffisent à reproduire les cas 12, 17, 44 et 64 de SS07 ainsi que 87 de SS06. Chaque cas conserve les liens vers l’événement C et son reçu. Les dix nouveaux tests vérifient :

- la reconstruction du même préfixe et sa sérialisation native ;
- la présence du certificat et de l’attente avant la commande ;
- le changement de l’anglais quand la destination, le destinataire, la polarité d’un passage ou sa position change ;
- le refus d’un retour dont la position, la sélection, le réflecteur ou un passage contredit la projection ;
- l’immuabilité de l’attente après un retour conforme ou contradictoire ;
- le maintien d’une lacune explicite si le forecast natif manque ou contient une position invalide.

Les 24 tests existants des raisons d’acteurs restent verts : **34 tests réussis au total**, zéro échec. Le typecheck TypeScript se termine sans erreur dans la copie isolée.

## Qualification encore nécessaire

Les variantes sélection, relais, réflecteur et passages ont des préfixes réels et des contre-exemples de retour. Les adaptateurs de plateforme et de transport sont présents, mais leurs variantes doivent encore recevoir leur propre revue source/retour avant admission. Une frontière officielle de niveau reste un contrat distinct : le garde peut admettre la progression officielle sans que l’image du niveau suivant confirme chaque position prévue du niveau précédent.

La revue des raisons de `actors.follow_required_route`, des résultats et des preuves navigables reste séparée. Aucune amélioration du score d’explicabilité et aucun changement du statut orange ne doit être déduit du seul ajout de `choice.expected`.

Avant intégration dans une candidate, appliquer le patch après D, exécuter les gardes du dépôt, figer le SHA puis lancer la campagne suivant le protocole des 109 jeux. La comparaison avec C doit aussi contrôler les préfixes, les budgets et les récupérations.
