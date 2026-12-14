# RS-08X · Une commande, plusieurs effets

[Protocole](PROTOCOLE.md) · [Résultats par niveau](resultat.json) · [Tickets et retours](passage.json) · [Comparatif direct](contrastes.json) · [Diagnostic L6](frontiere.json)

## Crédit et coût sur SS15

Une partie SIC active depuis L1, un travailleur et un plafond de 240 actions par niveau. Version du moteur 95c474140961bf6a276650635cbe66c2ff87cb2e. Les quatre premiers niveaux conservent les tickets, les empreintes physiques et les coûts de [08W](../rs08w/README.md). **L5 obtient son premier crédit de la série en 53 gestes** dont huit sélections. Le parcours cumule 45 + 31 + 68 + 155 + 53 = 352 gestes, aucune défaite, aucun retour arrière, aucune répétition de la même commande sur la même image. En 08W, L5 épuisait les 240 actions avec douze réinitialisations et 155 répétitions.

## Comment le moteur utilise une explication

La présence d’une deuxième porte portant la même marque bloquait le transfert. Le lecteur réservait les deux appuis à la première porte. Cette exclusion a été retirée pour les groupes de plusieurs commandes identiques. C08 propose les dépendances et C23 permet d’envisager que les appuis agissent ensemble. Chaque porte conserve ses propres hypothèses. C24 rattache les effets de déplacement des motifs aux six observations de L4. Le premier ticket cite ces preuves, sélectionne le même acteur qu’en 08W et prépare une comparaison. Au geste 2, la direction 3 remplace la direction 4.

| Après le geste | Appuis occupés | Porte A | Porte B | Règles encore possibles par porte |
| --- | --- | --- | --- | --- |
| Départ | Aucun | Fermée | Fermée | 4 |
| 2 | Premier | Fermée | Fermée | 2 |
| 3 | Aucun | Fermée | Fermée | 2 |
| 4 | Second | Fermée | Fermée | 1 |
| 6 | Les deux | Ouverte | Ouverte | 1 |

Pour chaque porte, les règles de départ sont le premier seul, le second seul, l’un au moins ou les deux obligatoires. C13 distingue les alternatives aux gestes 2 et 4. **Avant le geste 6**, le ticket prévoit les deux ouvertures. La combinaison des deux appuis manque encore dans les observations. Elle confirme la seule hypothèse restante dans ce modèle de dépendances positives. Cette inférence ne couvre pas toutes les lois possibles.

Le moteur cesse de rechercher une relève quand des objets maintiennent déjà l’ouverture partagée. La troisième porte s’ouvre au 22. Les deux autres restent ouvertes quand elles sont lisibles. Leur indicateur masqué par un acteur est identifié séparément. Le retour officiel du 53 passe au L6.

## Critère de parité

À partir de la première ouverture, le témoin remplace les deux prédicats appris par une table directe des quatre configurations observées pour chacune des deux portes. Les deux calculs reçoivent les mêmes états, transitions, commandes et budget de recherche de 48 000 nœuds. Sur **15 décisions couvrant les 47 gestes suivants**, mêmes acteurs, commandes et cibles. Les six premiers gestes d’acquisition sont comptés dans le coût de L5. Le témoin est une comparaison locale à chaque décision. Il ne constitue pas une deuxième partie autonome.

La parité suffit pour retenir le calcul général. Le témoin direct reste dans le diagnostic. Le planificateur et la révision des dépendances sont communs. Aucune famille de production entière n’a été supprimée. Le gain sur 08W associe le réemploi des motifs, la suppression de l’exclusivité, les prévisions séparées et la fin de la relève inutile. Aucun de ces éléments ne reçoit seul le mérite du crédit.

## Contrôles et limites

Les retraits séparés de C08, C23, C24 ou de chacune des trois preuves d’effet bloquent la reconstruction locale. Sans C13, les gestes discriminants ne sont plus proposés à ces deux instants. Un retour stationnaire construit retire la preuve de déplacement conjoint et préserve les deux autres ainsi que les directions. Le réemploi actuel demande un terrain sec, un dessin identique une fois la palette rétablie, des rôles et des commandes compatibles. La présence sur un appui est relue sous les marques de ses coins.

[Deux dispositions de test](../../../../tests/sic-motion-shared-pressure.test.ts) changent orientation, taille, position, commandes et palette. Elles vérifient deux résultats concordants ou divergents après une même intervention. Un indicateur masqué ou une prévision manquante empêche la validation partielle. Le transfert à une autre famille reste ouvert. P08 et P18 sont documentés, huit calculs partagés sur 32.

Le premier essai s’est arrêté après le geste 14 de L5 sur un champ facultatif non sérialisable dans la mémoire native. Le correctif omet le champ lorsque le motif ne change pas de position. Le parcours retenu repart de L1 sur la version corrigée. 213 tests ciblés avant ce correctif, 27 tests ciblés après, dont les deux contrôles de persistance. Typage TypeScript validé. Contrôle de continuité sur les 182 niveaux archivés de 28 jeux et reçu SS15 distinct. Aucun nouveau relevé sur les 111 jeux.

## L6 et prochaine étape

Le L6 atteint le plafond de 240 actions sans défaite avec 192 répétitions du même couple image et commande. Le cinquième crédit est enregistré à 216 secondes et la partie s’arrête à 359 secondes.

La reconstitution sur la première image retrouve deux portes ouvertes et leurs appuis libres. Le lecteur suppose qu’une porte associée à un seul appui doit être fermée lorsque cet appui est libre. Il abandonne la reconstruction. Les premières commandes effectives déplacent un acteur vers une case d’eau. Le geste 6 change son orientation, puis les gestes 7 à 9 répètent la commande sans déplacement.

Un essai distinct à commandes fixes, hors du décompte des crédits, teste chaque appui puis le libère. Chacun ferme une porte différente et le relâchement la rouvre. Au premier appui, trois autres dessins changent aussi. L’un révèle une porte après relâchement. Le calcul existant [confirmRemoteBarrier](../../../../src/sic/remote-phase-barrier.ts) et la comparaison directe entre occupation et fermeture s’accordent pour les deux portes visibles dès le départ. Le calcul commun exige le changement en sens inverse avant de conclure.

**RS-08Y** doit faire partager le calcul du sens de l’effet entre les lecteurs de mouvement et de relais, distinguer une dépendance provisoire d’une confirmation, et conserver les autres faits quand une commande dévoile un effet supplémentaire. Vérifier la parité des prédictions positives et inverses avant de retirer le calcul redondant. Mesurer le premier geste modifié, les répétitions et le crédit de SS15 L6 en continu. Le sens des portes ne suffit pas encore à expliquer comment franchir le terrain.

## Reproduction

Avec Node 24 depuis la racine, `node docs/diagnostics/sic-raisonnement-symbolique/rs08x/receipt.mjs` contrôle toutes les empreintes physiques cumulées à partir des [commandes enregistrées](actions.json). Aucun appel au solveur.

Avec les journaux locaux, lancer [contrast.mjs](contrast.mjs), [boundary.mjs](boundary.mjs) puis [verify.mjs](verify.mjs) avec .sic-iv08 en argument. Le dernier exécute aussi [passage.mjs](passage.mjs). Les journaux originaux sont issus de [observe.mjs](observe.mjs) chargé avant le banc rs05k3/levels.mjs, dans 08X/final. L’essai interrompu dans 08X/start n’entre pas dans le résultat.
