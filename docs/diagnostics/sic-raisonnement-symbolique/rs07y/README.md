# RS-07Y · Une prédiction absente et une prédiction contraire

[Résultat](resultat.json) · [Contrôle](verify.mjs) · [Lecteur](../../../../src/sic/learn-correspondence.ts) · [Arbitrage commun](../../../../src/sic/inner-voice-rivals.ts)

Un axe visible et une case hors axe autorisent à envisager C03. L’examen des paires détermine ensuite ce que chaque relation permet de proposer sur la case visée. C15 intervient lorsqu’il existe plusieurs appuis distincts. Deux noms désignant la même case source comptent pour un seul appui.

Le lecteur de correspondances délègue désormais la comparaison à Inner Voice. Quand une marque désigne une valeur à retrouver, un modèle peut ne rien dire sur cette case. Sans cette marque, tous les modèles admissibles doivent proposer la correction. Toute opposition explicite écarte la proposition. Les noms des modèles sont conservés pour confronter les prédictions aux retours. Le classement historique par nombre de modèles reste en place.

## Replis provoqués en continu depuis L1

| Retrait | Parcours | Comparaisons avec le calcul retiré | Décisions du lecteur |
|---|---|---|---|
| SYME, retrait C03 du premier lecteur selon [07J](../rs07j/README.md) | L1 en 9 gestes | 45, projections comprises | 9 avec un seul appui, dont 7 issues d’un plan |
| DNOI, retrait au geste 59 selon [07X](../rs07x/README.md) | L1 à L6 en 59 gestes | 1 | 1 avec quatre cases sources pour la même valeur |

Les commandes, retours et préfixes sont identiques aux références sous la même intervention. Aucun gain supplémentaire observé. Ces deux parcours ne présentent ni abstention partielle ni conflit. Les [deux grilles transformées](../../../../tests/sic-field-transforms.test.ts) changent l’orientation, les dimensions des cases, le décalage et la palette. Trois coins sont masqués. Seul le demi-tour prédit le premier coin. Les deux réflexions restent admissibles ailleurs. Les [contrôles de contradiction](../../../../tests/sic-prediction-agreement.test.ts) vérifient le veto dans les deux modes et le cas de deux appuis identiques. Aucune extrapolation aux 111 jeux.

## Reproduction

Réutiliser les références 07J et 07X. Le retrait DNOI nécessite aussi la trace 07X du parcours intact.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07y'
$out='.sic-iv08/07Y'
New-Item -ItemType Directory -Force $out | Out-Null
$env:RS_WITHOUT='C03'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($case in 'SYME SYME-C03 1','DNOI silence 6') {
  $code,$name,$target=$case.Split(' ')
  $env:RS_CUT=$name
  if (!(Test-Path "$out/$name.jsonl")) {
    $env:RS_QUESTIONS="$out/$name.jsonl.audit"
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs $code $target "$out/$name.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" .sic-iv08
node --test tests/sic-prediction-agreement.test.ts tests/sic-field-transforms.test.ts
```
