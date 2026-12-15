# RS-07Q · Une paire suffit pour envisager un but commun

[Conditions communes](../../../../src/sic/composed-questions.ts) · [Lecteur](../../../../src/sic/shared-arrival.ts) · [Tests](../../../../tests/sic-goal-coverage.test.ts) · [Résultats](resultat.json)

Au geste 44 de SMLP, quatre mobiles s’approchent du même récepteur. Si la preuve du quatrième manque, il reste six formulations orientées entre les trois premiers. Le contrôle précédent acceptait au moins une paire par relation et consultait directement les trajets. Cela permettait de déclarer le groupe prêt malgré la perte d’une prémisse dans la BCA.

Désormais une paire C14 suffit toujours à envisager un but. Pour considérer **tout le groupe** prêt, le lecteur vérifie que chaque paire de critères du même objectif dans la même observation figure dans les trois ensembles de preuves. Deux orientations ne comptent qu’une fois. C14 porte sur les critères du but, C07 sur leurs contributions distinctes et C23 sur la variabilité des conditions. Le lecteur conserve ses calculs de trajet et de temps. La possibilité de synchroniser deux conditions ne prouve pas que le jeu l’exige.

## Retraits et effet sur le jeu

- Témoin depuis L1, six crédits en 59 gestes. Mêmes commandes, effets et empreintes que [06X](../rs06x/README.md).
- Sur les quatre lancements préparés, 45 retraits unitaires simulés, un rôle par mobile. L’ancienne condition conservait 39 déclarations de préparation complète. La nouvelle les suspend dans les 45 cas et conserve les deux autres relations. Ces simulations portent sur la justification de la décision.
- Un parcours supplémentaire retire successivement un critère au geste 44, une offre au 50 et une preuve de variabilité au 59. Chaque fois, le moteur passe d’une application préparée P02 à un essai P05. Les commandes et les effets physiques restent identiques. Les trois retraits se font sur des observations distinctes du même parcours.
- Sur un autre parcours, au retour du geste 32, on empêche la constitution de la seconde preuve de cadence C12 dans la première animation chronométrée. Les 32 premiers gestes restent identiques. Au geste 33, le moteur relance au lieu de modifier le trajet. Le L3 épuise ses onze gestes et le parcours s’arrête à deux crédits. Le témoin franchit le L3 en six gestes.
- L’ancien calcul direct de l’intervalle le plus fréquent retrouve les mêmes trois images sur les quatre animations. Le retrait établit une dépendance à la mesure de cadence, sans avantage démontré sur cette règle directe. En simulation, varier toutes les durées sans répétition sur chaque trajet empêche la présupposition. Les deux ralentissements réels déjà relevés par 06X limitent la portée de la cadence.

Typage et 450 tests ciblés réussis. Contrôle de continuité par relecture des 182 niveaux archivés sur 28 jeux. Pas de nouvelle campagne sur le catalogue.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07q'
$out='.sic-iv08/07Q'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($policy in 'none','parts','rhythm') {
  $env:RS_CUT=$policy
  $levels=if ($policy -eq 'rhythm') {3} else {6}
  if (!(Test-Path "$out/$policy.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs SMLP $levels "$out/$policy.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" .sic-iv08/06X $out
```
