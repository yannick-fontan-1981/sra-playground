# RS-07M · Une seule recherche pour les deux lecteurs de supports

[Recherche commune](../../../../src/logos-engine/ordered-support-search.ts) · [Plan ordonné](../../../../src/logos-engine/v6-ordered-support.ts) · [Réemploi d’une sélection](../../../../src/sic/learn-support-moves.ts) · [Avant](avant.json) · [Retour](resultat.json)

## Ce qui change

Les deux recherches en largeur identifiées en [L](../rs07l/README.md) ont été remplacées par un seul calcul. Il conserve l’ordre de parcours, l’état d’arrivée demandé, les limites de profondeur et d’expansion, et les restrictions du premier geste. Les liens vers les états précédents permettent de reconstruire le chemin trouvé. Une sélection en cours et les refus ne s’appliquent qu’au premier déplacement.

Les deux lecteurs projettent maintenant **C04** depuis les mesures de la pile, y compris lorsque le lecteur de repli réemploie une mesure complète pendant la sélection. Une bande exposée avec possibilité de déplacement permet de présupposer le maintien de sa largeur. Le retour doit encore le confirmer. L’identité de la largeur projetée avec le modèle de déplacement vérifie leur cohérence interne. Seule la mesure après dépôt permet de confronter cette prévision au jeu.

La recherche garde la contrainte d’empilement ordonné. Elle ne constitue pas un planificateur universel pour tous les objets. Les deux lecteurs conservent leurs mesures de scène, leurs conditions d’admission et leurs politiques de contrôle différentes.

## Comparaison

Les empreintes de [compare.mjs](compare.mjs) ont été calculées sur 3662da86a avant remplacement, puis comparées au nouveau calcul. Les 1 143 sorties sont identiques.

| Comparaison sur les états observés dans HANO | Cas |
|---|---:|
| Plans complets, trois budgets, ordres déclarés, compteurs et motifs d’échec | 285 |
| Premier déplacement avec sélection absente, active ou périmée | 495 |
| Même demande après refus du premier déplacement | 363 |

Sur HANO depuis L1, les quatre crédits coûtent toujours **6, 10, 14 et 30 gestes**. Les 30 retours, les 60 gestes et les séries correspondent au témoin V. Avec C04 retirée du premier lecteur, le second reproduit les six gestes de L. Ses preuves de conservation et les états prévus sont contrôlés pour chaque commande. Le dernier dépôt fait partie d’un plan de deux commandes et garde la source de la sélection.

235 tests ciblés, vérification de types et relecture du contrat de continuité sur les 28 jeux archivés réussis. Aucune nouvelle mesure globale. La généralité mesurée porte sur le partage du calcul à résultat égal.

## Contrôle

Utiliser les journaux V et L conservés sous `.sic-iv08`. Les deux parcours sont produits par le chargeur de V en mode normal et [fallback.mjs](fallback.mjs) pour le retrait local. Le contrôle compare aussi les questions et leur observation d’origine.

```powershell
$doc='docs/diagnostics/sic-raisonnement-symbolique'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($case in 'rs06v/native 4 HANO','rs07m/fallback 1 cut') {
  $loader,$levels,$name=$case.Split(' ')
  $file=".sic-iv08/07M/$name.jsonl"
  if (!(Test-Path $file)) {
    node --max-semi-space-size=64 --import "./$doc/$loader.mjs" scripts/check-sic-chronological.mjs HANO $levels $file 1 sic active
  }
}
node "$doc/rs07m/compare.mjs" .sic-iv08 "$doc/rs07m/avant.json"
node "$doc/rs07m/verify.mjs" .sic-iv08
```
