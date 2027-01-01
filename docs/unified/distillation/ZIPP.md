# ZIPP · Préserver un parcours avant de connaître sa nécessité

[Bilan U768](../U768-distillation.md) · [Gestes et retours](gestes.md#zipp) · [Résultats](../evidence/U768b-native.json.gz) · [Registre](registre.md)

**Résolution.** Six niveaux en 101 gestes. Au premier choix, deux projets d'arrivée en quatre gestes coexistent avec un projet en huit qui couvre aussi toutes les surfaces. Le modèle retient (32, 12). La première lecture confirme que le lieu quitté garde une marque. Cette lecture se reproduit sur les six ouvertures.

**Vers le parent.** L'occupation finale et l'ensemble des obligations intermédiaires sont distincts. Lorsqu'une première action risque d'interdire définitivement une visite, privilégier une continuation qui laisse les deux buts réalisables. La [projection](../../../src/gsa/knowledge/common/paths.mjs) vérifie les accès restants. Le [classement](../../../src/gsa/knowledge/common/comparison.mjs) départage les projets avant d'avoir de certitude sur la nécessité du détour. Enlever la couverture ou le droit de classement entraîne le même premier geste en (16, 28) et aucun niveau gagné. Retirer seulement la destination permet sept gestes, puis le huitième n'est plus proposé.

**Vers le descendant.** Le graphe, la position initiale et la persistance sont instanciés localement. Le classement et son retrait dépensent chacun 14 branches, 17 développements et deux explorations au premier tour. Le contrôle des deux trajets n'a pas le même coût, 7 213 contre 5 413 arêtes et comparaisons en U768. Sur [AMZE](AMZE.md), le premier départ rétablit le sol et les obligations de couverture n'aident pas. Sur [CAVA](CAVA.md), la protection de buts concurrents sert avec une condition de libération différente. C'est une réutilisation programmée sur des cas exposés.

**Test restant.** Une trace peut n'être que la mémoire du chemin parcouru. Construire une contre-épreuve où elle persiste sans rendre la visite exhaustive nécessaire, avec une échéance qui condamne les détours. Mesurer l'erreur de prudence avant toute promotion.

## Sur chaque niveau

Le premier projet peut être révisé. « Choix » compte les gestes avec plusieurs offres comparées. Les démentis concernent uniquement la projection du projet retenu. Le dernier retour est un crédit, sans image de contrôle.

| Niveau | Début | Horizon initial | Gestes | Choix | Démentis | Max. branches | Arêtes et contrôles |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 8 | 8 | 8 | 0 | 17 | 13736 |
| 2 | 9 | 15 | 15 | 15 | 0 | 17 | 17630 |
| 3 | 24 | 15 | 15 | 15 | 0 | 17 | 17718 |
| 4 | 39 | 15 | 15 | 15 | 0 | 17 | 22553 |
| 5 | 54 | 24 | 24 | 24 | 0 | 16 | 26633 |
| 6 | 78 | 24 | 24 | 24 | 0 | 17 | 33608 |

## Premier geste différent

Les comparaisons partent du premier niveau. Les témoins H et R restent des auteurs distincts. Un tiret indique un parcours identique. Les commandes préalables et leurs retours correspondent avant la première divergence.

| Condition | Niveaux | Gestes | Rang | K | Témoin |
|---|---:|---:|---:|---|---|
| K | 6 | 101 | — | — | — |
| Direct | 6 | 101 | — | — | — |
| Premier projet vérifié | 0 | 7 | 1 | (32, 12) | (16, 28) |
| Sans autorité de classement | 0 | 7 | 1 | (32, 12) | (16, 28) |
| Sans but d’arrivée | 0 | 7 | 8 | (48, 44) | arrêt |
| Sans couverture | 0 | 9 | 1 | (32, 12) | (16, 28) |
| Sans libération | 6 | 101 | — | — | — |
| Arrivée seule | 0 | 9 | 1 | (32, 12) | (16, 28) |
| Pilote intact H | 6 | 101 | 40 | (38, 34) | (26, 46) |
| Coexistence R | 6 | 101 | 40 | (38, 34) | (26, 46) |
