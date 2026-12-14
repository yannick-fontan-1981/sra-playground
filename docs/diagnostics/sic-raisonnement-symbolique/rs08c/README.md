# RS-08C · Conserver le résultat d’un geste choisi par un autre lecteur

[Retrait de départ](../rs08b/README.md) · [Moteur](../../../../src/sic/inventory-access.ts) · [Vérification](verify.mjs) · [Mesures](resultat.json)

**Rôle réutilisé.** L’inventaire, la position et la réserve sont observables par plusieurs stratégies. Au L3 de KEYD, l’acteur détient l’objet compatible avec la porte voisine. Le mouvement envisagé dépend du lien C26. Au retrait de cette prémisse au geste 60, le lecteur de déplacement couplé choisit la même commande. L’acteur passe de la case 10 à la case 7, l’emplacement se vide et la réserve passe de 13 à 12.

Le lecteur d’inventaire examine désormais le résultat public. Il faut une observation de départ à jour, une seule transition possible pour la commande effectivement émise, le même contexte, une position, un contenu et une réserve vérifiés. Un autre lecteur peut réaliser l’étape attendue. S’il réalise une autre étape reconnue, on conserve la position établie et on recalcule la suite. Un retour ambigu ou contradictoire ne fait pas avancer le plan. Les propositions suivantes doivent apporter leurs propres preuves.

## Retrait contrôlé depuis L1

| État | Geste 60 | Geste 61 | Résultat |
|---|---|---|---|
| Avant, sous retrait | Déplacement par une autre stratégie | Position et réserve périmées | Écart de commande au 62, arrêt au L3 |
| Avec la reprise seule | Même commande | Inventaire repris avec les références des deux observations | L3 crédité en 70 gestes |
| Avec la reprise et la correction des marches | Même commande | Même reprise, C26 à nouveau vérifiée au geste 66 | L3 crédité en 70 gestes |

Le parcours sous retrait et le témoin ont la même empreinte de commandes et d’images sur les trois niveaux. Seul le geste 60 change de lecteur. Le retrait n’est appliqué qu’à cette observation. La reprise empêche une perte de crédit provoquée. Le témoin intact possédait déjà les crédits.

## Pourquoi le parcours complet s’arrêtait au geste 152

La première exécution avec la reprise seule a épuisé le plafond de 17 s au L6. Le défaut de comparaison est reproductible dans les [deux tests de marche](../../../../tests/sic-inventory-prefix.test.ts). Le moteur enregistre les déplacements à la clôture d’une série. Dès le deuxième pas, le contrôle de retour comparait la réserve au dernier état enregistré, encore celui du départ. Dans les deux scènes transformées il refusait un pas correct et pouvait accepter une réserve inchangée au deuxième pas.

Le contrôle de retour utilise maintenant la position précédente déjà revérifiée dans la vue courante. Tous les inventaires peuvent engager les marches connues jusqu’à la prochaine interaction, dans la limite de 16 gestes et du budget restant. Chaque commande doit rester disponible. L’acteur, la réserve et l’inventaire restent contrôlés à chaque pas. La préparation s’arrête avant la prise, la dépose, la recharge, la porte ou la sortie. Les [tests de reprise](../../../../tests/sic-inventory-handoff.test.ts) varient les dimensions, l’orientation, le déplacement, la teinte et la commande. Ils contrôlent notamment le détour, la commande ambiguë, la preuve périmée et le contenu contraire.

| Niveau | Gestes | Reprises de 06M | Reprises de 08C | Temps actif local | Plafond |
|---|---:|---:|---:|---:|---:|
| 1 | 34 | 23 | 23 | 15,084 s | 27 s |
| 2 | 6 | 6 | 6 | 3,729 s | 10 s |
| 3 | 30 | 30 | 16 | 10,688 s | 23 s |
| 4 | 26 | 26 | 11 | 8,501 s | 18 s |
| 5 | 26 | 26 | 13 | 9,786 s | 18 s |
| 6 | 31 | 24 | 21 | 14,838 s | 17 s |

**153 gestes et 6 crédits.** Les 11 franchissements du lecteur sont reliés à C26. Même trace physique, mêmes lecteurs, stratégies et situations que 06M. Les gestes 42, 72 et 98 reprennent la proposition de début de marche avec trois références au lieu de quatre. Les observations intermédiaires sont vérifiées dans la série. Les appels à `resume` passent de 135 à 90. Le temps actif total est de 62,626 s ici contre 59,925 s pour la référence historique sur une autre exécution. Aucun gain de temps global établi.

Les 1 084 tests ciblés et le typage passent. Le contrôle de continuité relit les 182 niveaux archivés. KEYD est contrôlé séparément avec les commandes, effets, reprises, séries et empreintes. Une première tentative de mesure sous retrait a été interrompue au geste 41 par une variable absente du chargeur de diagnostic. Elle est exclue des comparaisons.

## Reproduire la comparaison finale

Les deux mesures utilisent les références archivées de 06M, le lien issu de 06U et le [chargeur](native.mjs). Utiliser une destination vide pour une nouvelle mesure. Les journaux sont écrits à mesure que les commandes sont exécutées.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs08c'
$out='.sic-iv08/08C'
New-Item -ItemType Directory -Force $out | Out-Null
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_FIRST='.sic-iv08/06U/KEYD-updated.jsonl.audit'
foreach ($case in 'full 6','shared 3') {
  $name,$target=$case.Split(' ')
  $env:RS_CUT_TRACE=if ($name -eq 'shared') {"$out/KEYD-shared.audit"} else {''}
  $dest="$out/KEYD-$name.jsonl"
  $env:RS_QUESTIONS="$dest.audit"
  if (!(Test-Path $dest)) {
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs KEYD $target $dest 1 sic active
  }
}
node "$dir/verify.mjs" .sic-iv08
```
