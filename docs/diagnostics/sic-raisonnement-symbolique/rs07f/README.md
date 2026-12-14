# RS-07F · Que se passe-t-il si personne ne prépare le geste ?

[Résultats](resultats.json) · [Retraits](cut.mjs) · [Contrôle](verify.mjs) · [Témoins des préparations](../rs06u/README.md)

La préparation s’appuie sur deux présuppositions. **C21** envisage une suite si une opération produit ce qu’une autre requiert. **C28** ajoute le constat du manque. Le planificateur exige les deux appuis pour anticiper une utilisation. Quand la condition est déjà remplie, l’utilisation reste accessible. Quand son état est inconnu, ce calcul s’abstient.

| Premier niveau | Parcours archivé | Sans la préparation du lecteur | Première différence de commande |
|---|---:|---:|---|
| HOLE | 5 | 6 | Au geste 5, la sélection de la couleur est répétée. |
| TEQU | 8 | 57 | Au geste 2, ACTION1 remplace l’alignement en (60,29). |

Les deux variantes terminent le niveau sans reset ni Undo. Sur TEQU, le lecteur cède la main à une autre stratégie. Le retrait reste actif ensuite, avec 24 contextes de préparation suspendus. Les 49 gestes d’écart portent sur ce parcours entier. Ils ne mesurent pas le coût du seul deuxième geste.

Sur HOLE, une autre stratégie choisit exactement les mêmes couleurs aux gestes 1 et 4. Les commandes et les effets observés restent identiques jusqu’au geste 4 inclus. Au geste 5, le premier lecteur resélectionne la couleur déjà choisie en (40,59). Aucun pixel ne change. Le problème à étudier est la reprise d’un effet produit par une autre stratégie.

## Portée

Les commandes normales et leurs preuves viennent de [U](../rs06u/README.md), dont les parcours complets correspondent aux empreintes de M. Les contrôles ciblés sont exécutés avec le code de E, sur d’autres versions que U. Les premiers choix concernés retrouvent exactement les arguments archivés. Ces écarts sont des comparaisons avec le retrait du mécanisme, sans gain revendiqué sur la version précédente.

Le chargeur n’intervient que si une préparation est nécessaire. Il recalcule séparément le choix sans C21, puis sans C28. Il vérifie que les deux retraits suspendent la proposition avant de partager une exécution. Les preuves se recouvrent, leur impact ne s’additionne pas. L’alternative directe à connaissances égales n’est pas testée ici.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07f'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($code in 'HOLE','TEQU') {
  $file=".sic-iv08/07F/$code.jsonl"
  $env:RS_CUT="$file.audit"
  if (!(Test-Path $file)) {
    node --max-semi-space-size=64 --import "./$lot/cut.mjs" scripts/check-sic-chronological.mjs $code 1 $file 1 sic active
  }
}
node "$lot/verify.mjs" .sic-iv08
```
