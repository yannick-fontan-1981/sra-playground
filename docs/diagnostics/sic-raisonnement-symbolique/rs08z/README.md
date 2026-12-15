# RS-08Z · Reconnaître une surface et vérifier sa mobilité

[Protocole](PROTOCOLE.md) · [Résultats](resultat.json) · [Tickets et retours](passage.json) · [Retraits](contrastes.json) · [Deux essais guidés](frontiere.json) · [Explication proposée](hypotheses.json)

## Parcours autonome depuis L1

SS15, SIC actif, une session native et un travailleur, plafond de 240 gestes par niveau. Le parcours a été lancé sur 35feeeb8964daa2a1064378ca3c57e3d8845d6d5 et comparé à [08Y](../rs08y/README.md).

- L1 à L5 conservent exactement les commandes, les événements, les empreintes physiques et les tickets.
- L6 garde le crédit en 58 gestes. Les commandes et les retours physiques sont identiques. La garde lit désormais les positions courantes des acteurs. Le geste 48 continue la série au lieu de rouvrir la décision. Le niveau passe de 25 à 24 décisions et de 33 à 34 continuations. Les six crédits demandent toujours 410 gestes.
- L7 atteint le plafond de 240 actions sans crédit. Les répétitions du même couple image et commande tombent de 225 à 73. Les continuations passent de 2 à 60. Le rejeu physique des 650 commandes retrouve toutes les empreintes, sans défaite, réinitialisation ni retour arrière. La session autonome dure 7 min 45 s.

## Ce que change la preuve du L6

Le [lecteur commun](../../../../src/sic/motion-surface.ts) conserve la signature visuelle de la surface, le milieu, la commande et les observations avant et après transformation. Il ne mémorise aucune coordonnée. Le changement est celui d’une charge transformée par projection au geste 4 du L6. Une fois les acteurs et les commandes reconnues, le lecteur recherche la même signature près du même milieu. La ressemblance propose une hypothèse de support, sa mobilité reste à tester.

| Moment | Retour autonome |
| --- | --- |
| L7, première décision | Les deux références du L6 figurent dans le ticket. Les quatre premières commandes restent identiques. |
| 5 | Première commande différente, 4 au lieu de 2. Les deux modèles envoient l’acteur de 707 à 708. Un seul prédit le déplacement de 645 à 646. Le ticket unitaire et le retour confirment cette mobilité. |
| 11 | L’autre acteur tient sur la surface, puis la quitte au 12. |
| 16 | Un appui occupé seul laisse la sortie fermée. Deux hypothèses subsistent. |
| 19 | L’échange amène la charge du côté des appuis. |
| 35 | La charge devient un second support. |
| 38 | L’autre appui essayé seul laisse aussi la sortie fermée. Dans les hypothèses énumérées, seule la conjonction reste compatible. Le lecteur de mouvement ne trouve plus de suite et rend la main. |

La [reconstruction](contrast.mjs) repart du passage de niveau et retrouve 12 décisions pour ces 38 commandes. En retirant C11 à la création, le motif n’est pas conservé. Sans C24 à l’entrée du L7, il n’est pas réutilisé. En retirant C13 au geste 5, le lecteur ne propose plus cette expérience. Sans l’effet précédent, aucune route initiale n’est proposée par ce lecteur. Ces retraits locaux mesurent des décisions et ne valent pas attribution d’un crédit.

À connaissances égales, les transitions directes du [planificateur partagé](../../../../src/sic/observed-relay-plan.ts) donnent les mêmes positions. L’expérience maintient uniquement l’instance concernée immobile dans la seconde prédiction. Les deux prédictions utilisent le même calcul de déplacement. La comparaison porte sur le geste 5. Aucun moteur de famille supprimé. La portée des 32 principes ne change pas.

## Pourquoi garder une charge disponible

[Deux essais contrôlés](boundary.mjs) partent des 16 mêmes commandes du L7 après les 410 commandes acquises. Le diagnostic impose l’affectation et une interprétation de la fermeture, puis le planificateur commun cherche les commandes. La projection atteint les deux appuis par des chemins différents. Une fermeture pousse un miroir sur un appui, pendant que la projection envoie un occupant sur l’autre.

| Affectation | Résultat sur les images publiques |
| --- | --- |
| Acteur sur l’appui isolé | Ouverture au geste 21. Un acteur reste sur l’îlot. L’essai s’arrête là, aucune impossibilité de poursuivre n’est établie. |
| Caisse sur l’appui isolé | Ouverture au geste 39. Les deux acteurs restent disponibles. Le simulateur atteint le L8 au geste 122 du L7. |

Ces 122 gestes sont un témoin de faisabilité guidé. Ils sont exclus du décompte autonome. Le [diagnostic géométrique](hypotheses.mjs), construit après les essais, retrouve les deux alignements et la direction de poussée à partir de l’image du 16 et de la preuve du L6. Il fait intervenir C24, C08, C22 et C07. Il ne fait pas partie du moteur. Ses retraits portent uniquement sur ce diagnostic.

## Contrôles et limites

[Deux scènes transformées](../../../../tests/sic-motion-surface.test.ts) changent taille des motifs, couleur, orientation, position et commandes. Deux dessins identiques sont présents. Le premier geste ne déplace qu’un candidat. Si la surface reste fixe, seule cette instance est immobilisée. Un dessin altéré rend le retour illisible. La preuve manquante ou un milieu différent empêchent la reprise. Si un motif reste immobile, cette observation seule ne permet pas de distinguer un support fixe d’un décor. La généralisation hors de cette famille reste ouverte.

231 tests ciblés réussis, typage TypeScript valide. Contrôle de continuité des archives de 182 niveaux de 28 jeux réussi. Il n’y a pas eu de nouvelle campagne du catalogue. Avec Node 24 depuis la racine, lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs08z/receipt.mjs` pour contrôler les [commandes](actions.json) et les empreintes physiques. Avec les journaux locaux de [observe.mjs](observe.mjs), lancer contrast.mjs, boundary.mjs, hypotheses.mjs et verify.mjs avec .sic-iv08 en argument. verify.mjs charge passage.mjs.

## RS-09A · Choisir l’occupant avant la projection

Viser le crédit autonome de SS15 L7 depuis L1. Après la première expérience sur les appuis, comparer les affectations possibles avant d’engager la dernière charge. Relier un miroir libre et un motif partiellement couvert à deux alignements observables. Réutiliser les preuves de projection et de fermeture du L6. Comparer le coût immédiat à la disponibilité future des acteurs. Vérifier ensemble les deux arrivées, le mouvement du miroir et les deux sorties sans déduire de cette seule intervention que chaque appui est nécessaire. Tester les cas symétriques, l’ambiguïté, la disparition d’un indice et une poussée démentie. Conserver le planificateur commun à parité.
