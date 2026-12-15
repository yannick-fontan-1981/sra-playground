# RS-07E · Le repli local devient-il la commande exécutée ?

[Résultats](resultats.json) · [Retrait expérimental](cut.mjs) · [Preuves comparées](verify.mjs) · [Parcours complets de référence](../rs07d/README.md)

| L1 | Avec les questions | Sans la question de scène ou sans C13 dans le lecteur | Première divergence | Économie commune |
|---|---:|---:|---|---:|
| CONN | 8 | 29 | Geste 6, (49,15) devient (20,15) | 21 |
| UPST | 18 | 19 | Geste 16, (8,31) devient (21,10) | 1 |

Les quatre parcours créditent le premier niveau sans Undo ni reset. Le préfixe avant la première divergence a les mêmes commandes et effets. La commande de repli annoncée en [D](../rs07d/temoins.json) est bien exécutée par le moteur dans les deux cas. Les trois autres comparaisons de D restent locales car la suite a changé.

Sur CONN, la place vacante suggère une complétion (C02). Sur UPST, deux formes d’orientations différentes partagent une interface (C20). Chaque essai a aussi besoin de deux prévisions divergentes (C13). Le lecteur cesse de proposer l’essai quand on retire l’une ou l’autre de ces conditions. La durée des parcours mesure une **contribution conjointe**. Additionner l’effet de C13 à celui de l’autre condition compterait les mêmes gestes deux fois.

Les économies étaient déjà observées dans [RS-05C](../rs05c/README.md) et [RS-05B](../rs05b/README.md). Les règles directes enrichies de ces expériences obtenaient aussi 8 et 18 gestes. L’intérêt pour la généralité tient au réemploi du raisonnement. Cette mesure n’établit aucun avantage supplémentaire face aux témoins enrichis.

## Coût de la comparaison

Réutiliser les parcours normaux de D. Le chargeur intercepte seulement le classement des essais d’entrées publiques. Il lit les candidats une fois, calcule deux retraits distincts et exige l’abstention des deux variantes pour chaque proposition. En cas de désaccord la comparaison partagée échoue. Toutes les autres stratégies et le choix final restent disponibles. Sur ces deux variantes, le lecteur ne rencontre qu’une proposition à retirer par parcours. Deux nouvelles exécutions de L1 suffisent.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07e'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($case in @(@('CONN','C02'),@('UPST','C20'))) {
  $code=$case[0]
  $env:RS_WITHOUT=$case[1]
  $path=".sic-iv08/07E/$code.jsonl"
  if (!(Test-Path $path)) {
    node --max-semi-space-size=64 --import "./$lot/cut.mjs" scripts/check-sic-chronological.mjs $code 1 $path 1 sic active
  }
}
node "$lot/verify.mjs" .sic-iv08
```
