# Lot 06 · Réemploi sur une famille réservée et retrait d’un doublon

**15 décembre 2026.** Le parcours de PORT est conservé. Le transfert du calcul de déplacement échoue au critère fixé. Conserver le spécialiste et la lecture géométrique en observation seule. Le retrait indépendant dans le lecteur de compteurs est vérifié.

## Ce que mesure PORT

Le [protocole](protocol.json) et le [lecteur](transfer.mjs) ont été figés au commit `73a0395bd` avant ouverture des résultats. PORT était réservé depuis le lot 00 et déjà connu de GSR. Aucune famille conditionnelle indépendante fournie depuis le gel du lot 03 n’a été identifiée. L’épreuve entièrement inédite reste ouverte.

Le lecteur suit une silhouette monochrome unique, à partir du dernier déplacement non ambigu. Il observe la direction et le pixel devant la silhouette. À chaque ticket de direction, il réutilise les huit derniers exemples au maximum du niveau courant, l’induction du lot 03 et une projection du lot 05. Le rappel exact reçoit les mêmes exemples. La prévision est calculée avant de rendre le ticket au jeu. Ce journal séparé n’intervient jamais dans la sélection.

**PORT, six niveaux en 116 gestes.** Les empreintes des commandes et des images des deux exécutions sont identiques. Six prévisions sont confirmées, une est contredite, 103 sont suspendues et six transitions de niveau sont exclues de la mesure. Le rappel exact couvre les sept mêmes cas. Aucun déplacement inédit n’est correctement prévu sur les deux niveaux exigés.

- Parmi les abstentions, 69 n’ont pas de silhouette suivie exploitable. Sur les 34 autres, 27 n’ont qu’un exemple antérieur.
- Au ticket 112, niveau 6, deux exemples conduisent à prévoir un déplacement de 16 pixels vers la droite et 4 vers le bas. La silhouette descend de 4 pixels sans décalage horizontal. Les deux méthodes se trompent. L’identité géométrique seule ne permet pas d’attribuer la cause à une règle du jeu.
- Le [test contrôlé](../../../../tests/gsr-algebra-transfer.test.ts) montre séparément une combinaison nouvelle, une ambiguïté et une révision après contradiction. Il ne compte pas comme famille inédite.

## Autres parcours depuis le niveau 1

| Jeu | Niveaux terminés | Gestes | Prévisions de déplacement confirmées | Dont contexte inédit |
| --- | ---: | ---: | ---: | ---: |
| HDL2 | 5 | 202 | 16 | 2 |
| HDL3 | 3 | 130 | 2 | 0 |
| SS01 | 1 | 36 | 7 | 0 |
| RLAI | 6 | 16 | Hors domaine | — |
| RSRV | 6 | 18 | Hors domaine | — |

Sur HDL2, deux exemples antérieurs suffisent à chaque fois pour prévoir un déplacement dans une combinaison de direction et de terrain jamais rencontrée dans la fenêtre de mémoire. Au ticket 85 du parcours, niveau 2, le déplacement observé est de cinq pixels vers le bas. Au ticket 102, niveau 4, il est de cinq pixels vers le haut. Le rappel exact s’abstient dans les deux cas. Trois autres retours HDL2 sont illisibles. HDL2 a servi au développement, ce succès local ne valide donc pas le transfert réservé.

## Retrait et coût

Le [lecteur actif](../../../../src/sic/conditional-choice.ts) calcule une fois le premier effet par offre et par loi. Le classement, la comparaison des continuations, les décisions individuelles et le scénario fixe réutilisent le même tableau dans l’ordre de présentation. Les états suivants sont recalculés. Aucun cache entre observations.

[Référence](reference.json) et [candidat](candidate.json) sur les 12 écrans initiaux de RLAI et RSRV, cinq politiques et cinq répétitions après échauffement. Les 60 classements complets ont la même empreinte.

| Mesure | Référence | Candidat |
| --- | ---: | ---: |
| Évaluations d’effet sur 300 décisions | 273 160 | 261 320 |
| Médiane par décision en ms | 0,2990 | 0,3401 |
| 95ᵉ centile en ms | 1,4442 | 1,5171 |
| Pic mémoire du processus en Kio | 75 548 | 80 796 |

Le nombre d’évaluations baisse de 4,33 %. Les deux plafonds de 125 % sont respectés. Les durées et la mémoire augmentent sur cette mesure locale instrumentée. Aucun gain de vitesse établi. Pour revenir au lecteur antérieur, reprendre le fichier de `7e22181a8`. Le témoin de classement reste dans les tests.

## Reproduction

Les [résultats détaillés](results.jsonl) distinguent les commandes hors domaine, les retours vérifiables et les changements de niveau. Les clics de RLAI et RSRV sont hors du domaine du lecteur de déplacement. Les tests du lot 05 vérifient leurs effets séparément. Les parties suivent le lanceur chronologique avec un seul travailleur et les budgets natifs, depuis le niveau 1. Les images restent locales.

Depuis la racine avec Node 24 et les ressources Python du dépôt préparées, exécuter la première commande de capture sur `73a0395bd`, puis la boucle sur la branche du lot 06, dans le même dossier temporaire neuf.

```powershell
$d = 'docs/diagnostics/gsr-algebra/06'
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:NODE_OPTIONS = "--import=./$d/capture.mjs"
node scripts/check-sic-chronological.mjs PORT 6 "$out/reference-PORT" 1 sic
# Après passage à la version du lot 06
$games = (Get-Content -Raw "$d/protocol.json" | ConvertFrom-Json).campaigns
foreach ($code in $games.PSObject.Properties.Name) {
  node scripts/check-sic-chronological.mjs $code $games.$code "$out/$code" 1 sic
}
Remove-Item Env:NODE_OPTIONS
node "$d/summarize.mjs" $out
node "$d/benchmark.mjs"
node --test tests/gsr-algebra-transfer.test.ts
```

**Avant fusion.** Le contrôle de continuité en réutilisation seule s’arrête sur WA30. Les 31 jeux protégés nécessitent de nouvelles preuves pour cette empreinte.
