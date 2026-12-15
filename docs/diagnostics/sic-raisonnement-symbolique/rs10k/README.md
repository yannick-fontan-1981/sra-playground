# RS-10K · Raccorder la première bibliothèque aux questions communes

[Protocole](PROTOCOLE.md) · [Témoin historique](avant.json) · [Calcul des mesures](../../../../src/sic/inner-voice-readings.ts) · [Lecteur de l’interface](../../../../src/sic/measure-and-match.ts) · [Données](parcours.json) · [Contrôle](verify.mjs)

**PRSM depuis L1 conserve les six crédits en 28 gestes.** Les 28 commandes, les 28 images avant action et les 28 propositions sont celles du [témoin de 09G](decisions.json.gz). Les deux programmes d’observation ont leurs propres empreintes de trace. La comparaison porte sur les observations, les sources, les alternatives, les commandes et les crédits. Le gain principal est le remplacement du [classement direct](../../../../src/sic/expected-coherence.ts) par les calculs partagés, à performance égale. La lecture des cases et le transfert de la préférence entre niveaux restent spécialisés.

## Questions avant les commandes et contrôle au retour

- **C13 et P20.** Pour les 16 essais de mesure, croiser deux issues sur l’accès avec des exemples où une source apporte ou non une valeur nouvelle. À échéance d’un geste, une lecture informative peut départager des cas qu’une répétition ne sépare pas. Des partitions qui se croisent ne donnent pas de préférence. Le calcul conserve l’ordre proposé en cas d’égalité. Le choix reste distinct de la mesure du résultat.
- **C10, C27 et P16.** Sept commandes visent un manque alors qu’une mesure est déjà acquise. Il faut compléter le rôle visé sans perdre la preuve acquise. Six contrôles confirment l’ensemble. Au geste 20 la nouvelle mesure manque, la précédente demeure. Le maintien vérifié concerne la connaissance en mémoire. Lorsque les boutons de réponse s’ouvrent, l’état des anciennes connexions peut être illisible.
- **C01, C24 et P05.** Les douze réponses ont chacune une seule correspondance de signe avec la valeur de la source demandée. L’adresse interrogée et la mesure ont chacune une observation. Un retour peut également être la source du geste suivant. Les deux utilisations partagent alors une racine. C24 intervient dans 19 choix au total. Les 52 retraits unitaires de racines sur les décisions concernées suspendent chacun la proposition. Ils ne sont pas 52 parcours.
- Au geste 17, les deux sources deviennent accessibles sans qu’une valeur soit établie. Au 18, elles le restent. Au 19, une valeur est confirmée alors que les connexions se rejoignent. Au 20, les deux vérifications échouent. Au 21, la nouvelle mesure est confirmée et la demande s’ouvre. L’accès antérieur devient indéterminé.

## Effets mesurés sur le moteur natif

| Essai depuis L1 | Crédits | Gestes par niveau | Total |
| --- | ---: | --- | ---: |
| Ordinaire | 6 | 4, 4, 4, 4, 7, 5 | 28 |
| Axes transposés et palette décalée | 6 | 4, 4, 4, 4, 7, 5 | 28 |
| Miroir et palette décalée | 6 | 6, 4, 4, 4, 5, 7 | 30 |
| Information nouvelle masquée pendant le classement | 6 | 5, 4, 5, 4, 7, 5 | 30 |
| Origine de la première mesure retirée pour les réponses du L1 | 1 | 10 | 10 |

**Premier écart.** Masquer le gain d’information change le deuxième geste du L1. La première commande est répétée. Retirer la preuve pendant la réponse change le geste 3. Le lecteur n’autorise plus son choix et l’exploration publique prend le relais pendant les huit derniers gestes. La première intervention évalue le classement, la seconde l’obligation de justifier la réponse. Le fait que le crédit soit acquis dans les deux cas interdit de leur attribuer à elles seules la résolution du niveau.

La [règle directe de contrôle](parite.mjs) dispose des mêmes observations. Les 1 792 problèmes de sélection et les 1 664 demandes à deux ou trois sources donnent les mêmes choix ou abstentions. Les [tests du calcul](../../../../tests/sic-inner-voice-readings.test.ts) et les [interfaces de transfert](../../../../tests/sic-linked-displays-transfer.test.ts) incluent une forme différente, un déplacement, un changement d’orientation, des signaux confondus et un champ qui ne change pas. La première marque apprise au L1 est réutilisée dès le premier choix du L2 et change de position au L3. La préférence du geste 24 cite le geste 17 et le contraste du geste 20.

## Vérification et portée

SHA `3e56743cd`, un travailleur, plafond de 150 gestes par niveau. [Observation](observer.mjs) et [préparation des traces](archive.mjs). La commande `node docs/diagnostics/sic-raisonnement-symbolique/rs10k/verify.mjs` contrôle les [126 tickets](temoins.json.gz), les phases, les 28 recalculs, les retraits et la parité. Le typage, les 15 tests des lecteurs, les 1 171 tests de la sélection étendue et les 202 niveaux du contrat de continuité passent. Les suites sont comptées séparément.

PRSM est un complément hors des 111 jeux. Aucun parcours du catalogue 10G n’a émis de commande du lecteur de PRSM. Les [calculs P20](../rs10a/README.md) sont aussi exercés par les lecteurs d’expériences conditionnelles et de tests de groupes. La nouvelle interprétation des champs de PRSM n’a pas encore de second lecteur réel. Les textes du dialogue et du Resolution Summary ne constituent pas un résultat de cette étape.

**Priorité · RS-10L** · Réviser les effets séparément. À partir des retours 17, 18 et 20 de PRSM, tester si C11 et C24, P26 et P08 permettent de conserver une capacité d’accès tout en contestant la lecture. Arbitrer le premier clic suivant, contrôler le transfert au L6 puis sur la vue miroir et une autre représentation.
