# DNOI · Reconstruire la valeur d'une classe de positions

[Bilan U768](../U768-distillation.md) · [Gestes et retours](gestes.md#dnoi) · [Résultats](../evidence/U768b-native.json.gz) · [Registre](registre.md)

**Résolution.** Six niveaux en 59 gestes. Les cases de même forme sont mesurées sur la grille. Le [lecteur](../../../src/gsa/knowledge/atlas/coherent-field.mjs) propose des périodes d'après l'excès de coïncidences sur les axes. Il estime la valeur dominante dans chaque groupe de positions équivalentes. La première hypothèse répète une structure de largeur un et de hauteur trois. Elle désigne trois écarts. Premier clic en (25, 5).

**Vers le parent.** Distinguer la relation qui regroupe les exemples, la valeur inférée et ce que la commande modifiera. L'opération de mode s'abstient en cas d'égalité locale. Exclure des couleurs peut aider à estimer l'original, mais son retrait ne coûte rien ici. Le premier retour de chaque niveau réduit les quatre hypothèses d'effet au seul site touché. Les périodes vont jusqu'à 4 × 4 dans cette série, sans cette borne codée dans le lecteur. Sans périodes, sans but de conformité ou sans mode, aucun départ.

**Vers le descendant.** Le modèle génère les corrections à partir des groupes, sans ordre de réparation fourni par H. Un ordre plus simple atteint le même score au même coût en gestes. Le groupe doit être produit autrement sur [SYME](SYME.md), où une symétrie est décisive. Le même calcul du mode permet aussi une conjecture de surface sur [DIM6](DIM6.md). En revanche le retrait des symétries change l'ordre des réparations dès le geste 10 sans affecter le score. Aucune acquisition entre ces jeux n'est revendiquée.

**Test restant.** Distinguer dans une grille nouvelle une classe minoritaire volontaire d'une altération. Faire varier le bruit par classe et comparer la prévision d'un effet ponctuel à un effet commun à plusieurs sites.

## Sur chaque niveau

Le premier projet peut être révisé. « Choix » compte les gestes avec plusieurs offres comparées. Les démentis concernent uniquement la projection du projet retenu. Le dernier retour est un crédit, sans image de contrôle. Les valeurs écartées sont des classes de couleur ignorées pour calculer le mode, la marge est le plus petit écart entre les deux meilleurs effectifs.

| Niveau | Cases | Relation | Écarts | Valeurs écartées | Marge | Début | Horizon initial | Gestes | Choix | Démentis | Max. branches | Arêtes et contrôles |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 81 | période 1 × 3 | 3 | 1 | 26 | 1 | 3 | 3 | 2 | 0 | 24 | 5659 |
| 2 | 81 | période 3 × 3 | 6 | 1 | 7 | 4 | 6 | 6 | 5 | 0 | 27 | 12910 |
| 3 | 144 | période 3 × 3 | 8 | 2 | 14 | 10 | 8 | 8 | 7 | 0 | 29 | 14905 |
| 4 | 144 | période 4 × 3 | 12 | 0 | 4 | 18 | 12 | 12 | 11 | 0 | 29 | 23617 |
| 5 | 144 | période 4 × 4 | 18 | 1 | 4 | 30 | 18 | 18 | 17 | 0 | 29 | 39385 |
| 6 | 144 | période 3 × 3 | 12 | 1 | 11 | 48 | 12 | 12 | 11 | 0 | 29 | 23617 |

## Premier geste différent

Les comparaisons partent du premier niveau. Les témoins H et R restent des auteurs distincts. Un tiret indique un parcours identique. Les commandes préalables et leurs retours correspondent avant la première divergence.

| Condition | Niveaux | Gestes | Rang | K | Témoin |
|---|---:|---:|---:|---|---|
| Sans but de conformité | 0 | 0 | 1 | (25, 5) | arrêt |
| Sans symétries | 6 | 59 | 10 | (29, 27) | (13, 47) |
| Sans périodes | 0 | 0 | 1 | (25, 5) | arrêt |
| Sans composition de symétries | 6 | 59 | 10 | (29, 27) | (13, 47) |
| Sans masquage | 6 | 59 | — | — | — |
| Sans composition ni masque | 6 | 59 | 10 | (29, 27) | (13, 47) |
| Sans induction du mode | 0 | 0 | 1 | (25, 5) | arrêt |
| K | 6 | 59 | — | — | — |
| Direct | 6 | 59 | — | — | — |
| Premier projet vérifié | 6 | 59 | 2 | (49, 11) | (31, 35) |
| Sans autorité de classement | 6 | 59 | 2 | (49, 11) | (31, 35) |
| Pilote intact H | 6 | 59 | 4 | (13, 23) | (25, 53) |
| Coexistence R | 6 | 59 | 4 | (13, 23) | (25, 11) |
