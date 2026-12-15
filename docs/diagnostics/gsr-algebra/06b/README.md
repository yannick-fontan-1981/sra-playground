# Lot 06B · Reconnaissance et suivi sur grille

**Décision du 15 décembre 2026.** Conserver le suivi en observation seule. Il retrouve davantage d’objets dans les quatre jeux contrôlés indépendamment. La prévision du mouvement reste trop fragile sur PORT et SS01 pour intervenir dans l’arbitrage.

[Protocole](protocol.json) et [suivi](../../../../src/sic/algebra/grid-tracking.ts) figés à `c9ea48b35` avant évaluation sur SS02 et PORT. [Comparateur](verify.mjs) · [Résultats détaillés](results.jsonl) · [Tests](../../../../tests/gsr-algebra-grid-tracking.test.ts) · [Référence du lot 06](../06/README.md).

## Méthode

Le lecteur réutilise les composantes et les rotations de Logos. Quand une marque colorée complète une forme symétrique et ne peut appartenir à deux corps, le contour complet sert de repère. Une rotation sur place peut alors déplacer la marque sans déplacer l’objet. Pour des silhouettes identiques, le calcul d’affectation de SIC minimise le déplacement total. Seules les paires présentes dans toutes les solutions minimales sont retenues. Le suivi privilégie la cible déjà en mouvement ou une marque entraînée dans sa silhouette. Il suspend une association ambiguë.

La couleur est relative à la scène. Aucun nom de jeu ni trajet ne choisit la règle. Les identités sont locales au flux observé. Une disparition, une multiplicité incompatible ou une nouvelle époque ne permet pas de reporter automatiquement l’identité précédente. La prévision attendue ne sert jamais à choisir l’objet observé. Les règles, la mémoire de huit exemples et les budgets de jeu du lot 06 restent inchangés.

## Comparaison à tickets identiques

Les nombres indiquent le passage du lot 06 au lot 06B. Un lien associe deux mesures visuelles. Pour valider un lien, le banc rejoue ensuite la commande dans le moteur, exige les mêmes images et vérifie l’identité et le déplacement en pixels. Sur HDL, le contrôle porte sur les acteurs et les charges. Sur SS, il porte sur le personnage sélectionné. Les états des jeux restent dans le comparateur.

| Jeu | Niveaux terminés | Gestes | Liens visuels | Liens vérifiés | Prévisions correctes | Prévisions fausses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| HDL2 | 5 | 202 | 58 → 86 | 58 → 86 | 16 → 48 | 0 → 0 |
| HDL3 | 3 | 130 | 16 → 57 | 15 → 56 | 2 → 29 | 0 → 0 |
| SS01 | 1 | 36 | 9 → 20 | 9 → 20 | 7 → 13 | 0 → 1 |
| SS02 | 2 | 67 | 35 → 63 | 11 → 63 | 2 → 48 | 8 → 0 |
| PORT | 6 | 116 | 40 → 76 | Non évalués | 6 → 18 | 1 → 6 |

- **Identité.** Sur les quatre jeux avec contrôle indépendant, 225 liens vérifiés contre 93 auparavant. Un lien HDL3 reste sans étiquette. Aucun échange d’identité observé parmi les cas contrôlables. Sur SS02, les 24 décalages antérieurs entre le repère visuel et le personnage disparaissent. Sept déplacements sont prévus correctement dans une combinaison de direction et de terrain absente des exemples récents.
- **Erreurs et pertes.** Sur SS01 au geste 13, la cible tourne sans avancer malgré une prévision de trois pixels vers le haut. Sur HDL2, sept liens de la référence sont perdus. Les retours illisibles après prévision passent de trois à six sur HDL2 et de zéro à huit sur HDL3.
- **PORT.** Sur les 69 abstentions initiales sans cible, 41 donnent maintenant un lien visuel. Six liens antérieurs sont perdus. Les cas sans cible passent de 69 à 33. Aucune vérité indépendante d’identité n’est disponible pour ce jeu. Les six contradictions concernent toutes un décalage important dans la prévision ou le retour. La silhouette seule ne distingue pas un changement de repère d’un déplacement discontinu. Aucun mouvement inédit confirmé. Le spécialiste conserve ses six niveaux en 116 gestes avec la même empreinte de parcours.
- **Contrôles.** RLAI et RSRV restent hors du domaine des directions sur leurs 34 clics. Aucun suivi déclenché. Les 400 configurations à trois objets du test d’affectation sont comparées à l’énumération exhaustive.

Les nouvelles sessions natives commencent au niveau 1 sur SS02, PORT et HDL2. Le contrôle en direct du premier niveau de HDL2 retrouve les 48 gestes et 22 liens vérifiés. Il est exclu des totaux pour éviter un double compte. Les autres mesures reprennent les tickets publics du lot 06. SS02 sert de transfert complémentaire dans une série connue. Cette mesure ne clôt pas l’épreuve d’une famille entièrement inédite.

## Reproduction

Avec Node 24 et les ressources Python du dépôt préparées, utiliser les journaux locaux du lot 06 ou les régénérer selon son protocole. Le répertoire des nouvelles captures doit être vide. Chaque comparaison contrôle le journal produit avant les retours, puis rejoue les deux lecteurs sur les mêmes images.

```powershell
$d = 'docs/diagnostics/gsr-algebra'
node --test tests/gsr-algebra-grid-tracking.test.ts tests/gsr-algebra-transfer.test.ts
node "$d/06b/verify.mjs" $archives06 HDL2 HDL3 SS01 RLAI RSRV
$out = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:NODE_OPTIONS = "--import=./$d/06/capture.mjs"
$env:GSR_GRID_TRACKING = '1'
foreach ($code in 'SS02','PORT','HDL2') {
  $target = @{ SS02=2; PORT=6; HDL2=1 }[$code]
  node scripts/check-sic-chronological.mjs $code $target "$out/$code" 1 sic
}
Remove-Item Env:NODE_OPTIONS,Env:GSR_GRID_TRACKING
node "$d/06b/verify.mjs" $out SS02 PORT HDL2
```

La capture de développement est le seul point de branchement. Aucun changement de décision en production. Le contrôle global de continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible.
