# Trois passages consécutifs

Ce banc ajoute une troisième barrière aux traversées sous charge. Il croise trois successions de mécanismes et trois affectations de la charge. Les départs et la continuité des appuis sont consignés dans le [scellement](cycle-46-scellement-trois-passages.json). L'[inventaire général](inventaire-arenes-synthetiques.md) relie également ce lot aux bancs antérieurs.

Le graphe physique a révélé une solution de contournement dans la première version à caisse unique. Le contrôleur pouvait tenir la deuxième plaque après avoir déplacé la caisse trop tôt. Le deuxième passage du cas à caisse unique exige désormais deux entrées simultanées. Dans l’arène scellée, activer la troisième commande avant la sortie du deuxième passage rend la victoire impossible. Avec trois caisses, les deux commandes suivantes peuvent être préparées avant cette sortie. Quand la première caisse est réutilisée au troisième passage, elle doit tenir le premier jusqu’à la sortie du partenaire et peut ensuite être réutilisée avant le franchissement du deuxième. Les minima physiques vont de 32 à 45 gestes.

Le candidat traite une plateforme inactive attestée comme une condition de l’itinéraire à construire. Les trajets effectivement autorisés utilisent le terrain présent. Lorsqu’un déplacement a déjà identifié un transporteur, il peut tester deux entrées conjointes en déplaçant une charge en avant et en occupant sa case précédente. L’ouverture reste une question jusqu’au retour public. Une charge masquée peut être acquise lorsqu’un même motif passe d’une plaque à l’autre, que le contrôleur entre dans la case libérée et qu’un effet du circuit est réellement observé.

## Rejeux appariés

Référence `720cd5e1`, candidat `464810d5`, **108 gestes et 100 secondes actives** par arène. Undo et reset sont disponibles. Le [reçu](cycle-46-recu-trois-passages.json) contient tous les départs et leurs jalons.

| Ordre | Même caisse trois fois | Trois caisses indépendantes | Caisse du premier passage réutilisée au troisième |
| --- | --- | --- | --- |
| Porte, porte, plateforme | Échec à 108 → échec à 108 | Victoire en 81 → 65 | Victoire en 93 → 69 |
| Piston, plateforme, porte | Échec à 108 → victoire en 76 | Échec à 108 → victoire en 64 | Victoire en 73 → 68 |
| Plateforme, porte, porte | Échec à 108 → échec à 108 | Échec à 108 → victoire en 55 | Victoire en 72 → 65 |

Le score passe de **4/9 à 7/9**. Sur le piston à caisse unique, le partenaire atteint le premier appui sûr au geste 10, puis les deux passages suivants et la chambre commune. L’enchaînement porte, porte, plateforme à caisse unique échoue encore avant le premier passage. L’enchaînement plateforme, porte, porte à caisse unique atteint le premier appui sûr au geste 76.

Les trois contrôles de continuité joués dans le banc précédent restent gagnants. La plateforme combinée à deux caisses passe de 66 à 55 gestes, la porte à caisse unique de 68 à 61 et le piston à caisse unique de 67 à 60. TypeScript et sept tests ciblés passent. Cette vérification porte sur les contrôles rejoués.

Le [rapprochement local](cycle-46-rapprochement-archives.json) des sept victoires retrouve 13 paires de jalons. Le cumul historique avec les deux registres précédents ajoute cinq paires et atteint **30/831** sur l’ensemble des traces synthétiques. Il reste à **0/128** séquence complète. Aucun niveau officiel SS10–SS25 n’a été instancié.

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs seal-three-passages trois-passages.json
node scripts/measure-sic-staged-loads.mjs native cas.json trois-passages.json piston-platform-gate-reuse 464810d5b4776e3eb655b9665c99366a101b2d87
```
