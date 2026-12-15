# Lot 07B · Entrées et conditions d’application des procédures

**19 prévisions correctes supplémentaires sur grille et six de moins sur les clics de PRSM.** La recherche reste en observation seule. L’erreur de PORT persiste.

[Protocole](protocol.json) et algorithmes figés au commit `deeb15d68` avant transfert. [Sélection](../../../../src/sic/algebra/applicability.ts) · [Résultats et témoins](results.jsonl) · [Contrôle de SS05](SS05.json) · [Tests](../../../../tests/gsr-algebra-applicability.test.ts).

## Ce qui est appris

Le [lot 07](../07/README.md) avait appris la formule C + B − A. On lui fournissait les positions de départ et d’arrivée du dernier mouvement de même commande et de même terrain, puis la position présente. Le [lecteur 07B](reader.mjs) conserve la formule et le suivi de 06C. Il reçoit les huit derniers mouvements disponibles de la cible dans le niveau courant, avant le filtre des sauts et du contexte.

Pour chaque mouvement, cinq repères sont disponibles, le départ, l’arrivée, la position actuelle et deux coins opposés des silhouettes de départ et actuelle. Le lecteur essaie les 60 affectations de trois repères distincts aux arguments. Huit propriétés booléennes sont proposées par le code, dont la commande, le terrain et la discontinuité mesurée par 06C. La recherche peut retenir jusqu’à trois conditions positives ou négatives. Le choix des repères et des tests est appris dans ce vocabulaire fourni.

La recherche hors ligne compare 34 620 possibilités. Le score donne un point par bonne réponse et retire quatre points par erreur. Ce poids est un choix expérimental. À égalité, priorité au plus petit nombre d’erreurs puis de conditions. Il faut deux succès distincts et un score positif. Le lecteur s’abstient si la recherche est interrompue ou si les témoins retenus et les règles à égalité ne permettent pas une réponse unanime.

Sur les 272 cas lisibles d’entraînement (HDL2, HDL3, SS01, PORT niveaux 1 à 4 et SS04 niveau 1), quatre affectations arrivent à égalité avec 193 succès et 10 erreurs chacune. Deux utilisent les positions de départ et actuelle, deux utilisent les coins opposés. L’addition rend les deux derniers arguments interchangeables. Les quatre règles demandent **la même commande et un mouvement passé sans saut détecté**. Aucune n’impose le même pixel de terrain. La détection des sauts reste celle de 06C. Ces règles ne prédisent pas l’apparition d’un prochain saut.

## Transfert du mouvement

Les deux lecteurs voient les mêmes images. Tous les retours lisibles sont comptés, y compris les abstentions. Les 12 retours illisibles sur 309 questions restent séparés. Les totaux du lot 07 portaient sur une autre sélection de triplets.

| Parcours réservé | Retours lisibles | Succès 07 → 07B | Erreurs 07 → 07B | Abstentions 07 → 07B |
|---|---:|---:|---:|---:|
| PORT niveaux 5 et 6 | 24 | 11 → 11 | 1 → 1 | 12 → 12 |
| SS04 niveau 2 | 52 | 41 → 43 | 0 → 0 | 11 → 9 |
| SS02 niveaux 1 et 2 | 63 | 42 → 50 | 0 → 0 | 21 → 13 |
| SS03 niveaux 1 et 2 | 65 | 46 → 53 | 0 → 0 | 19 → 12 |
| SS05 niveaux 1 et 2 | 93 | 76 → 78 | 0 → 0 | 17 → 15 |
| **Total** | **297** | **216 → 235** | **1 → 1** | **80 → 61** |

SS05 est le nouveau parcours exécuté en direct depuis le niveau 1, sur 101 gestes. Les prévisions journalisées avant retour sont reproduites à l’identique. Le moteur confirme 94 liens consécutifs sans échange ni décalage. Au geste 18, niveau 1, les six mouvements précédents correspondent à la même commande mais le terrain diffère. 07 s’abstient. 07B prévoit la position (17, 41), confirmée au retour.

Les autres parcours réutilisent des journaux antérieurs. Les niveaux réservés de PORT et SS04 avaient déjà été examinés au lot 07. PORT ne dispose pas d’un contrôle indépendant des identités. Ces mesures évaluent la prévision sur une trajectoire fixée, sans modifier les commandes du jeu.

**Contrôle des conditions après gel.** En retirant le test de commande sans réapprendre, il reste 14 succès, 15 erreurs et 268 abstentions. En retirant seulement le filtre des sauts passés, il reste 229 succès, 6 erreurs et 62 abstentions. À chaque réponse évaluée, le retrait de tous les témoins cités entraîne l’abstention.

## Jeux à clics

Sur [PRSM](clicks.mjs), le même sélecteur choisit entre les quatre vues du [lot 03B](../03b/README.md). Les traces 0 et 2 fournissent 31 exemples. La vue temporelle seule gagne avec quatre succès et aucune erreur à l’entraînement. Sur les 101 retours des six autres traces, elle donne 9 succès, 3 erreurs et 89 abstentions contre 15, 3 et 83 pour la vue locale. La référence locale reste préférable. Les 34 clics de RLAI et RSRV ne déclenchent aucune prévision directionnelle.

## Reproduction

Avec Node 24, les ressources Python du dépôt et les répertoires de captures des lots 06, 06B, 06C et 07 (dont le modèle de points), utiliser un répertoire neuf.

```powershell
$d = 'docs/diagnostics/gsr-algebra'
node --test tests/gsr-algebra-applicability.test.ts
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
node "$d/07b/verify.mjs" $archives06 $archives06b $archives06c $archives07 $out --train
$env:GSR_PROCEDURE_MODEL = "$out/model.json"
$env:NODE_OPTIONS = "--import=./$d/06/capture.mjs"
$env:GSR_GRID_TRACKING = 'permanence'
node scripts/check-sic-chronological.mjs SS05 2 "$out/SS05" 1 sic
Remove-Item Env:NODE_OPTIONS,Env:GSR_GRID_TRACKING,Env:GSR_PROCEDURE_MODEL
node "$d/07b/verify.mjs" $archives06 $archives06b $archives06c $archives07 $out
node "$d/03b/verify.mjs" --applicability
node "$d/06b/verify.mjs" $out --permanence SS05
```

TypeScript et 215 tests ciblés réussis. Résultats des lots 03, 03B, 06B, 06C et 07 reproduits à l’identique. La continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible. Aucun changement de l’arbitrage ou du site.
