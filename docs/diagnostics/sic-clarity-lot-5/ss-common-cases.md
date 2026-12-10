# SS06 / SS08 / SS09 — dossier pour l’intégration commune

**Aucun producteur actif modifié.** `sic_observed_actor_composition` est observé sur SS06, SS07, SS08 et SS09 dans F ; SS07 est hors lot5. Le dossier contient les cas, faits et tests proposés demandés pour le rapprochement commun. Source des exemples F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Source relue statiquement : `b458cf9af5346b6952867536f338bfaabe653128`.

Les reçus natifs et les notes préexistants ont été lus avant tout rejeu : SS06=405 actions/8 niveaux ; SS08=463 actions+1reset/8 niveaux ; SS09=739 actions+2resets/8 niveaux. Aucun jeu n’a été relancé pour ce dossier. Les scores historiques2.2,2.7,2.4 sont conservés sur leurs périmètres respectifs de3/4/5 exemples : nous ne prétendons pas avoir relu toutes leurs actions.

## Première rupture : la sélection est racontée comme l’effet suivant

| Cas | Texte F insuffisant | Fait décisif présent avant le geste | Forme proposée, à mesurer avant admission |
|---|---|---|---|
| SS06 L3 A104 | «Space produced the transfer» dans une action Click ; deux destinations de transfert se mélangent. Observed :2pixels changés. | `kind=select_actor_for_relay_plan`, `actor=12`, `select=8`, liste des acteurs et `next.command=ACTION5`. | Pourquoi sélectionner maintenant : le prochain transfert exige de contrôler l’acteur cible. Check : marque de sélection sur lui et positions fixes. Observed : changement du destinataire seulement, si le retour le vérifie. Le Space suivant possède son propre Check. |
| SS08 L6 A335 | La libération du contrôle(14,14) et le futur contact de violet occupent tout Why alors que le geste est Click. Observed :2pixels changés. | Sélection de15 depuis12 ; prochain mouvement et contrôle futur sont séparés dans les faits. | Le clic rend le prochain test possible. Il ne constitue pas déjà une libération d’appui. Vérifier la sélection d’abord, les appuis chargés au mouvement suivant. |
| SS09 L6 A449 | Sélection d’orange, départ du contrôle(12,7) et poussée sont confondus. Observed :30pixels changés. | Sélection de12 depuis6, acteurs avant, prochain contact et état d’appui retenus. | Identifier le destinataire actuel et celui demandé. Un retour de sélection qui change aussi un autre objet doit le signaler ; le nombre30 seul ne prouve pas une sélection pure. |

Ces formes ne sont pas de nouveaux résultats natifs : la comparaison des positions et marques doit être lue dans les retours exacts avant toute admission. Les ancrages complets, artefacts, offsets, tailles et SHA256 sont conservés dans `ss-common-cases.json`.

## Cause source et patch commun proposé

Dans `observed-actor-composition.ts`, `actorChoiceFacts` sépare déjà `actor`, `select`, `actors`, `knownSelection` et le geste `next`. Le plan sélectionné par `select_actor_for_relay_plan` ne contient qu’un `actorSwitch` quand l’acteur voulu n’est pas actif. `actorRouteForecast` renvoie alors un contrat `kind=selection`, `guard=selected_actor`.

En revanche, `choice-actor-rationales.ts` examine les données hydrauliques, de pression, de réflexion ou de relais avant son cas `facts.select !== undefined`. Leur présence conduit à raconter les conséquences futures ; la simple phrase ajoutée à la fin («next effect requires control») ne rétablit pas l’ordre causal. La fonction `piece(facts)` nomme aussi la couleur `select` comme déjà selected, alors que la sélection n’a pas encore été observée.

Patch à intégrer ensemble : une branche de certificat pour la sélection avant les conséquences du relais, avec destinataire actuel/cible et prochain geste conditionnel. Elle conserve le plan comme raison de sélectionner, mais son attente ne porte que sur le retour immédiat. Le résultat doit lire une preuve typée sélection/positions ; les compteurs de pixels ou la présence d’un score ne doivent pas synthétiser un transfert de contrôle. Si la sélection n’est pas connue, garder l’hypothèse et ses retours contraires visibles. Ne pas étendre cette branche à une commande qui déplacerait et sélectionnerait réellement les acteurs sans vérifier son contrat natif.

## Reprises et fins à préserver séparément

- SS08 reset L7 A379 conserve deux lois conditionnelles de passage et une recherche arrivée à sa limite. Vérifier le retour à l’arrangement initial puis la première décision : les règles acquises doivent garder leur preuve d’origine, leur domaine et leur rôle dans la nouvelle recherche.
- SS09 reset L6 A398 possède un plan initial de70mouvements+8sélections, soit78commandes dans un budget102. Les trois quantités sont utiles ; une phrase «reset pour réessayer» les perdrait.
- SS09 reset L8 A648 distingue les positions des deux réflecteurs, l’absence de plan et la loi de passage préservée. La première action après reset doit montrer ce qui est réutilisé, sans inventer la découverte d’une route.
- SS06 A405, SS08 A463 et SS09 A739 : la victoire officielle ne répond pas seule à l’occupation simultanée. Nommer le ou les acteurs, les destinations et une seule image avant transition où l’ensemble requis est vérifié. SS08 doit conserver le contrôle de l’acteur orange qui reste sur sa destination pendant le mouvement de violet. SS09 doit vérifier l’alignement du transfert et la destination d’orange.

## Tests proposés à l’équipe commune

Le JSON donne quatre contrats détaillés : sélection avant Space ; sélection avant libération d’appui ; reset avec règles préservées ; occupation finale simultanée. Pour chacun, varier les couleurs, positions et commandes. Les cas négatifs incluent mauvais destinataire, marque inchangée, mouvement réel pendant un clic, appui qui change à l’étape de sélection, référence étrangère et destinations atteintes dans des frames distinctes. La même action doit conserver son Why/Check si seuls les pixels du retour sont modifiés.

Exécuter les futurs tests puis les quatre consommateurs observés, **y compris SS07**, depuis L1 sur un SHA commun, avec un worker par jeu et jeux en série au sein du lot. Comparer les parcours et conserver les journaux en artefacts. Aucun score ni blanc supplémentaire n’est justifié par le dossier seul.

## Reprise exacte

1. SS06 L3 A103→A104→A105 : lire intention, sélection, puis Space dans l’ordre ; établir la marque et les positions sur A104.
2. SS08 L6 A334→A335→A336 : lire séparément sélection et premier départ de l’appui ; reset379 et première décision reprise ; fin L8 A462→A463.
3. SS09 L6 A448→A449→A450 ; reset398+première décision ; reset648+première décision ; fin L8 A738→A739.
4. Appliquer le certificat commun seulement après ces comparaisons ; conserver hérités orange pour les retours qui ne distinguent pas l’effet de sélection du mouvement suivant.
