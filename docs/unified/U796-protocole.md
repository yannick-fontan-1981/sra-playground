# U796a · Qui peut assumer un trajet encore incertain ?

[Ancien relais](U787-resultats.md) · [K isolé](U795-resultats.md) · [Critère](../../src/gsa/knowledge/common/initiative.mjs) · [Essai](../../scripts/unified/initiative-relay.mjs)

**Question.** K peut désormais reconstruire une réussite que le relais U787 confiait immédiatement à H. En présence d’une incertitude importante pour atteindre une destination, l’occasion immédiate d’observer un effet et l’absence d’un second mobile dans la projection rendent-elles acceptable une prise d’initiative de K ?

Ce sont deux hypothèses de développement. La présence dans le dernier état prévu d’un seul acteur sans mobile couplé et sans menace sert d’approximation de l’indépendance. Une caisse peut introduire une dépendance, un acteur peut être masqué. Une confrontation prévue dès la première commande n’assure ni sa réussite, ni la possibilité de se reprendre. Toute information manquante sur les autres mobiles prive du bénéfice de cette présomption.

| Bras | Si le critère U787 demande la cession initiale |
|---|---|
| guarded | Conserver la cession |
| independent | Faire une exception si la trajectoire paraît indépendante |
| immediate | Faire une exception si une confrontation est prévue dès le premier geste |
| joint | Exiger à la fois la confrontation immédiate et la présomption d’indépendance |
| late | Attendre la première abstention de K |

K et H restent deux moteurs séparés. Seule la première proposition de K peut faire l’objet de cette cession anticipée. Conserver l’autorité jusqu’à l’abstention ne promet aucune réussite. Le modèle ne voit ni les décisions de H ni les résultats des autres bras. Aucun transfert de mémoire vers H. S’il intervient, il ne reçoit que le solde de commandes et la situation en cours. Il n’existe aucun retour de l’autorité vers K. Les calculs de reprise et de suivi continuent à compter. Le juge compare les preuves après le dernier geste.

Les ouvertures de développement ont servi à construire cette hypothèse. La projection de SS02 montre un seul acteur et un test immédiat. Celle de SS03 ne propose le premier test qu’après plusieurs gestes. Dans SS05, un autre mobile figure dans une prévision comportant un test immédiat. On prédit que l’un des critères seul peut laisser passer une erreur que la conjonction écarte. Le premier risque est de confier à K un trajet qu’il ne saura pas reprendre, et le second de céder au spécialiste une partie qu’il savait terminer.

Vérifier la même offre de K et l’égalité de toutes les décisions lorsqu’il garde la main, un calcul direct des critères, le témoin U787, les périodes d’autorité, l’éventuelle perte dans chaque jeu, la première divergence des gestes et les coûts. Mesurer les 40 départs A+B, sans attribuer à K les réussites du secours. Une exception à la règle de cession est une décision de relais fournie. Elle n’établit aucun gain de K isolé. Aucune consultation réservée, aucune activation par défaut.

```sh
node --test tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs tests/unified/common-receiving-seal.test.mjs
node scripts/unified/initiative-relay.mjs ../u-lab/U796-relay joint,guarded,independent,immediate,late 4
```
