# RS-10J · Retrouver la réserve et garder l’information

[Protocole avant modification](PROTOCOLE.md) · [Décisions communes](../../../../src/sic/inner-voice-conversion.ts) · [Lecteur](../../../../src/sic/observed-field-carry.ts) · [Tests](../../../../tests/sic-inner-voice-conversion.test.ts) · [Mesures](parcours.json) · [Contrôle](verify.mjs)

**Sur la vue transposée de SS05, le L1 passe de zéro crédit en 44 gestes à un crédit en 38, annulation comprise.** Sur le plateau d’origine, les 8 crédits et les 393 gestes de [10I](../rs10i/README.md) gardent la même empreinte. Le mécanisme est éprouvé sur un jeu et trois transformations. Aucun nouveau niveau du catalogue ne lui est attribué.

## Les relations qui changent le choix

Sur la vue transposée deux charges de même motif apparaissent avant la première commande. L’essai déplace l’acteur, fait disparaître une charge de son champ et fait apparaître dans la même direction un support sur un terrain différent. L’autre charge est visible au même endroit. Ce changement contredit la conservation du nombre de charges. Elle était envisagée par C04 avant le geste.

- **C08 et C26** relient par leur signe une commande libre et un passage fermé. Leur association avec l’ouverture reste une présupposition. **P15** cherche un chemin avec toutes les portes ouvertes et les réflexions possibles. Le support créé laisse la sortie inaccessible. Trois autres emplacements du même terrain permettraient une traversée dans ce modèle. Dans chacun, le passage marqué reste nécessaire.
- **P13** compare les réserves. Engager une charge au franchissement tout en en réservant une pour la commande était envisageable avant la transformation. Après, il en manque une. Si le passage devenait accessible, si un seul emplacement permettait de contourner la porte, ou si une autre charge restait disponible, cette justification disparaîtrait.
- **C17, C24 et P27** comparent le retour disponible et le maintien de la nouvelle situation. Si une réaffectation du support est plausible en un mouvement, l’annulation perd la priorité. Ici l’undo coûte un geste et rétablit la possibilité d’affecter les charges. Aucun chemin complet n’est promis par ce jugement. Le moteur n’a pas prouvé l’impossibilité d’un détour, d’un pouvoir inconnu ou d’une affectation séquentielle.
- **P07** vérifie le retour natif et les deux sources. La direction et le changement de forme restent disponibles. La position du support est retirée. Il faut encore observer un transport sans transformation. Le premier plan qui dépend de la direction conservée engage trois commandes au geste 5. Les gestes 3 et 4 auraient été les mêmes sans elle.

Le [contrôle ciblé](sans-direction.mjs) garde le même essai, l’undo, les références, le motif du support et la liste des commandes déjà essayées. Il masque uniquement la direction au retour. Le premier écart est recomposé sur chaque décision puis comparé au premier geste différent dans le jeu.

| L1 depuis le départ natif | Avec la direction | Sans la direction | Premier geste différent | Effet de la mémoire |
| --- | ---: | ---: | ---: | ---: |
| Axes transposés | 38 | 37 | 5 | +1 |
| Quart de tour | 30 | 37 | 6 | −7 |
| Motif, couleurs et commandes changés | 36 | 39 | 19 | −3 |
| Total des trois essais | 104 | 113 | | −9 |

Les six essais obtiennent le crédit. L’amélioration du coût varie avec les autres opérations disponibles. Dans la troisième variante, la connaissance des directions permet d’isoler l’entrée restante et de préparer une réflexion. Elle peut donc influencer un geste différent de l’entrée apprise.

## Conditions et limites de la preuve

Un seul travailleur, 44 gestes disponibles au L1. Le [moteur](../../../../src/sic/public-input-exploration.ts) est au SHA `dcd1c5db9`. Les ajouts suivants concernent uniquement les observations, tests et [variantes](vues.mjs). Les SHA de chaque essai sont conservés. La vue transposée est celle de 10I. Pour les variantes, les images et commandes changent à la frontière publique. Les transitions et le crédit restent ceux du jeu natif.

Exécuter `node docs/diagnostics/sic-raisonnement-symbolique/rs10j/verify.mjs`. Le contrôle relit les [témoins](temoins.json.gz), 604 tickets et 6 annulations. Il vérifie l’empreinte des images L1 avant les gestes et après les annulations. Les images du premier retour annulé sont reconstruites à partir de 10I puis comparées à leur empreinte d’exécution. Les cinq retraits individuels de C04, C08, C26, C17 et C24 empêchent chacun la sélection de cet undo. La suppression d’une des deux sources empêche de rétablir le savoir. Les images modifiées contrôlent un franchissement déjà accessible, un support manquant et une seconde transformation ambiguë. Les vérifications de 10H et 10I passent également, ainsi que le typage, 1 166 tests et les 202 niveaux du contrat de continuité.

L’essai cible la capacité de réemploi. La décision de départage des commandes encore inconnues garde son ordre antérieur. Le moteur ne prédit pas encore quelle orientation épuisera la première charge. Une direction apprise sur une transformation n’établit pas à elle seule la capacité de transport. Aucune phrase de synthèse ou couverture des 111 jeux n’est ajoutée ici.

**Priorité · RS-10K** · Reprendre PRSM et la première bibliothèque de cohérences. Faire dépendre le choix de la source à interroger et de la réponse des relations visibles, de la progression et des preuves encore valides. Éprouver C01, C10, C24 et C27, P05 et P20, isoler les cas où une autre information change l’action et rechercher un second lecteur.
