# SS18 — À quoi attribuer le niveau franchi ?

Le franchissement est réel. Ce niveau ne démontre pas la nécessité des bibliothèques GSA des lots 01 à 07C. Il existe au moins deux façons de le résoudre en partant du GSR antérieur.

## Essais

Même niveau initial, même mode SIC, limite de 240 gestes. Les [empreintes](results.json) couvrent les actions, les images et les crédits officiels. Les trois captures proviennent de lecteurs locaux isolés, lancés au niveau 1 avec Run to next level. Le site de travail conserve la version en 41 gestes.

| Variante | Résultat | Identifiant |
|---|---:|---|
| Lecteur de mouvement autorisé sur ce plateau, ancien choix des rôles | Échec, 240 | open |
| Même ouverture, GSR antérieur, plafond de recherche porté de 48 000 à 90 000 | Échec, 240 | oldMore |
| Même plafond augmenté, recherche par séquences | Échec, 240 | oldMacros |
| GSR antérieur, lecteur autorisé, priorité à la poussée si elle est encore possible | [Succès, 40](SS18-40.png) | oldPush |
| Nouveau planificateur et score complet | Succès, 41 | final |
| Même système avec accès aux anciennes fonctions GSA neutralisé | Succès, 41 | noCore |
| GSR antérieur avec le nouveau planificateur et son raccordement | [Succès, 41](SS18-41.png) | oldPlus |
| Nouveau planificateur sans pénalité d'incertitude | Échec, 240 | noRisk |
| Couverture puis seul coût des commandes, sélections incluses | Succès, 36 | onlyCost |
| Même simplification greffée sur le GSR antérieur | [Succès, 36](SS18-36.png) | oldCost |
| Couverture sans classement secondaire | Échec, 240 | noRank |
| Arrêt de la projection au premier gain de couverture, score complet | Échec, 240 | oneGoal |
| Même horizon court, coût des commandes | Échec, 240 | shortCost |

Le contrôle de 40 gestes a été reproduit deux fois avec la même empreinte. Les trois parcours de 41 gestes ont la même empreinte entre eux, de même que les deux parcours de 36 gestes. Les deux recherches élargies ont reproduit la trace du lecteur seul. Un plafond plus élevé ne signifie pas que tous les états autorisés ont été explorés.

## Portée

Le GSR simulait déjà sept familles de mouvements. Le planificateur [World 01](../README.md) compose les effets sur des configurations entières et compare plusieurs étapes. À couverture égale, il additionne coût des commandes, estimation du travail restant et pénalité pour les trajectoires compatibles avec peu de modèles. La variante à 36 gestes garde la couverture et la recherche sur plusieurs étapes. Elle retire deux termes du classement secondaire. Elle ne prouve pas que ces termes sont toujours nuisibles. Dans cette recherche bornée, changer un classement peut changer les branches examinées.

La priorité à la poussée est une hypothèse de départ révisable choisie après observation de ce jeu. C'est un contre-exemple à la nécessité du nouveau système sur SS18, sans garantie de transfert. Les variantes sont rétrospectives et portent sur un seul niveau. Il reste à les départager sur des jeux tenus à l'écart du réglage.

## Méthode de reproduction

Utiliser un dépôt avec l'historique Git, le moteur de `8d98609c5` et le fichier [preload.mjs](preload.mjs) de ce dossier. Les variantes old remplacent à la lecture les sources SIC modifiées par les versions de `62f98cb29` (avant le lot 01). Les variantes oldPlus et oldCost gardent les trois modules de raccordement de World 01 et son planificateur. Les autres variantes old interdisent tout import du répertoire algebra et relâchent la condition d'entrée du lecteur. Aucun ticket du jeu n'est modifié. Les lignes open et final sont les témoins [du test précédent](../results.json).

Exemple sous PowerShell 7 avec Node 24, dans une session de test dédiée.

```powershell
$dir = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:SIC_REPLAY_REFERENCES = Join-Path $dir.FullName 'references.json'
@{ SS18 = @(1..8 | ForEach-Object { @{ actions = 210; source = 'RS-04 SS12-25 cap' } }) } | ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8NoBOM $env:SIC_REPLAY_REFERENCES
$root = 'docs/diagnostics/gsr-algebra'
$env:GSA_ARM = 'A'
$env:NODE_OPTIONS = '--import='+([uri](Resolve-Path "$root/world-01/ablation/preload.mjs").Path).AbsoluteUri+' --import='+([uri](Resolve-Path "$root/sic-01/public.mjs").Path).AbsoluteUri
$env:ABLATION = 'oldPush'
node scripts/check-sic-chronological.mjs SS18 1 (Join-Path $dir.FullName $env:ABLATION) 1 sic
```
