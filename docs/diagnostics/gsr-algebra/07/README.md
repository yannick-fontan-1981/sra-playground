# Lot 07 · Réécriture et apprentissage des procédures

**Le lecteur a appris à reporter un déplacement sur une nouvelle position.** Il réussit 198 des 207 prévisions évaluables sur des triplets absents de l’entraînement. Sur les sept cas où 06C s’abstenait, il apporte six bonnes réponses et une erreur. Il reste en observation seule.

[Protocole](protocol.json) et algorithmes figés à `058627f18` avant transfert. [Comparaison détaillée](results.jsonl) · [Contrôle de SS04](SS04.json) · [Tests](../../../../tests/gsr-algebra-procedures.test.ts) · [Référence 06C](../06c/README.md).

## Une répétition mesurée, puis éliminée

Sur HDL2, HDL3 et SS01, 211 prévisions relisaient chacune deux fois le même historique, soit 938 lignes examinées en double. Le [plan typé](../../../../src/sic/algebra/procedures.ts) donne à la recherche exacte et à l’induction un seul rappel lorsque la question est identique. L’index du lot 02 est immuable pendant la prévision. Aucun résultat ne survit à celle-ci. Si le rappel exact filtre les mesures, la réponse ou leur lisibilité, l’induction relit le domaine entier afin de conserver les contre-exemples.

Sur **758 questions**, dont 228 sur les clics de PRSM, le nombre d’appels passe de 1 516 à 758 et celui des lignes examinées de 6 782 à 3 391. Les résultats complets sont identiques, y compris modèles, témoins, conflits, limites et abstentions. Les 34 clics de RLAI et RSRV ne déclenchent aucune prévision directionnelle.

Le [chronométrage](bench.mjs) isole la prévision sur les 211 questions de développement avec Node 24.22.3, deux tours de chauffe et cinq tours mesurés en ordre alterné. Les trois exécutions donnent les résultats suivants en microsecondes.

| Exécution | Médiane avant → après | 95e centile avant → après |
|---|---:|---:|
| 1 | 271 → 294 | 685 → 1 034 |
| 2 | 295 → 324 | 930 → 990 |
| 3 | 258 → 263 | 855 → 816 |

Les lectures diminuent mais le temps médian augmente sur les trois essais. Le premier 95e centile dépasse le facteur 1,25 du lot 06. L’indexation et l’induction restent à effectuer. Aucun gain de temps établi.

## Une procédure apprise sur les positions

Le [lecteur](reader.mjs) réutilise le suivi, le choix du contexte et la fenêtre de huit exemples de 06C. Il fournit le départ A et l’arrivée B du dernier mouvement retenu dans le même contexte, puis la position actuelle C. Cette sélection des entrées est programmée. La suite des opérations est recherchée.

Le [synthétiseur](../../../../src/sic/algebra/point-procedures.ts) énumère les 237 arbres de zéro à deux opérations possibles avec les trois entrées et les primitives d’addition et de soustraction de SIC. Il minimise les erreurs puis la taille. Il conserve les sources et les exceptions. Il s’abstient si le budget interrompt la recherche ou si les meilleures solutions divergent à l’application.

Sur 119 exemples lisibles de HDL2, HDL3 et SS01, huit arbres ont la même erreur au geste 121 de HDL3, niveau 3. Tous ont pour coefficients (−1, 1, 1). Ces expressions sont linéaires et les coordonnées bornées garantissent des calculs entiers exacts. Une seule évaluation de **C + B − A** suffit. Le modèle est figé avant transfert et son empreinte vérifiée à la relecture.

## Transfert sans réapprentissage

Sur 219 occasions, sept retours sont illisibles et cinq triplets ont déjà été vus en entraînement. Les 207 cas restants sont tous évalués, y compris les erreurs. Une même combinaison peut revenir pendant le transfert.

| Jeu | Niveaux | Gestes | Cas retenus | Succès 06C → 07 | Erreurs 06C → 07 | Abstentions 06C → 07 |
|---|---:|---:|---:|---:|---:|---:|
| SS02 | 2 | 67 | 41 | 40 → 41 | 0 → 0 | 1 → 0 |
| SS03 | 2 | 74 | 45 | 45 → 45 | 0 → 0 | 0 → 0 |
| PORT | 6 | 116 | 48 | 38 → 43 | 4 → 5 | 6 → 0 |
| SS04 | 2 | 105 | 73 | 69 → 69 | 4 → 4 | 0 → 0 |

- Sur SS02 au geste 42, niveau 2, le lecteur a vu (14, 23) devenir (17, 23). Il prévoit (20, 23) depuis (17, 23), résultat confirmé là où 06C s’abstenait. Sur 193 des 198 succès, aucune des trois positions fournies n’était la réponse.
- Sur PORT au geste 71, niveau 4, le lecteur prévoit (43, 23) et observe (43, 31). C’est l’unique erreur ajoutée. L’identité sur PORT reste sans contrôle indépendant. Les huit autres erreurs sont communes à 06C et 07.
- SS04 a été exécuté en direct depuis le niveau 1, avec prévision avant retour. Le moteur reproduit les images et confirme 99 liens consécutifs et une reprise. Les autres jeux réutilisent les parcours archivés. SS04 est une nouvelle grille dans une famille connue. Cette expérience porte sur la position suivante et ne démontre ni la résolution autonome du jeu ni le transfert à une famille entièrement nouvelle.

## Reproduction

Avec Node 24, les ressources Python du dépôt et les journaux des lots [06](../06/README.md), [06B](../06b/README.md) et [06C](../06c/README.md) dans les trois répertoires indiqués, utiliser un répertoire neuf pour le modèle et le journal de SS04.

```powershell
$d = 'docs/diagnostics/gsr-algebra'
node --test tests/gsr-algebra-procedures.test.ts
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:GSR_PROCEDURE_MODEL = "$out/model.json"
node "$d/07/verify.mjs" $archives06
$env:NODE_OPTIONS = "--import=./$d/06/capture.mjs"
$env:GSR_GRID_TRACKING = 'permanence'
node scripts/check-sic-chronological.mjs SS04 2 "$out/SS04" 1 sic
Remove-Item Env:NODE_OPTIONS,Env:GSR_GRID_TRACKING,Env:GSR_PROCEDURE_MODEL
node "$d/07/verify.mjs" $archives06 $archives06b $archives06c $out
node "$d/03/verify.mjs" --compare-recalls
node "$d/06b/verify.mjs" $out --permanence SS04
node "$d/07/bench.mjs" $archives06
```

TypeScript et 211 tests ciblés réussis. Les résultats des lots 03, 03B, 06B et 06C sont reproduits à l’identique. Le contrôle de continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible. Aucun changement de l’arbitrage ni du site.
