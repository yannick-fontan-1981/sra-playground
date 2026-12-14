# RS-07W · Une seule voix pour deux écritures équivalentes

[Décision](../../../../src/sic/labeled-sequence.ts) · [Justification](../../../../src/sic/choice-labeled-rule-rationale.ts) · [Tests](../../../../tests/sic-labeled-rule-clarity.test.ts) · [Exemples composés](resultat.json)

Au premier geste de CATL, « le nombre de symboles rouges est différent de zéro » et « il y a au moins un symbole rouge » donnent la même règle sur les comptes entiers positifs ou nuls. L’ancienne justification annonçait deux règles d’accord. Un test exigeait même cette formulation. Inner Voice comptait déjà une seule loi.

La justification détaillée regroupe les prédicats selon la même clé logique que la décision. Les identifiants des formulations, le nombre brut et toutes les prédictions restent accessibles. Seul le nombre de groupes détermine si la phrase exprime un accord. Une prédiction absente ou incompatible interdit toujours le choix. Deux règles différentes qui aboutissent au même bouton peuvent réellement converger. Le test compare la présence de rouge et une longueur minimale.

Le lecteur produit désormais sa justification et sa prévision à partir des propositions structurées et des observations. La seconde explication des prédicats par interpolation a été supprimée. Le contrôle porte sur le contenu de décision avant l’action et sa capture. Les messages de retour, l’ensemble des autres lecteurs et la page publiée ne sont pas couverts par cette mesure.

Sur CATL depuis L1, six crédits, 48 gestes, mêmes commandes, mêmes effets physiques, mêmes stratégies et mêmes empreintes que V. Les 48 décisions capturées ont une règle mesurée. Les 40 paires de formulations et les huit cas simples comptent tous une seule voix. Aucun accord C15 annoncé. Typage et 603 tests ciblés réussis. Continuité relue sur archives.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07w'
$out='.sic-iv08/07W/CATL.jsonl'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
if (!(Test-Path $out)) {
  node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs CATL 6 $out 1 sic active
}
node "$dir/verify.mjs" $out .sic-iv08/07V/none.jsonl
```
