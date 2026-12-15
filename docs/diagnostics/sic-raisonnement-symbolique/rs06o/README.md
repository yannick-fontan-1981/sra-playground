# RS-06O · Calculer les prémisses du lecteur sélectif

[Protocole](PROTOCOLE.md) · [Mesures](resultats.json) · [Comparateur](verify.mjs) · [Transfert](transfer.json) · [Contrats](../../../../tests/inner-voice-premises.test.ts)

**Douze crédits en 178 gestes depuis L1** sur les deux jeux qui avaient des commandes de ce lecteur dans [M](../rs06m/README.md). Le [calcul commun](../../../../src/sic/inner-voice-premises.ts) remplace la liste redondante des conditions d’admission. Le moteur conserve les capteurs et les vérifications physiques. La comparaison avec le témoin informé montre la parité. Aucun gain de crédit supplémentaire.

## Que peut justifier Inner Voice ?

Le lecteur définit des prédicats sur une même observation. Le calcul détermine ceux dont les faits suffisent à en déduire d’autres. Le graphe de la commande rattache ces justifications aux faits de la scène et à leur transition source. Deux déductions issues du même geste ne constituent qu’une expérience.

| Condition de base | Faits exigés par ce lecteur | Implication locale |
|---|---|---|
| C02 | Correspondance et place attendue encore libre | C01 |
| C11 | Changement isolé, intervention et reçu concordant | C08 et C24 |
| C13 | Essai possible avec deux prédictions distinctes | Aucune |
| C25 | Reçu concordant et état conservé | C24 |

Le calcul dépend de la définition des faits dans ce lecteur. Il ne réduit pas la bibliothèque à quatre règles. Une suspension explicite reste opposable même si une autre condition implique normalement la règle suspendue. Sur les 32 768 combinaisons de faits, de retraits et de présence d’un candidat, accord avec la conjonction historique et rejet des sept faux accords du raccourci de [N](../rs06n/README.md).

## Parcours complets

| Jeu | Gestes par niveau | Essais | Effets conformes | Crédits terminaux sur essai |
|---|---|---:|---:|---:|
| COMB | 3, 7, 11, 15, 23, 26 | 79 | 73 | 6 |
| TEQU | 8, 17, 19, 18, 13, 18 | 5 | 5 | 0 |

Même pilote que M. Le comparateur vérifie les budgets, préfixes, commandes, effets, prédictions et retours. Les journaux de relations sont identiques après retrait du seul champ ajouté. Pour chaque commande, le graphe retrouve une expérience. Son retrait suspend la proposition et conserve C01 et C02. Les 18 gestes de différentiel mesurés dans N restent un résultat antérieur.

## Transfert et limites

[Seize essais natifs de laboratoire](transfer.mjs) sur deux rangées, horizontale et verticale, avec couleurs, positions et dimensions différentes. Même famille de clics. La rangée horizontale reproduit les chemins avec et sans preuve de [K.3](../rs05k3/withdrawal.json).

- Dans les deux dispositions, l’effet isolé du geste 2 autorise le geste 3 et donne le crédit. Source absente, commande étrangère ou veto individuel sur C01, C08 ou C24 donnent chacun un crédit en quatre gestes.
- Dans les deux scènes ambiguës, le geste 2 modifie deux cases. La lecture sélective attend un autre fait. Au geste 5 elle propose de compléter la rangée sur la base du geste 4, mais le moteur choisit une autre commande. Aucun crédit dans la limite de six gestes. Un premier contrôle rejetait toute preuve ultérieure. Le contrôle corrigé rejette une attribution à l’action ambiguë et examine la nouvelle source.
- Dans les deux scènes contradictoires, la dernière case change et la case protégée se défait. Le ticket du geste 3 enregistre la contradiction. La perturbation se répète à chaque complétion, ce qui empêche le crédit par construction. Ce contrôle mesure le diagnostic.

Ces rangées fournissent une troisième représentation après les configurations et les appuis. Elles ne démontrent pas un transfert sur un nouveau jeu du catalogue. La campagne de M reste la dernière référence globale. Les 111 jeux ne sont pas rejoués ici.

## Reproduction

Pour retrouver les anciens choix de la rangée ambiguë, utiliser la révision `072318143` de O. [P](../rs06p/README.md) modifie ensuite ces deux parcours. Avec Node 24, décompresser les lots de M dans `<archive>` et donner au journal un chemin neuf.

```powershell
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE = 'complete'
$d = 'docs/diagnostics/sic-raisonnement-symbolique'
node --test tests/inner-voice-premises.test.ts
node --import "./$d/rs05o/native.mjs" scripts/check-sic-chronological.mjs COMB,TEQU auto "<journal>" 1 sic active
node "$d/rs06o/verify.mjs" "<archive>" "<journal>" "$d/rs06o/resultats.json"
node "$d/rs06o/transfer.mjs" "$d/rs06o/transfer.json"
```
