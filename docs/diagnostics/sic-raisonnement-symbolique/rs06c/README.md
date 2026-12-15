# RS-06C · Sélectionner avant ou après l’usage

[Protocole](PROTOCOLE.md) · [Calcul dans SIC](../../../../src/sic/inner-voice-setting-order.ts) · [Lecteur](read.mjs) · [Décisions et sources](results.json)

Le lecteur observe la couleur active, la couleur annoncée par la sélection et celle requise pour la région. Il émet les faits de la [bibliothèque](links.mjs). Les rôles du lecteur et du producteur doivent être distincts, leurs sources présentes et leur portée identique. Le calcul est appelé au banc. La branche par défaut du solveur reste inchangée.

| HOLE | Active | Requise | Sélection proposée | Préférence issue des preuves | Résultat avec la suite de P |
|---|---:|---:|---:|---|---|
| L2 | 8 | 9 | 9 | C21 et C28, sélectionner puis peindre | Crédit en 6 |
| L3 | 8 | 10 | 10 | C21 et C28, sélectionner puis peindre | Crédit en 10 |
| L4 | 8 | 8 | 10 | C25, peindre avant la perte du réglage | Crédit en 9 |
| L6 | 8 | 8 | 11 | C25, peindre avant la perte du réglage | Crédit en 27 |

Les deux commandes sont proposées dans les deux sens. Les quatre préférences restent identiques. L’ordre opposé échoue à coût égal dans les quatre cas de [06B](../rs06b/results.json). Le retrait de chaque prémisse, de la source de départ ou de l’une des cohérences nécessaires suspend la préférence, soit 22 contrôles. Les chiffres sont des indices de la palette observée. La sélection active est une ressource exclusive. C25 porte sur la disponibilité de la prochaine opération, sans préjuger du résultat final.

Sur DICO le lecteur ne trouve aucune justification de ce type. Ses cinq abstentions laissent les plans précédents inchangés. Sur HOLE la règle directe disposant du même réglage et du même besoin fait les mêmes choix que le moteur commun. Les quatre réussites existaient dans P. **Aucun crédit nouveau, aucune économie de gestes démontrée.** Les décisions sont rapprochées des issues déjà contrôlées sans exécuter les plans de nouveau. Les niveaux ont été étudiés avant le choix de la méthode.

Les [tests](../../../../tests/inner-voice-setting-order.test.ts) comparent le raisonnement à l’énumération des ordres possibles sur 512 situations. 112 admettent un ordre unique. Les autres n’en admettent aucun ou en admettent deux. La permutation de l’ordre des commandes et les retraits vérifient que le sens retenu dépend des faits.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs06c/read.mjs
node --test tests/inner-voice-setting-order.test.ts
```
