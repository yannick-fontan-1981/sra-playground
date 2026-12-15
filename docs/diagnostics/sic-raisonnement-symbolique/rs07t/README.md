# RS-07T · Le cycle complet devient un calcul commun

[Calcul](../../../../src/sic/phase-continuation.ts) · [Adaptateur d’exposition](../../../../src/sic/lit-route-timing.ts) · [Comparatif](compare.mjs) · [Parcours](resultat.json) · [Vérification](verify.mjs)

Le lecteur d’exposition conserve l’extraction des masques, les limites de validité d’une série et le nombre d’observations de confirmation. La recherche locale parmi toutes les périodes candidates est supprimée. Le moteur commun calcule en un passage la plus longue fin de séquence identique à son début. La partie qui précède ce recouvrement donne la plus courte période compatible avec toutes les observations. Un signal constant ou une confirmation insuffisante ne donne aucune période.

Le résultat reste une prévision. Un recouvrement de neuf images sur une période de 192 ne signifie pas que deux cycles entiers ont été observés. Le calcul de C12 à deux témoins garde sa propre exigence. Les deux erreurs de projection sur les motifs artificiels de [07S](../rs07s/README.md) restent possibles.

## Vérifications

- Comparaison directe sur toutes les suites binaires de longueur 1 à 15 et ternaires de longueur 1 à 9, avec quatre seuils de confirmation. Accord sur 380 228 cas dont 81 188 avec une période.
- Accord sur 65 séries archivées, dont 14 périodiques. Les contrôles de R et S retrouvent les mêmes résultats.
- EVAS depuis L1 en mode SIC actif retrouve les six crédits en 86 gestes. Chaque commande, son effet et les six empreintes de fin de niveau correspondent à la référence 06M. Aucune économie de gestes attribuée.
- Typage et 457 tests ciblés réussis. Contrôle de continuité sur 182 niveaux archivés de 28 jeux. Aucune nouvelle campagne des 111 jeux.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique'
$out='.sic-iv08/07T/EVAS.jsonl'
node "$dir/rs07t/compare.mjs" .sic-iv08/k-release/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
if (!(Test-Path $out)) {
  node --max-semi-space-size=64 --import "./$dir/rs05o/native.mjs" scripts/check-sic-chronological.mjs EVAS 6 $out 1 sic active
}
node "$dir/rs07t/verify.mjs" .sic-iv08/06M/catalogue $out
```
