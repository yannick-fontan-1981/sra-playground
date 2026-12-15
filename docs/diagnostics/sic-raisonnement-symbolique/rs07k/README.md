# RS-07K · Un déclenchement commun pour la symétrie

[Calcul partagé](../../../../src/sic/repair-coherences.ts) · [Correction](../../../../src/sic/field-repair.ts) · [Correspondances](../../../../src/sic/learn-correspondence.ts) · [Tests](../../../../tests/sic-field-transforms.test.ts) · [Résultats](resultat.json)

## Indice minimal

Sur une grille régulière, une case observée en dehors d’un axe suffit à présupposer une correspondance par réflexion. Le lecteur peut alors chercher la case réfléchie et confronter sa valeur à la prédiction. Cette valeur n’est pas nécessaire pour ouvrir la question.

Le calcul antérieur examinait seulement le premier élément de chaque paire ordonnée. Sur une grille à trois colonnes 2, 4, 6, la présence isolée de (2,3) activait C03. La présence isolée de (6,3) ne l’activait pas. Avec le calcul commun, l’une ou l’autre suffit. La case centrale (4,3) ne suffit toujours pas. Les champs irréguliers et les diagonales d’une grille non carrée ne fournissent pas ces axes. Une rotation de 180 degrés reste disponible indépendamment.

Les deux lecteurs appellent cette vérification avant de comparer les couleurs. Le lecteur des correspondances l’utilise pour les marqueurs, les désaccords et les comparaisons regroupées. Les deux lecteurs gardent leurs propres preuves d’exécution et leurs règles de poursuite. Le [contrôle J](../rs07j/README.md) explique pourquoi le second chemin devait être inclus.

## Vérification

| Parcours depuis L1 | Résultat | Lecture commune dans le repli |
|---|---|---|
| SYME | 6 crédits en 78 gestes | Après suspension locale des modèles réfléchis du premier lecteur, mêmes questions aux gestes 1 et 2. L1 reste à 9 gestes. |
| DNOI | 6 crédits en 59 gestes | Après retrait local de la préférence C27, mêmes questions au geste 8. L1 et L2 restent à 9 gestes au total. |

Les commandes, les effets, les séries, les empreintes par niveau et les 137 comparaisons de correction coïncident avec T. Les deux replis reproduisent J. Les observations du repli concernent les décisions sur image courante. Les gestes projetés dans un même plan ne sont pas comptés comme de nouvelles observations indépendantes. Le retrait simultané des deux voies à 80 gestes est celui de J, avant le partage du calcul.

Les tests couvrent les deux côtés des quatre axes, des témoins absents et deux scènes de correspondance qui changent orientation, palette, dimensions, position et clic. Le premier clic proposé désigne la cellule à corriger et la prédiction s’appuie sur la cellule opposée. Ces scènes synthétiques vérifient la proposition du lecteur. Les parcours natifs portent sur les deux jeux ci-dessus.

Les 183 tests ciblés et la vérification TypeScript passent. Le contrôle de continuité vérifie les archives de 28 jeux. Aucune nouvelle campagne globale. Le changement vise la généralité à coût égal sur les parcours mesurés. La suppression complète d’un lecteur demanderait de vérifier ses autres capacités, notamment les répétitions et la mémoire des confirmations.

## Reproduction

Sous Node 24, conserver les parcours de T et J dans `.sic-iv08`. Le chargeur de T relève les choix de correction normaux. Celui de K ajoute les questions des deux lecteurs aux retraits locaux de J.

```powershell
$doc='docs/diagnostics/sic-raisonnement-symbolique'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($case in 'SYME 6 normal','DNOI 6 normal','SYME 1 C03','DNOI 2 C27') {
  $game,$target,$rule=$case.Split(' ')
  $env:RS_WITHOUT=$rule
  $loader=if($rule -eq 'normal'){'rs06t'}else{'rs07k'}
  $name=if($rule -eq 'normal'){$game}else{"$game-$rule"}
  $file=".sic-iv08/07K/$name.jsonl"
  if (!(Test-Path $file)) {
    node --max-semi-space-size=64 --import "./$doc/$loader/native.mjs" scripts/check-sic-chronological.mjs $game $target $file 1 sic active
  }
}
node "$doc/rs07k/verify.mjs" .sic-iv08
```
