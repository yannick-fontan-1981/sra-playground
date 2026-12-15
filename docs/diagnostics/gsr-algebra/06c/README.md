# Lot 06C · Permanence des objets sur grille

**Observation seule.** Les moteurs confirment 16 reprises d’identité après une absence. Sur les huit jeux, le lecteur confirme 245 prévisions de mouvement contre 198 au lot 06B. Les contradictions passent de 7 à 5, les retours illisibles après prévision de 16 à 20. Ces chiffres mesurent le suivi sur des parties identiques. Le lecteur ne choisit aucun geste.

[Protocole](protocol.json) et [lecteur](../../../../src/sic/algebra/grid-permanence.ts) figés à `93dc03536` avant évaluation sur SS02, SS03 et PORT. [Référence 06B](../06b/README.md) · [Comparateur](../06b/verify.mjs) · [Données](results.jsonl) · [Tests](../../../../tests/gsr-algebra-permanence.test.ts).

## Méthode

- Les affectations de 06B restent prioritaires. Une silhouette unique peut rester en mémoire pendant deux observations manquantes. Aucune position ni aucun exemple de mouvement ne sont créés pendant le trou. La reprise exige une correspondance unique dans les deux sens. Une signature dédoublée, une rupture de session ou un changement de niveau coupe la continuité.
- Une transformation peut conserver l’identité si le centre et la silhouette normalisée restent compatibles. Le lecteur réutilise aussi le voisinage 3 × 3 de SIC pour certains changements de contour à dimensions et couleur constantes. Les tests contrôlés couvrent rotation, changement d’échelle et recoloration, immédiatement et après deux absences. **Aucun cas de transformation détecté sur les parties réelles.**
- Sur les huit derniers exemples, les diagonales et les déplacements plus longs que le plus petit pas axial observé sont isolés. Pour un départ et une commande déjà associés à un tel écart, le lecteur consulte les exemples locaux, contre-exemples inclus. Une première surprise reste comptée. Une interaction ACTION5 peut conserver le suivi sans alimenter la règle directionnelle.
- Le lecteur reçoit les images publiques. Après la prévision, le comparateur rejoue le moteur et contrôle séparément l’identité du personnage ou de la charge lorsque le jeu le permet. Une reprise ne vaut jamais confirmation du déplacement pendant l’absence.

## Mesures sur 659 gestes distincts dans les parcours retenus

| Jeu | Niveaux depuis le premier | Gestes | Reprises vérifiées | Écarts signalés | Confirmées 06B → 06C | Contredites 06B → 06C | Illisibles 06B → 06C |
|---|---:|---:|---:|---:|---:|---:|---:|
| HDL2 | 5 | 202 | 8 | 3 | 48 → 54 | 0 → 0 | 6 → 10 |
| HDL3 | 3 | 130 | 4 | 0 | 29 → 32 | 0 → 0 | 8 → 7 |
| SS01 | 1 | 36 | 2 | 2 | 13 → 20 | 1 → 1 | 0 → 1 |
| SS02 | 2 | 67 | 0 | 0 | 48 → 48 | 0 → 0 | 0 → 0 |
| SS03 | 2 | 74 | 2 | 0 | 42 → 53 | 0 → 0 | 1 → 1 |
| PORT | 6 | 116 | Non vérifiables | 14 | 18 → 38 | 6 → 4 | 1 → 1 |
| RLAI et RSRV | 6 chacun | 34 | Hors domaine | 0 | 0 → 0 | 0 → 0 | 0 → 0 |

Sur les cinq jeux avec contrôle indépendant, 306 liens entre observations consécutives sont vérifiés contre 280 en 06B. Aucun échange ni décalage détecté sur les liens contrôlés. Un lien de HDL3 reste sans étiquette. Les 16 reprises après absence sont comptées séparément. Sur PORT, les 14 écarts signalent une discontinuité possible. L’identité ne peut pas être contrôlée indépendamment. Les 34 clics de RLAI et RSRV ne déclenchent aucun suivi.

SS03, PORT et HDL2 ont été exécutés en direct depuis le niveau 1. Le contrôle HDL2 sur le seul premier niveau (48 gestes) est exclu des totaux car déjà inclus dans les cinq niveaux. Il perd deux liens vérifiés (22 → 20) et deux confirmations (13 → 11). Les autres mesures réutilisent les archives publiques des lots 06 et 06B. Toutes les empreintes communes à 06B sont inchangées. SS03 est un nouveau parcours dans une famille connue.

## Reproduction

Avec Node 24, les ressources Python du dépôt et les journaux locaux des [lots 06](../06/README.md) et [06B](../06b/README.md) dans `$archives06` et `$archives06b`, utiliser un répertoire neuf pour les captures. Le comparateur vérifie aussi l’accord des prévisions enregistrées en direct avec la relecture.

```powershell
$d = 'docs/diagnostics/gsr-algebra'
node --test tests/gsr-algebra-permanence.test.ts tests/gsr-algebra-grid-tracking.test.ts tests/gsr-algebra-transfer.test.ts
node "$d/06b/verify.mjs" $archives06 --permanence HDL2 HDL3 SS01 RLAI RSRV
node "$d/06b/verify.mjs" $archives06b --permanence SS02
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:NODE_OPTIONS = "--import=./$d/06/capture.mjs"
$env:GSR_GRID_TRACKING = 'permanence'
foreach ($code in 'SS03','PORT','HDL2') {
  $target = @{ SS03=2; PORT=6; HDL2=1 }[$code]
  node scripts/check-sic-chronological.mjs $code $target "$out/$code" 1 sic
}
Remove-Item Env:NODE_OPTIONS,Env:GSR_GRID_TRACKING
node "$d/06b/verify.mjs" $out --permanence SS03 PORT HDL2
```

TypeScript et 206 tests ciblés réussis. Les résultats 06B sont reproduits à l’identique. Le contrôle global de continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible. Aucune intégration au moteur de décision.
