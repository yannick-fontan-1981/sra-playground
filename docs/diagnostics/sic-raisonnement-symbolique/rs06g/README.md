# RS-06G · Donner la priorité à un rôle déjà éprouvé

[Protocole](PROTOCOLE.md) · [Contrôle physique](shortened.json) · [Décisions et empreintes](results.json) · [Transferts](transfer.json) · [Contrôle GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49326412180)

## Ce qui justifie le premier essai

Le noyau rattache le crédit précédent à une exécution de la stratégie. Son modèle mesuré prédisait alors que les cibles seraient satisfaites. Cette coïncidence autorise à réessayer le même rôle sur un nouveau champ de positions à cibles ouvertes. Elle ne démontre pas la cause du crédit. La nouvelle scène doit être mesurée. Aucune commande ni permutation de la scène précédente n’est recopiée.

Le [choix natif](../../../../src/logos-engine/v6-native-caller.ts) peut alors différer une exploration sans appui. La [lecture des positions](../../../../src/sic/slot-permutation.ts) perd cette priorité si une prédiction est démentie ou si une commande reste inexpliquée. Le contrôle couvre aussi la source étrangère, la proposition absente et la concurrence déjà étayée dans les [tests du contrat](../../../../tests/v6-acquired-continuation-priority.test.ts).

## Deux parcours libres depuis L1

| Jeu | F | G sans attestation du noyau | G complet | Crédits |
|---|---:|---:|---:|---:|
| LP85 | 154 | 154 | 119 | 8 |
| DICO | 52 | 52 | 52 | 6 |

Sur LP85 les sept premières empreintes restent identiques en 107 gestes. Au geste 108, la commande (31, 57) est essayée sur un champ de 69 places et trois cibles. Aucun contrôle n’est encore mesuré sur ce champ. Le témoin est rattaché au crédit du geste 107. Trois arbitrages couvrent quatre commandes. L8 passe de 47 à 12 gestes. En retirant les 35 essais sans effet visible de l’[ancien parcours](input.json), on retrouve exactement les commandes et les images du nouveau, animations comprises. Le moteur libre n’accède pas à cette liste. DICO conserve son empreinte de bout en bout.

Pour vérifier avec Node 24, exécuter [prefix.mjs](prefix.mjs) à la racine. [verify.mjs](verify.mjs) reçoit les journaux natifs F, G sans attestation et G complet, dans cet ordre. [native.mjs](native.mjs) observe les arbitrages. Les 333 tests ciblés et le typage passent sur `cb756d3fc`.

## Limites

[transfer.mjs](transfer.mjs) isole les deux stratégies sur les niveaux 7 et 8, présentés comme un nouveau parcours de deux niveaux. La vue décalée et recolorée garde les deux crédits en 13 puis 12 gestes. La vue miroir recolorée gagne le premier en neuf gestes puis s’arrête après 54 gestes supplémentaires. Les deux vues donnent la priorité au rôle attendu dès le premier essai après le crédit. L’ordre des commandes et la gestion d’une réfutation locale restent à étudier.

Ce gain concerne un jeu. DICO sert de contrôle. Les vues transformées ne constituent pas une seconde famille. Le dernier tableau global des 111 jeux reste celui de RS-05P. Ce travail ne démontre aucune activation autonome supplémentaire des 28 cohérences.
