# RS-08W · Tester les effets avant de réutiliser une explication

[Protocole préalable](PROTOCOLE.md) · [Résultats](resultat.json) · [Contrastes](contrastes.json) · [Tickets et retours](passage.json) · [Première image du L5](frontiere.json)

## Résultat sur le banc natif

Une partie SIC active de SS15 depuis L1, un travailleur, plafond de 240 actions par niveau. Les 45, 31 et 68 commandes de L1 à L3 conservent les empreintes des tickets et des retours de [08V](../rs08v/README.md). L4 obtient son premier crédit de cette série en **155 gestes**, soit 299 depuis L1. Aucun retour arrière, aucune réinitialisation, aucune paire image et commande répétée sur les quatre niveaux. En 08V, L4 s’arrêtait à 240 actions et une réinitialisation avec 128 répétitions.

L5 atteint le plafond avec 12 défaites suivies de 12 réinitialisations. Sur 155 répétitions, 42 ont lieu dans une même tentative. Temps cumulé du parcours natif jusqu’au crédit L4 de 195 secondes, jusqu’à l’arrêt de 346 secondes. Version mesurée 5fe1c616bdeee0bfe370323470fb6c29a679eb23. Cette expérience ne mesure ni le site publié ni le catalogue entier.

## Que décide le moteur ?

Les 91 premiers gestes de L4 restent identiques. Au 92, la commande 2 remplace la commande 1. Deux motifs répétés occupent des lacunes du sol. C20 suggère d’essayer le rôle d’une charge de même encombrement sur ces formes différentes. C28 cherche ce qui manque au passage. Si ces objets sont mobiles, un seul emplacement du support relie les régions. Cette hypothèse donne une recherche dans le planificateur de relais existant.

Inner Voice coupe la suite avant chaque effet inconnu. C13 compare le résultat prévu à celui obtenu en désactivant une seule propriété. C11 rattache ensuite chaque effet au geste et à deux observations. Les numéros ci-dessous sont des positions mesurées dans la grille du témoin.

| Geste | Hypothèse soumise au jeu | Positions observées après le geste | Autre prévision |
| --- | --- | --- | --- |
| 96 | Échange des places | 845, 1034 | 1034, 1037 |
| 99 | Déplacement conjoint | 909, 1034 | 845, 1034 |
| 134 | Disparition au rapprochement | Aucune | 1162, 1163 |

Dès le geste 100 le déplacement conjoint est réutilisé avec ses références. Les trois preuves restent distinctes. Sur un retour construit où les motifs restent immobiles au 100, la preuve du mouvement conjoint est retirée, celle de l’échange et les commandes restent disponibles. Le plan est suspendu. Aucun déplacement d’un motif dans l’eau n’est établi par ce parcours.

Le support atteint la case calculée au 135. Un acteur y arrive au 143. La porte est occupée au 148 et au 149, donc son indicateur est masqué. Ailleurs les ouvertures sont contrôlées sur les images précédant le changement de niveau. Le 155 produit le quatrième crédit. Les 64 dernières commandes comprennent 51 déplacements et 13 sélections.

## Attribution et portée

- Retirer séparément C10, C20, C24 ou C28 au 92 suspend la proposition. Il en va de même pour chacune des quatre preuves de direction, les derniers constats d’ouverture ou un budget de 63 gestes. Retirer C13 bloque chaque premier essai. Sans C11 le nouveau fait ne se conserve pas. Sans C24 la réutilisation au 100 échoue. Ces retraits sont locaux.
- Le calcul direct doté des mêmes hypothèses et du même budget retrouve le même trajet. Les variantes sans échange, sans mouvement conjoint et sans disparition proposent respectivement 54, 51 et 69 gestes dans leur modèle. Ces coûts ne sont pas des crédits. Les retours physiques départagent les prédictions sur les gestes communs examinés. La contribution établie porte sur la construction et le contrôle des hypothèses. Cette équivalence satisfait le critère de performance. Le témoin sert à la vérification hors production.
- Au geste 108 de l’ancien parcours, le contrôle à état fixé ne trouve qu’une défaite immédiate sur cinq commandes testées. La prudence existante évite le risque pendant le nouveau trajet. La cause exclusive du danger reste ouverte.
- [Deux dispositions contrôlées](../../../../tests/sic-motion-subjects.test.ts) varient forme, taille, orientation, palette, position et commande. Elles vérifient la proposition, le réemploi compatible, les ambiguïtés et l’absence de données. La généralisation à une autre famille et le réemploi autonome en L5 restent à prouver. Huit calculs partagés sur 32. Aucune famille supprimée.

## RS-08X · Quand une cause peut avoir plusieurs effets

La reconstitution isolée du changement de niveau conserve les trois effets appris. Avec la géométrie héritée, le lecteur trouve trois portes et trois commandes. Deux portes et deux appuis ont la même signature. Une réservation exclusive rejette le second usage possible du même appui. Sur les 240 commandes réellement envoyées en L5, seules C01, C02 et C08 sont relevées. Le premier geste sélectionne un acteur pour un essai de contact. Le diagnostic local ne suffit pas à expliquer les douze défaites.

Opposer commande commune et liaisons distinctes. Réutiliser les rôles indépendants dès le premier geste utile, observer simultanément les effets sur les deux portes et conserver les hypothèses encore compatibles. Mesurer les défaites, les répétitions et le crédit depuis L1. Faire un essai contradictoire et un transfert hors de cette disposition avant de conclure.

## Reproduction

À la racine sous Node 24, lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs08w/receipt.mjs`. Ce contrôle autonome restitue les [commandes enregistrées](actions.json), les douze réinitialisations et les empreintes cumulées de toutes les images et animations. Il ne sollicite pas le solveur.

Avec les journaux locaux de 08V et 08W sous .sic-iv08, [observe.mjs](observe.mjs) instrumente rs05k3/levels.mjs. Les scripts [contrast.mjs](contrast.mjs), [boundary.mjs](boundary.mjs) et [verify.mjs](verify.mjs) prennent .sic-iv08 en argument. Le dernier exécute [passage.mjs](passage.mjs) et vérifie les tickets, les séries de seize commandes au maximum et les retours officiels.

211 tests ciblés réussis, typage TypeScript validé, contrôle de continuité sur les 182 niveaux archivés de 28 jeux. Le nouveau reçu SS15 est séparé de cette archive.
