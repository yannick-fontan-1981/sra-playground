# RS-07U · Que perd-on en retirant une voix ?

[Chargeur](native.mjs) · [Vérification](verify.mjs) · [Mesures](resultat.json) · [Témoins complets](../rs06s/README.md)

**MIND.** Sur chaque accord, une seule recommandation en faveur du geste commun est retirée à l’entrée de C15. Les deux lois restent en lice. Le lecteur perd ses 18 accords mais choisit toujours le même essai P05. La séquence propose déjà ce geste, et les deux lois prévoient le même remplissage sur le clic retenu dans ces 18 cas. Les six niveaux conservent leurs 93 gestes, effets et empreintes. L’accord sur une action utile ne départage donc pas ces deux lois. Les deux désaccords et les onze absences de proposition positionnelle restent distincts.

**CATL.** Deux formulations du même prédicat comptent pour une seule loi sur 40 des 48 gestes. Les huit autres n’ont qu’une formulation. C15 ne se déclenche sur aucun des 48. Toutes les prédictions attendues doivent néanmoins être disponibles et compatibles avant de soumettre une réponse.

Retirer une seule de ces prédictions lors de la première décision suffit pour suspendre le lecteur. Le lecteur des effets de groupe effectue les mêmes deux premiers clics et obtient les mêmes effets. Au troisième geste il choisit une autre commande. Le L1 épuise son budget de 13 gestes contre huit pour le témoin. **La perte concerne la continuité de la lecture des boutons, sans preuve de gain par consensus.**

Les trois premières observations de la [fixture publique](../../../../tests/fixtures/v6-labeled-sequence-original-public.json.gz) ont les mêmes empreintes que le témoin. Après le premier clic, une marque sur huit se remplit avec la couleur du bouton et une nouvelle séquence apparaît. Les deux scènes suivantes sont illisibles sans les contrôles précédents. Réexaminer les boutons de la première observation retrouve exactement les mêmes exemples et commandes. Cette preuve de rôle peut être transmise sans reprendre la réponse précédente.

Deux parcours depuis L1 sur la base `6ea21faa3`, avec retrait au niveau du lecteur. 572 tests ciblés. Les témoins viennent des traces 06S. Les résultats mesurent les interventions sur ces parcours.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07u'
$out='.sic-iv08/07U'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($case in 'MIND advice 6','CATL prediction 1') {
  $game,$cut,$levels=$case.Split(' ')
  $env:RS_CUT=$cut
  if (!(Test-Path "$out/$cut.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs $game $levels "$out/$cut.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" $out .sic-iv08/06S
```
