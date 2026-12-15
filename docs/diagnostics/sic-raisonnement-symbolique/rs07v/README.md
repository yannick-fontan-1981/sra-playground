# RS-07V · Reprendre les commandes après le geste d’un autre lecteur

[Lecteur](../../../../src/sic/labeled-sequence.ts) · [Scènes de transfert](../../../../tests/sic-labeled-handoff.test.ts) · [Reçu du deuxième geste](resultat.json) · [Vérification](verify.mjs)

Le [retrait de U](../rs07u/README.md) empêchait le lecteur de retenir les commandes quand une première prédiction manquait. Une marque remplie portait ensuite la même couleur qu’un bouton. L’identification depuis la nouvelle scène seule devenait ambiguë.

La première lecture des exemples et des boutons reste provisoire. Quand un autre lecteur exécute réellement le clic, le moteur vérifie le bouton visé, la stabilité des commandes et des exemples, le changement de question et le remplissage d’une marque de la couleur correspondante. Seule cette transition autorise la réutilisation des contrôles sur l’observation d’arrivée. Le reçu conserve la provenance et la progression. Il ne fournit aucune réponse à la nouvelle question et ne transmet aucune règle de classification.

## CATL depuis L1

| Parcours | Résultat |
|---|---|
| Prédiction retirée en U | Échec au L1 après 13 gestes |
| Même prédiction retirée en V | Six crédits en 48 gestes |
| V sans retrait | Six crédits en 48 gestes |

Le premier clic de secours est inchangé. Au deuxième, le lecteur réutilise les emplacements et cite les deux observations. Il demande de nouveau toutes les prédictions et choisit cette fois l’autre bouton. Les deux premiers gestes ont des justifications différentes du témoin. Les commandes, effets physiques et empreintes des six niveaux concordent. Le parcours ordinaire garde aussi les mêmes décisions et lecteurs que 06S. **Gain de robustesse sous retrait, aucun crédit supplémentaire sur le parcours ordinaire.**

Les essais natifs sur deux paires de scènes publiques modifiées changent forme, position, couleur et coordonnées de commande. Ils vérifient la reprise après restauration mémoire. Un autre clic, une marque contradictoire, une référence étrangère ou un changement de niveau empêchent le transfert. Ces essais n’établissent pas le transfert à une deuxième famille de jeux.

Typage, 575 tests ciblés et contrôle de continuité sur archives. Aucune nouvelle campagne du catalogue.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07v'
$out='.sic-iv08/07V'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($cut in 'none','prediction') {
  $env:RS_CUT=$cut
  if (!(Test-Path "$out/$cut.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs CATL 6 "$out/$cut.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" $out .sic-iv08/07U .sic-iv08/06S
```
