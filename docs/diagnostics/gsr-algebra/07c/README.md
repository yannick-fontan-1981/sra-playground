# Lot 07C · Exceptions et choix de procédure

**Conserver le lot 07B comme référence.** Sur les parcours réservés, aucune des deux erreurs de mouvement initiales n’est corrigée. Le lecteur propose 14 bonnes réponses supplémentaires et 4 erreurs à la place d’abstentions. Les exceptions apprises sur PORT lui font aussi abandonner 26 bonnes réponses.

[Protocole](protocol.json) · [Sélecteur](../../../../src/sic/algebra/exceptions.ts) · [Tests](../../../../tests/gsr-algebra-exceptions.test.ts) · [Résultats par geste modifié](results.jsonl) · [Contrôle de SS06](SS06.json)

## Apprentissage

Le lecteur conserve le modèle du [lot 07B](../07b/README.md) et réutilise sa recherche de conditions booléennes. Il apprend successivement à remplacer une réponse, à suspendre une réponse suspecte et à compléter une abstention. Une règle requiert deux gains sur des tickets distincts et aucune substitution erronée dans les exemples retenus. Un résultat inchangé ne fournit aucun gain. Le désaccord des alternatives à égalité entraîne une abstention. L’épuisement du budget conserve le résultat initial.

Les procédures candidates sont fournies. Le [lecteur de grille](reader.mjs) compare l’induction de 06C, le calcul appris en 07, l’immobilité et un pas dans la direction demandée. Cette dernière procédure utilise la distance commune aux mouvements ordinaires récents. Le sélecteur dispose aussi du voisinage 3 × 3 de la destination prévue dans l’image **avant** le geste. Sur [PRSM](clicks.mjs), les quatre vues de 03B et leurs rappels exacts sont disponibles.

Sur les 272 retours d’entraînement de 07B, le lecteur ajoute 19 bonnes réponses et suspend trois erreurs de PORT aux gestes 58, 67 et 71. Les quatre règles d’abstention ont les mêmes trois témoins. Toutes utilisent la différence entre le pixel central et ses quatre voisins. Aucune procédure n’a appris la bonne destination après ces sauts.

## Transfert

Les 444 gestes réservés comprennent 34 clics de contrôle. Sur 366 questions de mouvement, 14 retours illisibles sont exclus. Les colonnes comparent 07B à 07C sur les 352 autres retours.

| Parcours | Bonnes réponses | Erreurs | Abstentions |
|---|---:|---:|---:|
| PORT, niveaux 5 et 6 | 11 → 15 | 1 → 4 | 12 → 5 |
| SS04, niveau 2 | 43 → 44 | 0 → 0 | 9 → 8 |
| SS02, niveaux 1 et 2 | 50 → 31 | 0 → 0 | 13 → 32 |
| SS03, niveaux 1 et 2 | 53 → 53 | 0 → 0 | 12 → 12 |
| SS05, niveaux 1 et 2 | 78 → 78 | 0 → 0 | 15 → 15 |
| SS06, niveaux 1 et 2 | 36 → 38 | 1 → 2 | 18 → 15 |
| **Total** | **271 → 259** | **2 → 6** | **79 → 87** |

SS06 est le nouveau parcours en direct. Les décisions enregistrées avant retour sont reproduites sur 77 gestes. Le moteur confirme 57 liens entre positions successives sans échange ni décalage. Les autres parcours réutilisent les journaux précédents. PORT reste dépourvu de contrôle indépendant des identités. RLAI et RSRV ne déclenchent aucune prévision directionnelle.

Sur PRSM, aucune exception n’est retenue sur les 31 exemples des traces 0 et 2. Sur les 101 autres retours, 07B et 07C donnent 9 succès, 3 erreurs et 89 abstentions. La vue locale de 03B conserve 15 succès et 3 erreurs. Le remplacement réussi d’une réponse par une procédure concurrente est démontré en test contrôlé seulement.

## Contrôles et limites

Le protocole et le premier sélecteur ont été figés à `c3d2c7ea1`. Un test contrôlé a ensuite montré qu’un remplacement faux pouvait rester neutre si la première réponse était déjà fausse. La correction disqualifie ce remplacement. Elle modifie le nombre de candidats examinés mais conserve les mêmes règles de mouvement. Une deuxième session native SS06 retrouve la même empreinte et tous les scores de transfert sont identiques.

**Exploration après les résultats.** Le [contrôle de stabilité](stability.mjs) retire à tour de rôle chacun des cinq jeux pour réapprendre seulement les exceptions. Une modification doit conserver son type et sa valeur dans les cinq variantes. Les 26 abandons injustifiés disparaissent. Le bilan atteint [285 succès, 6 erreurs et 61 abstentions](stability.jsonl). Les quatre nouvelles erreurs persistent sur PORT et SS06. Cette variante reste à éprouver sur de nouveaux parcours.

TypeScript et 220 tests ciblés réussis. Les résultats 03, 03B, 06B, 06C, 07 et 07B sont reproduits à l’identique. Le contrôle de continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible. Aucune décision du joueur ni publication du site n’a été modifiée.

## Reproduction

Avec Node 24 et les ressources Python du dépôt, reprendre les répertoires de journaux des lots 06 à 07B, dont le modèle 07B. Utiliser un nouveau répertoire pour le modèle et le parcours SS06.

```powershell
$d = 'docs/diagnostics/gsr-algebra'
node --test tests/gsr-algebra-exceptions.test.ts
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$folders = @($archives06,$archives06b,$archives06c,$archives07,$archives07b,$out)
node "$d/07c/verify.mjs" @folders --train
$env:GSR_PROCEDURE_MODEL = "$out/model.json"
$env:NODE_OPTIONS = "--import=./$d/06/capture.mjs"
$env:GSR_GRID_TRACKING = 'permanence'
node scripts/check-sic-chronological.mjs SS06 2 "$out/SS06" 1 sic
Remove-Item Env:NODE_OPTIONS,Env:GSR_GRID_TRACKING,Env:GSR_PROCEDURE_MODEL
node "$d/07c/verify.mjs" @folders
node "$d/03b/verify.mjs" --exceptions
node "$d/06b/verify.mjs" $out --permanence SS06
node "$d/07c/verify.mjs" @folders --stability
```
