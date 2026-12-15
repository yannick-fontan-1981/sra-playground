# RS-08U · Un contact distant ouvre la porte

**SS15 L4 reste au plafond de 240 gestes.** La porte étudiée s’ouvre pour la première fois dans la comparaison S, T et U. Le moteur la perd au changement de lecteur. [Protocole préalable](PROTOCOLE.md) · [Mesure native](resultat.json) · [Décisions et retraits](contrastes.json) · [Images et effets](effets.json)

| Depuis L1 | RS-08T | RS-08U |
| --- | ---: | ---: |
| L1, L2, L3 crédités | 45, 31, 68 | 45, 31, 68 |
| Arrivée du dessin sur l’appui du L4 | 158 | 56 |
| Ouvertures de la porte associée | 0 | 2 |
| Répétitions du couple image et commande au L4 | 88 | 18 |
| Gestes en continuation au L4 | 41 | 111 |
| L4, plafond sans crédit | 240 | 240 |

Partie autonome, SIC actif 9b7720ef, un travailleur, 384 commandes sans annulation ni réinitialisation. Les commandes, tickets et retours du L1 au L3 sont identiques. La cible native est le jeu complet de huit niveaux, seuls quatre sont atteints. Le comptage des continuations utilise l’indice de chaque ticket dans son plan. Le coût total est inchangé.

## Pourquoi la première décision change au geste 47

Le [calcul commun](../../../../src/sic/inner-voice-remote-contact.ts) reçoit un ensemble de contacts, un corps voisin du site manquant et des commandes possibles. Il cherche une correspondance entre deux interfaces qui ne diffèrent que par un signe. Ce signe apparaît aussi sur le corps. Il isole une partie mesurable du dessin indépendante des surfaces. Le [lecteur de mouvement](../../../../src/sic/motion-contact.ts) fournit ces observations, identifie le pivot déjà éprouvé et cherche un trajet avec les transitions ordinaires en préservant les appuis acquis.

1. Au L1, la commande d’échange et les directions ont été mesurées. Au L4, les gestes 44 à 46 ont lié une projection, un échange et la nouvelle occupation d’un appui. La porte est encore fermée.
2. Au 47, le moteur avance au lieu de changer d’acteur. C27 demande de préserver deux occupations, C01 suggère le lien, C04 demande quel dessin devrait se conserver, C13 distingue les effets possibles et C24 réclame les sources. Les neuf premiers gestes du trajet sont exécutés ensemble. La scène est relue avant l’expérience.
3. Au 56, l’acteur atteint la commande. Pendant qu’il y reste, six pixels du motif parcourent les trois décalages successifs jusqu’à l’appui. La porte s’ouvre sur l’image suivante. La correspondance des images favorise une translation plutôt qu’un échange avec l’acteur. C11 rattache la succession à l’intervalle de la commande. Une intervention indépendante serait nécessaire pour isoler toute autre cause.
4. Le ticket du 57 cite les observations encadrant le 56. Le moteur utilise la nouvelle position et la pression observée. Le 62 libère un autre appui et referme la porte. Le 65 réoccupe cet appui et la rouvre. Deux hypothèses subsistent quant à la nécessité du dernier appui maintenu. Les parties antérieures S et T suggèrent son importance, sans constituer une observation du moteur dans cette partie.

Les retraits séparés des cinq questions avant action, de quatre conditions de provenance et du dernier geste du budget suspendent la proposition locale aux deux décisions. Retirer C11 suspend le constat de succession. La comparaison native établit le changement de commande au 47. Les retraits locaux ne mesurent pas le parcours intégral de chaque variante. Une règle directe informée du même contact et des déplacements disponibles retrouve le trajet. La reconnaissance de ce contact reste à comparer à part.

## Limite et suite

Au 66, aucun trajet n’est proposé par le lecteur de mouvement. Le lecteur suivant essaie ACTION1 pour calibrer une direction déjà vérifiée par le premier. L’acteur quitte l’appui, la porte se referme et ne s’ouvre plus. Sur le terrain reconnu au 66, même en supposant les portes ouvertes et en ignorant les corps, chaque chemin ordinaire vers les buts traverse au moins trois cases d’eau. Ce nombre dépend du terrain reconnu. Il ne donne ni un nombre minimal de charges ni une impossibilité de passage.

Le calcul d’occupation du lecteur de mouvement est désormais partagé avec celui des hypothèses de pression. Un pivot déplacé n’y compte comme appui que si sa position et le retour de la porte l’autorisent. Les adaptateurs de perception restent spécifiques. Le dossier ne démontre ni un neuvième principe partagé ni un transfert de l’effet appris à un autre jeu.

## Contrôles

- Deux scènes de test à pas de 3 et 5, orientations, palettes, positions et commandes différentes. Le lecteur décide et contrôle les retours sur ces scènes construites. Cas ambigus, copie persistante, absence d’effet et déplacement sans ouverture. Les tickets natifs sont ceux de SS15.
- 205 tests ciblés réussis et typage TypeScript validé. Contrôle de continuité sur les reçus archivés de 182 niveaux de 28 jeux. Un lancement sans la liste des reçus a été interrompu sur WA30 avant ce contrôle. Aucun nouveau verdict du catalogue.
- Reproduction des contrôles depuis la racine avec Node 24 et les journaux locaux sous .sic-iv08. [observe.mjs](observe.mjs) enregistre le banc natif rs05k3/levels.mjs avec RS_PROGRESS égal au chemin du journal SS15.actions. [contrast.mjs](contrast.mjs) puis [verify.mjs](verify.mjs) prennent .sic-iv08 en argument. La reconstitution des images à commandes fixées contrôle les empreintes S, T et U sans relancer le solveur.
