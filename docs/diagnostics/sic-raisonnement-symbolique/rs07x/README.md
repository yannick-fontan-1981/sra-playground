# RS-07X · Quand l’accord limite les corrections possibles

[Calcul commun](../../../../src/sic/inner-voice-rivals.ts) · [Regroupement](../../../../src/sic/repair-recommendations.ts) · [Parcours](native.mjs) · [Interventions](cut.mjs) · [Résultats](resultat.json)

Deux explications peuvent recommander le même changement depuis des cases différentes. Le lecteur regroupe les propositions identiques qui reposent aussi sur les mêmes cases, valeurs observées et valeurs prévues. Cela caractérise l’appui disponible sur cette scène. L’équivalence générale des lois et l’indépendance statistique ne sont pas déduites.

Le calcul partagé avec les recommandations d’Inner Voice laisse une paire de propositions distinctes ouvrir C15. Les gestes retenus doivent rester acceptables pour tous les modèles présents. Le classement des grilles peut conserver plusieurs opérations. Une commande unique reste nécessaire pour les lecteurs qui la demandent.

## Depuis L1

- SYME retrouve six niveaux en 78 gestes. Les 42 corrections à trois modèles ont à chaque fois les mêmes propositions et les mêmes témoins. Une seule justification locale. Les 36 autres ont d’emblée un seul modèle.
- DNOI retrouve six niveaux en 59 gestes. 27 accords reposent sur des ensembles de témoins différents, dont quatre sur des pas projetés puis exécutés. Dans 22 cas, plusieurs corrections restent possibles. Les gestes 1, 2 et 59 ont une intersection plus petite que la réunion des propositions.
- Les 137 corrections gardent les commandes, effets, séries et empreintes de 07K. Le chargeur compare aussi les intersections à l’ancien calcul, avant le choix.

## DNOI L6, geste 59

Les cinq modèles partagent une seule correction. Le premier en propose 17. Deux interventions distinctes sur cette observation conservent les 58 gestes précédents.

| Calcul proposé au lecteur de correction | Fin du parcours |
|---|---|
| Intersection commune | Crédit au geste 59 |
| Propositions du premier modèle seul | Deux clics sur une autre case, puis crédit au geste 61 |
| Réponse du lecteur suspendue | Le lecteur des correspondances reprend la même commande et obtient le crédit au geste 59 |

L’accord évite deux gestes face au premier modèle isolé. L’intersection directe antérieure et le second lecteur font aussi bien. Il n’y a donc aucune économie attribuable au remplacement lui-même. Typage, 641 tests ciblés et continuité sur archives. Aucun nouveau passage sur les 111 jeux.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07x'
$out='.sic-iv08/07X'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($case in 'SYME SYME native','DNOI DNOI native','DNOI first cut','DNOI silence cut') {
  $code,$name,$loader=$case.Split(' ')
  $env:RS_CUT=$name
  if (!(Test-Path "$out/$name.jsonl")) {
    node --max-semi-space-size=64 --import "./$dir/$loader.mjs" scripts/check-sic-chronological.mjs $code 6 "$out/$name.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" $out .sic-iv08/07K
```
