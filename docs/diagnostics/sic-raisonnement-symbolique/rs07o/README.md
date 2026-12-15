# RS-07O · Quelles présuppositions changent le geste ?

[Retraits](native.mjs) · [Contrôles](verify.mjs) · [Mesures](resultat.json) · [Témoins et conditions de déclenchement](../rs06w/README.md)

Sur la base `e54aead87`, quatre parcours depuis L1 retirent une prémisse dans le lecteur commun en conservant les observations du jeu et les autres lecteurs. Le témoin complet vient de W. Les exécutions sans C16 et sans C17 retrouvent aussi exactement ses commandes, ses effets et ses empreintes par niveau sur cette base.

| Relation supposée | Intervention | Conséquence |
|---|---|---|
| C05 · Franchir deux segments jointifs | GARE L3, geste 17, retirer le départ du segment d’arrivée de la première proposition des rails | Même lecteur, autre train. Le geste 18 reste identique, trois crédits en 18 gestes. |
| C22 · Transmettre l’impulsion au corps voisin | SKBN L1, geste 5, retirer le contact orienté de la première poussée | Les deux stratégies de transport utilisent le même contrôle. Le lecteur de cavité prend la main, sans changement de pixels. Le parcours reprend la poussée au geste 6. Un crédit en 23 gestes contre 22 avec le contact. |
| C16 · B pourrait agir sur A après avoir reçu de A | GARE L1 à L6, retirer les effets précédents sur 20 observations, 21 relations | Aucun changement des 56 gestes. Les questions sont jointes à la proposition. Le classement utilise sa propre projection. |
| C17 · La commande opposée pourrait restaurer l’état antérieur | SKBN L1 à L6, retirer les transitions sur 103 observations | Aucun changement des 109 gestes. La comparaison au retour perd son origine. Avec cette preuve, aux gestes 24, 73 et 89, l’acteur retrouve sa place et les caisses restent déplacées. |

Sur SK48, relecture du geste 52 de W. Le contact envisagé porte sur ACTION3 et le choix sur ACTION2. Il ne justifie aucune poussée sur cette commande. Aucun retrait en jeu sur SK48. La réciprocité entre deux porteurs ne prouve ni une restitution du même objet ni une annulation. Une disposition restaurée ne suffirait pas non plus à démontrer une récupération du temps ou du budget.

Ces retraits mesurent la dépendance aux faits dans les lecteurs ciblés. Ils ne départagent pas le calcul commun et une règle directe disposant des mêmes faits. Au geste 54 de GARE, une sollicitation confronte deux attentes distinctes. Pour les départager il faut déterminer avant le geste si chacune peut être éprouvée. 290 tests ciblés réussis.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07o'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$out='.sic-iv08/07O'
foreach ($case in @('C05 GARE 3','C22 SKBN 1','C16 GARE 6','C17 SKBN 6')) {
  $id,$game,$levels=$case.Split(' ')
  $env:RS_WITHDRAW=$id
  $ref=if ($game -eq 'SKBN') {'SKBN-shared'} else {'GARE'}
  $env:RS_REFERENCE=".sic-iv08/06W/$ref.jsonl"
  if (!(Test-Path "$out/$id.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs $game $levels "$out/$id.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" .sic-iv08/06W $out
```
