# RS-07N · Quel support laisser libre ?

[Question commune](../../../../src/sic/replacement-use.ts) · [Ordre de recherche](../../../../src/logos-engine/ordered-support-search.ts) · [Tests](../../../../tests/sic-replacement-use.test.ts) · [Résultats](resultat.json)

## Avant le premier déplacement

Sur HANO L3, au geste 21 du parcours continu, la pièce de largeur 7 occupe le contact visé. Deux autres pièces de largeurs 11 et 15 pourraient occuper cette place. La largeur 7 peut se poser sur l’une ou l’autre. Un dépôt sur la largeur 15 empêcherait de la déplacer tout de suite.

- **C19** ouvre les deux hypothèses de remplacement à partir du contact occupé et des compatibilités visibles.
- **C06** repère une concurrence entre les pièces de largeurs 7 et 11 sur la face libre de celle de largeur 15.
- Le calcul commun compare les usages. Seule la largeur 15 peut recevoir l’autre remplaçante. Le lecteur vérifie que c’est bien la prochaine pièce nécessaire sur la cible, que le reste déjà placé est correct et qu’un seul autre dépôt est possible.

La proposition essaie d’abord le dépôt provisoire sur la largeur 11. La recherche en largeur conserve tous les autres chemins, ses limites et les refus existants. Chaque lecteur peut appliquer la même anticipation. Une priorité ne suffit jamais pour admettre un geste.

## Vérification

Le dépôt provisoire est observé au geste 22. La pièce de largeur 15 remplace celle de largeur 7 au geste 24 et reçoit celle de largeur 11 au geste 28. Au niveau 4, les mêmes effets sont observés aux gestes 52, 54 et 58. Le geste 35 offre aussi une analogie dans [V](../rs06v/README.md), mais la place libérée est intermédiaire. La fonction à préserver n’est pas établie par le but courant et le classement habituel est conservé.

| Sélection | Ordre ordinaire | Plus large compatible | Plus petit compatible | C06 avec C19 |
|---|---:|---:|---:|---:|
| 21 | 19 | 19 | 17 | 17 |
| 51 | 22 | 24 | 20 | 20 |

Les nombres sont des **états examinés** pour retrouver le même plan de longueur minimale. Les deux comparaisons de taille connaissent la même pièce à déplacer et les mêmes destinations possibles. Le [contrôle](verify.mjs) les recalcule à partir de la pile. Les retraits séparés de C06 ou C19 annulent la priorité. L’ordre ordinaire examine 883 états sur les 30 recherches, l’ordre révisé 879. Les quatre crédits en 60 gestes, les effets et les séries sont identiques à [M](../rs07m/README.md). Aucun avantage sur la règle du plus petit support compatible ni gain de temps démontré.

Les données archivées de SB26 montrent huit placements disputés. Pour chaque choix, les deux jetons de même marque laissent le même nombre de candidats pour chacun des autres emplacements. Aucun usage différent n’est visible dans ce modèle. Le choix alternatif est projeté, seul le placement réellement joué est contrôlé. Aucun nouveau parcours de SB26.

Les deux scènes de transfert du lecteur natif changent position, couleur, commandes, orientation et largeur. La prévision est aussi testée sur un retour contradictoire. Les tests vérifient le maintien des refus, l’ambiguïté et les retraits de preuve. Les 239 tests ciblés, la vérification de types, les 1 143 comparaisons du calcul sans priorité et la relecture des archives de continuité passent. La campagne complète reste à effectuer avant intégration.

## Reproduction

Avec Node 24 et les journaux de M et V sous `.sic-iv08`, relire les résultats existants ou générer uniquement le parcours manquant.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07n'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
$file='.sic-iv08/07N/HANO.jsonl'
if (!(Test-Path $file)) {
  node --max-semi-space-size=64 --import "./$lot/native.mjs" scripts/check-sic-chronological.mjs HANO 4 $file 1 sic active
}
node "$lot/verify.mjs" .sic-iv08
```
