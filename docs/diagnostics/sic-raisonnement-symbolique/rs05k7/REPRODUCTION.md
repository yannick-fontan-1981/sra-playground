# Vérifier K.7 sur les reçus existants

Le [workflow](../../../../.github/workflows/sic-rs05k.yml) a exécuté le banc expérimental sur la branche commune. Le [validateur de la campagne](../rs05k/campaign.mjs) impose l’inventaire, les budgets, le nombre de workers, les gestes autorisés, les crédits et le mode actif. Les commandes suivantes ne lancent aucune partie. Utiliser Node 24 et PowerShell 7 à la racine du dépôt.

## Vérification à partir du rapport collectif

Si l’archive manque, télécharger uniquement le rapport de [K.7](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49213394541). Comparer à la [référence K](../rs05k/report.json) du dépôt.

```powershell
$seven = 'docs/diagnostics/sic-raisonnement-symbolique/rs05k7'
$results = '.sic-iv08/k7-result'
gh run download 49213394541 --name relations111 --dir "$results/relations111"
node "$seven/compare.mjs" "$results/relations111/report.json"
```

[compare.mjs](compare.mjs) compare les empreintes finales, les gestes de chaque niveau, les compteurs et les reçus de décision des deux versions. Il sépare les sept compteurs du moteur K et la lecture passive de K.3. Le texte de suivi des 28 cohérences provient de [scope.json](scope.json). Les minima viennent du [catalogue](../rs04/catalogue.json).

## Comparaison des 27 lots appariés

Réutiliser les dossiers déjà disponibles. Les commandes de téléchargement ci-dessous servent uniquement lorsque les dossiers correspondants manquent. Garder les fichiers bruts hors Git. GitHub limite la durée de conservation des archives. Les résultats compacts et les empreintes comparées restent dans le dépôt.

```powershell
gh run download 49187398309 --pattern 'rs05b-*' --dir .sic-iv08/k-parts
gh run download 49213394541 --pattern 'rs05b-*' --dir $results
gh api 'repos/{owner}/{repo}/actions/runs/49213394541/jobs?per_page=100' > "$results/jobs.json"
gh api 'repos/{owner}/{repo}/actions/runs/49213394541' --jq '{id,head_sha,created_at,conclusion}' > "$results/run.json"
node "$seven/audit.mjs" .sic-iv08/k-parts $results "$results/jobs.json" "$results/run.json"
```

[audit.mjs](audit.mjs) vérifie chaque identifiant de version et la présence unique des 111 jeux. Il compare les plafonds, les empreintes de trajectoire à chaque niveau, les commandes, les effets visibles enregistrés, les descriptions de situation, les séries d’actions et les usages de stratégies. Les empreintes de trajectoire englobent les images et états publics. Le calcul de durée va de la création du workflow à la fin du dernier travail. Les durées des 27 étapes de rejeu sont cumulées séparément. Le pic compte les intervalles d’exécution qui se recouvrent.

Ces reçus ne contiennent pas l’intégralité des tickets et clôtures utilisés par `test:sic-continuity`. Ils ne dispensent pas d’une qualification de continuité de l’exécutable à intégrer si une adoption est décidée.
