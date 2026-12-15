# RS-07G · Reprendre une sélection faite par une autre stratégie

[Lecteur](../../../../src/sic/legend-recolor.ts) · [Tests](../../../../tests/sic-legend-recolor-card.test.ts) · [Résultat](resultat.json) · [Contrôle](verify.mjs)

## HOLE L1

| Situation | Gestes | Résultat |
|---|---:|---|
| Moteur normal | 5 | Empreinte de U conservée. |
| Préparation du lecteur suspendue dans [F](../rs07f/README.md) | 6 | La sélection du geste 4 est répétée au geste 5, sans effet. |
| Même suspension, reprise de la sélection | 5 | La stratégie de repli sélectionne au geste 4. Le lecteur peint au geste 5 et obtient le crédit. |

Dans les deux nouveaux parcours, les commandes et les retours publics sont identiques. Le dernier geste a trois références de preuve avec relais et quatre dans le parcours normal. Le lecteur n’avait pas encore sa propre scène au premier geste de repli. Les deux historiques ne sont donc pas interchangeables.

La sélection au geste 4 change la valeur active de 9 à 10. La stratégie qui a préparé la couleur est `sic_match_visible_example`. La stratégie qui la réutilise est `sic_legend_recolor`. Les deux partagent un lecteur de scène. Le gain concerne le chemin de repli. La généralisation entre lecteurs de scènes différents reste à établir.

## Conditions de reprise

Le lecteur écoute les retours publics validés du moteur. Il doit déjà connaître la scène et retrouver sa dernière observation juste avant le clic. Le clic atteint la bonne case de couleur. La sélection change, les couleurs et la légende sont préservées et seuls les contours des deux cases concernées changent. L’observation obtenue devient la référence d’une sélection immédiatement exploitable. Le changement de niveau, une preuve ancienne, un autre clic ou une altération extérieure ne l’autorisent pas.

La question **C09** porte sur la possibilité d’utiliser ce nouvel accès. Le test du lecteur vérifie qu’elle apparaît avant de peindre, y compris sur une scène inversée. Le vérificateur rapproche la sélection observée dans la variante, la question du parcours normal sur la même image et la commande réellement exécutée. Aucun nom de jeu ou de stratégie productrice n’est un critère de reconnaissance.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07g'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($mode in 'normal','cut') {
  $file=".sic-iv08/07G/$mode.jsonl"
  $env:RS_CUT="$file.audit"
  $env:RS_ACCESS_PATH="$file.events"
  if (!(Test-Path $file)) {
    node --max-semi-space-size=64 --import "./$lot/$mode.mjs" scripts/check-sic-chronological.mjs HOLE 1 $file 1 sic active
  }
}
node "$lot/verify.mjs" .sic-iv08
```

Les 86 tests ciblés et la vérification de types passent. Les essais sont limités au premier niveau et aux contrôles du lecteur. Aucune mesure nouvelle des 111 jeux.
