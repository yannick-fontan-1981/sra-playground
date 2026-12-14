# RS-07L · Quand les questions de ressources modifient-elles le choix ?

[Relevés de V](../rs06v/README.md) · [Contrôle](verify.mjs) · [Résultats](resultat.json) · [Retrait C04](native.mjs)

| Question | Effet dans les lecteurs examinés | Mesure |
|---|---|---|
| C04, conservation | Le lecteur de supports exige la largeur prévue. Elle est issue de la même mesure que la pile. Le lecteur de jetons transporte déjà la marque par son calcul direct. | 30 largeurs et 58 marques retrouvées. En retirant C04 sur HANO L1, les six commandes et leurs effets sont inchangés. Les reprises passent de deux à quatre. |
| C06, exclusivité | La concurrence est relevée. Le classement des commandes ne lit pas cette question dans les trois lecteurs. | 17 transferts, 8 placements et 11 affectations sur des ressources disputées. Ces gestes ne prouvent pas l’exclusivité. |
| C18, compensation | Le contrôle de SB26 intervient après le placement. Les 58 états mesurés correspondent aussi à la prévision directe. Dans RECR, la question accompagne le choix. | 58 équilibres sur SB26, 6 sur RECR. Le changement de contexte en laisse 11 inconnus. Aucun déséquilibre observé qui aurait modifié la poursuite. |
| C19, substitution | La substitution est envisagée avant la libération de la place. Les lecteurs ne l’emploient pas pour départager les plans. | 6 remplacements observés sur HANO. Sur trois suites mesurables, la fonction de support a changé. |

Les deux lecteurs de support reconstituent le même transfert à partir des largeurs visibles. Le retrait local de C04 laisse la seconde recherche disponible. Le contrôle sur HANO L1 constate le changement de famille. Les lectures sans effet direct sur le choix ont été contrôlées sur les parcours conservés.

## Peut-on partager la recherche ?

Pour chacune des 30 configurations de HANO mesurées avant un transfert dans V, le contrôle propose successivement chaque support comme destination finale. Il ne déduit aucune destination d’un crédit futur. Les deux recherches indépendantes coïncident sur les 95 couples, dont 91 premiers déplacements et quatre absences de déplacement. Le test porte sur la source, la destination et la largeur. Il ne reproduit pas une sélection imposée ni un premier déplacement déjà refusé.

Les journaux de V servent à vérifier les lectures de SB26 et RECR et à comparer les projections de HANO. Seul le retrait local C04 sur HANO L1 a demandé une partie supplémentaire. La comparaison des deux algorithmes concerne la version de cette étape, avant leur rapprochement.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07l'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
$file='.sic-iv08/07L/cut.jsonl'
if (!(Test-Path $file)) {
  node --max-semi-space-size=64 --import "./$lot/native.mjs" scripts/check-sic-chronological.mjs HANO 1 $file 1 sic active
}
node "$lot/verify.mjs" .sic-iv08
```
