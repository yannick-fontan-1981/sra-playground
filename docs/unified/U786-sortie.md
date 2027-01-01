# U786b · Ce que la reconstruction peut transmettre au premier arrêt

[Protocole](U786-protocole.md) · [Gel 450689181](https://github.com/yannick-fontan-1981/sra-playground/tree/4506891810f64d50c1785e3f75587b2465fd8e84) · [40 parties](evidence/U786b-isolated.json.gz) · [Contrôle](../../scripts/unified/motion-disclosures-verdict.mjs)

La sortie passive préserve les 2 265 gestes de K, leurs observations, les justifications avant commande et les révisions de U784. Même résultat de 9 jeux et 78 niveaux sur les 40 départs A+B. Chaque exécution est contrôlée par rejeu natif. Seuls le producteur de la sortie et son format changent dans la liste des modules du décideur isolé.

Sur 31 abstentions, quatre permettent de transmettre une loi active. Toutes les quatre sont des reprises au début d'un niveau. La dernière observation discriminante précède le crédit qui la rend disponible dans l'épisode suivant. Le nombre de confirmations compte des épisodes dotés d'un contraste. La dernière colonne indique l'occasion du refus, 1 désignant la toute première décision.

| Source exposée | Relation proposée | Dernière mesure | Épisodes | Refus |
|---|---|---:|---:|---:|
| SS02 | Déplacement de l'occupant situé devant le mobile | 27 | 2 | 52 |
| SS04 | Échange avec un occupant dans l'axe | 228 | 6 | 260 |
| SS05 | Entraînement dans une zone de rayon deux | 256 | 6 | 282 |
| SS09 | Déplacement de l'occupant devant l'un des deux participants | 23 | 1 | 59 |

Aucune information n'est produite quand l'attribution n'est plus applicable à une lecture courante, quand le modèle n'a pas eu de mesure exploitable ou quand il a déjà fini la partie. L'absence de communication au milieu d'une traversée est une limite à examiner séparément.

Lecture et validation du message sur 31 occasions, 6,87 ms en tout, médiane 0,110 ms, p95 0,712 ms et maximum 0,733 ms, sous charge. Ces mesures excluent la construction déjà payée par K et les contrôles redondants de l'examinateur. Aucun receveur dans ce premier contrôle. Le coût et l'utilité de la mobilisation restent à mesurer.

```sh
node --max-old-space-size=7600 scripts/unified/motion-disclosures-verdict.mjs
node --test tests/unified/common-motion-disclosures.test.mjs tests/unified/common-motion-message.test.mjs
```