# AMZE · Laisser tomber une hypothèse de couverture

[Bilan U768](../U768-distillation.md) · [Gestes et retours](gestes.md#amze) · [Résultats](../evidence/U768b-native.json.gz) · [Registre](registre.md)

**Résolution.** Six niveaux en 34 gestes. Le premier calcul reçoit les positions, les liaisons et une arrivée possible. La condition d'arrivée et l'hypothèse concurrente de marquage sont construites à partir de ces faits. À chaque ouverture, le retour du premier geste montre le sol rétabli. La première commande est (19, 31). Le projet dure trois gestes.

**Vers le parent.** La fonction utile est de rejoindre une position distinguée par une suite réalisable. Le fait de partir d'un lieu ne suffit pas à l'inscrire durablement dans un chemin. Le [modèle d'intention](../../../src/gsa/knowledge/common/agenda.mjs) peut supposer que chaque lieu compte tant que le sol n'a pas été relu. Ici le retrait de l'arrivée empêche de partir. Le retrait du marquage ne change aucun geste. La structure du graphe écarte déjà les suites exhaustives au premier choix. La non-persistance est observée mais sa nécessité pour gagner n'est pas établie.

**Vers le descendant.** Le programme produit les six longueurs à partir des liens, sans commande du spécialiste. Le premier projet vérifié suffit. Sur [ZIPP](ZIPP.md), conserver l'alternative exhaustive avant le départ évite une impasse. La même règle restrictive, « toujours choisir le plus court », y échoue. Ces deux situations étaient connues pendant le développement. C'est une distinction utile dans un parent existant, sans transfert appris mesuré.

**Test restant.** Faire varier en C le délai d'apparition de la marque sans signal initial distinctif. Déterminer quand il faut garder le doute malgré un premier sol rétabli. Ne pas transférer une règle de disparition immédiate à une trace qui se manifeste plus tard.

## Sur chaque niveau

Le premier projet peut être révisé. « Choix » compte les gestes avec plusieurs offres comparées. Les démentis concernent uniquement la projection du projet retenu. Le dernier retour est un crédit, sans image de contrôle.

| Niveau | Début | Horizon initial | Gestes | Choix | Démentis | Max. branches | Arêtes et contrôles |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 3 | 3 | 2 | 0 | 17 | 2961 |
| 2 | 4 | 4 | 4 | 4 | 0 | 19 | 4993 |
| 3 | 8 | 5 | 5 | 5 | 0 | 19 | 5471 |
| 4 | 13 | 6 | 6 | 6 | 0 | 20 | 6431 |
| 5 | 19 | 7 | 7 | 7 | 0 | 20 | 6889 |
| 6 | 26 | 9 | 9 | 9 | 0 | 22 | 8838 |

## Premier geste différent

Les comparaisons partent du premier niveau. Les témoins H et R restent des auteurs distincts. Un tiret indique un parcours identique. Les commandes préalables et leurs retours correspondent avant la première divergence.

| Condition | Niveaux | Gestes | Rang | K | Témoin |
|---|---:|---:|---:|---|---|
| K | 6 | 34 | — | — | — |
| Direct | 6 | 34 | — | — | — |
| Premier projet vérifié | 6 | 34 | — | — | — |
| Sans autorité de classement | 6 | 34 | — | — | — |
| Sans but d’arrivée | 0 | 0 | 1 | (19, 31) | arrêt |
| Sans couverture | 6 | 34 | — | — | — |
| Arrivée seule | 6 | 34 | — | — | — |
| Pilote intact H | 6 | 34 | — | — | — |
| Coexistence R | 6 | 34 | — | — | — |
