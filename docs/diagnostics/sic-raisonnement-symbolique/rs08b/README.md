# RS-08B · Un passage présumé, un changement visible et un passage vérifié

[Deux retraits](cut.mjs) · [Témoin enrichi](native.mjs) · [Vérification](verify.mjs) · [Mesures](resultat.json) · [Provenances antérieures](../rs06u/README.md)

Une fermeture et une commande disponible ne suffisent pas. C26 s’ouvre si un indice associe cette commande à cet obstacle précis. Le premier lecteur mesure un clic dans une case fermée sur un trajet proposé. L’autre rapproche un objet détenu, une porte de forme compatible et le déplacement permettant d’y entrer. Les questions `praticable` et `impraticable` restent ouvertes avant le geste.

## Retirer uniquement le lien

Les deux expériences partent de L1 sur la base `053ff9794`. Le retrait vise le triplet `indiceLien` de la première question jouée dans chaque relevé de 06U. La source inclut l’empreinte de l’image. Les commandes, les autres indices et les autres lecteurs restent disponibles.

| Jeu | Intervention | Retour de l’arbitre |
|---|---|---|
| TRCP | Geste 55 du parcours, L3. Retirer le lien entre le clic (24,45) et la case (22,43). | Le même lecteur essaie (36,25). Trois niveaux en 91 gestes dans les deux cas. |
| KEYD | Geste 60 du parcours, L3. Retirer le lien entre ACTION1 et la porte 7. | Un autre lecteur exécute ACTION1 puis ACTION2. Le premier écart de commande et de retour se produit au geste 62. |

Sur KEYD, le passage a bien eu lieu. L’empreinte de la vue suivante correspond au témoin. Le lecteur d’inventaire attend encore l’acteur sur l’ancienne case et un compteur à 13 alors que la vue indique 12. Le lecteur de déplacement couplé reprend la main puis l’exploration continue jusqu’au plafond. Le témoin atteint le L3 en 70 gestes cumulés. Les trois essais de diagnostic sous retrait s’arrêtent au plafond de 23 s du L3, après 73, 71 et 72 gestes cumulés. Le dernier conserve la trace détaillée. Ces échecs mesurent une perte de suivi dans le relais. Ils ne démontrent pas qu’un agent sans C26 serait incapable de franchir la porte.

## Remplacement du choix direct de TRCP

Le [lecteur de secours](../../../../src/sic/fallback-projections.ts) et le [lecteur spécialisé](../../../../src/sic/paired-channels.ts) choisissent maintenant la première case fermée dont le clic est justifié par C26. Ils partagent aussi le contrôle de retour. Chaque lecteur conserve son choix du pixel central sur les cases de largeur paire pour préserver les gestes historiques. La détection des trajets et des mélanges subsiste.

Le parcours depuis L1 conserve les six crédits, les 240 gestes, les retours, les reprises et les empreintes de 06M. Les 54 premières propositions disposent désormais elles aussi de C26. Le contrôle vérifie les trois prémisses de chaque question et le pixel réellement choisi.

| Parcours | Questions aux gestes exécutés | Case recolorée et reliée visuellement à une source | Toutes les sorties atteintes dans la vue suivante | Changement de niveau sans mesure locale |
|---|---:|---:|---:|---:|
| L1 et L2 | 54 | 52 | 4 | 2 |
| L3 à L6 | 186 | 182 | 15 | 4 |
| Ensemble | 240 | 234 | 19 | 6 |

Dans les 234 vues comparables, le contrôle suit les cases voisines portant la couleur de la source, celle de son partenaire ou le résultat du mélange. Dans 19 de ces vues la composante rejoint aussi toutes les sorties et celles-ci ont pris la couleur prévue. Les autres gestes préparent le chemin. Les changements de niveau restent à part. Typage et 1 080 tests ciblés réussis. Relecture des 182 niveaux de continuité archivés.

Les [deux essais de transfert](../../../../tests/sic-channel-opening.test.ts) varient l’orientation, la géométrie, les coordonnées, les couleurs et les points de clic. Ils refusent une commande hors de sa case et une fin de trajet sans réponse à la sortie. Une continuité de couleur reste un indice visuel. Elle ne prouve pas que le jeu simule un déplacement interne.

## Reproduction

Conserver les références locales de 06M et les sources de 06U. Exécuter les retraits sur la base indiquée avec le chargeur de ce dossier, puis le témoin TRCP après raccordement. Les traces de retrait s’écrivent à mesure que les commandes sont exécutées pour conserver les premiers écarts en cas d’arrêt au plafond.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs08b'
$out='.sic-iv08/08B'
New-Item -ItemType Directory -Force $out | Out-Null
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($case in 'KEYD KEYD-updated actor','TRCP TRCP cut') {
  $game,$ref,$name=$case.Split(' ')
  $env:RS_FIRST=".sic-iv08/06U/$ref.jsonl.audit"
  $env:RS_CUT_TRACE="$out/$game-$name.audit"
  if (!(Test-Path "$out/$game-$name.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/cut.mjs" scripts/check-sic-chronological.mjs $game 3 "$out/$game-$name.jsonl" 1 sic active
  }
}
$env:RS_CUT_TRACE=''
$env:RS_QUESTIONS="$out/TRCP.jsonl.audit"
if (!(Test-Path "$out/TRCP.jsonl")) {
  node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs TRCP 6 "$out/TRCP.jsonl" 1 sic active
}
node "$dir/verify.mjs" .sic-iv08
```
