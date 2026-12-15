# RS-10I · Quelle ouverture faut-il garder disponible ?

[Avant modification](PROTOCOLE.md) · [Mesures](parcours.json) · [Choix](../../../../src/sic/inner-voice-access-loss.ts) · [Lecteur des relations](../../../../src/sic/observed-field-carry.ts) · [Tests](../../../../tests/sic-inner-voice-access-loss.test.ts) · [Reproduction](verify.mjs)

**SS05 conserve 8 crédits en 393 gestes.** Le lecteur bloquait tout déplacement du poids dans cette recherche. Il demande désormais si sa libération peut réellement couper le passage. La signature des huit niveaux est identique à celle de [10G](../rs10g/README.md). L’intérêt mesuré est de retrouver ce résultat en remplaçant une interdiction spécialisée par une explication dont on peut retirer les prémisses.

## Ce que présuppose le moteur

Au L1, le geste 1 fournit la preuve du transport et de la direction. Le premier plan qui exploite ces deux faits commence au geste 2. La marque et le passage partagent un contour et un accent. Une autre marque a le même contour avec un autre accent. **C08** pose la question de la dépendance entre les premiers. Au geste 3, un poids arrive sur la marque et le passage change d’état. La nécessité de l’appui reste à tester.

Au geste 19, **C25** envisage deux issues d’une libération atteignable. Le passage pourrait rester ouvert ou se fermer. **C13** identifie une observation qui les départagerait. C’est le même [calcul des deux prévisions](../../../../src/sic/inner-voice-release.ts) que dans [10H](../rs10h/README.md). **P15** examine l’accès depuis la position qui résulterait de cette action, avec l’ouverture puis sans elle. La position de départ compte encore si l’on quitte l’ouverture. Ici, un seul des deux états conserve l’accès. Le plan évite le risque. Le registre distingue cinq gestes de préparation d’une véritable expérience de retrait, qui n’a pas lieu dans le trajet retenu.

Un contournement, un but déjà rejoint, un but inaccessible même avec l’ouverture ou un maintien mesuré suffisent chacun à modifier le jugement. **P29** compare les états des autres commandes dans une observation de retrait. Le même réglage confirmé peut écarter une prévision. Une contradiction rétablit l’incertitude. Les positions et les marques de cette scène ne passent pas au niveau suivant. Le transport appris et ses preuves sont conservés.

## Contrôles depuis le niveau 1

| Essai moteur | Crédits et gestes | Observation |
| --- | --- | --- |
| Version `7317a209b`, ordinaire | 8 en 393 | 36, 65, 51, 87, 31, 26, 59 et 38. Huit empreintes conservées. |
| Couleurs changées | 1 en 36 | Deux marques de même contour restent distinguées. |
| Miroir, couleurs et commandes transformées | 1 en 36 | Protection dès le geste 18. |
| Même miroir, sans le lien dans C25 | 0 sur 44 gestes | Premier écart au geste 19. Au geste 22, retrait du poids et fermeture. Les tentatives suivantes n’obtiennent aucun crédit. |
| Axes échangés, couleurs et commandes transformées | 0 sur 44 gestes | Dès le premier geste, une charge devient un support. Le lecteur ne reconnaît plus l’autre charge. La protection n’est jamais proposée. |
| Version précédente `922787988`, seule interdiction retirée | 0 sur 44 gestes | Plan plus long dès la décision 19. Premier geste différent au 23e, fermeture au 24e. |

**Portée du résultat.** Les [onze décisions originales](decisions.json.gz) se reconstruisent avec les mêmes commandes. Retirer séparément C08, C25 ou C13 de la décision 19 redonne à chaque fois les 15 commandes du [plan alternatif](avant.json) au lieu de 13. La première libération projetée partage les cinq premières commandes de ce plan. Au sixième geste, plusieurs retraits sont possibles. Le témoin conservé et l’expérience physique sans garde emploient des commandes différentes. Le résultat en miroir, où le lien de C25 seul manque, établit un effet sur le crédit dans cette variante. Il ne donne aucun crédit supplémentaire sur le jeu ordinaire.

Le graphe explore les chemins et réflexions visibles, avec les autres portes et charges libres. Une absence d’itinéraire dans cet ensemble ne tranche pas les pouvoirs encore inconnus. La comparaison à une fermeture transitive indépendante concorde sur les 4 096 graphes dirigés à quatre sommets sans boucle et à rôles fixés. Les interventions supplémentaires sur les images distinguent fermeture, maintien et observation contradictoire.

**Relève.** La [trace de contrôle existante de SS11](releve.json), au SHA de 10G, situe P14, C19 et C05 au geste 30 du L7, puis les prolongements aux gestes 33 et 37. L’[analyse des images](../rs09e/README.md) décrit le masquage d’une sortie. La confirmation des extrémités laisse cette continuité indéterminée. Cette trace est un contrôle complémentaire réutilisé.

## Reproduction

Les essais natifs utilisent le même plafond par niveau et un seul travailleur. [Observer les plans et intervenir sur le lien](observer.mjs), [vérifier les empreintes et préparer les témoins](archive.mjs), puis exécuter `node docs/diagnostics/sic-raisonnement-symbolique/rs10i/verify.mjs` sur les [597 tickets archivés](temoins.json.gz). Les images du premier niveau sont incluses. Les autres niveaux ont leurs empreintes et tickets. Le typage, les 1 090 tests ciblés et le contrat de continuité sur 202 niveaux passent. Cette étape ne réévalue ni les 111 jeux ni la verbalisation. Elle ne démontre pas encore que le choix initial résiste à toutes les orientations.

**Priorité · RS-10J** · C04, C17, P13, P27 et P07. Quand la première expérience transforme une charge en support, suivre l’autre charge, comparer son utilité aux besoins visibles et déterminer si un retour préserverait une connaissance. Vérifier la vue transposée de SS05 depuis L1, des témoins sans déficit et le premier geste après le retour.
