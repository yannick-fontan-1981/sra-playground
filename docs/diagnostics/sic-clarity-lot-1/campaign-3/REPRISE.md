# Lot 1 · Campagne 3 · Remise

[Comparaison des 21 jeux](BILAN-21.md) · [51 extraits](EXEMPLES.md) · [Mesures](CONTROLES.md) · [Intégration transversale](../../sic-clarity-integration/lot-1-campaign-3.md)

Branche `codex/sic-clarity-lot-1`, départ `6e3661b2`, lecture scellée `ef61a589`, catalogues rapprochés sur `e138d37c`. Le journal se trouve dans [progress.md](../progress.md). Le dernier commit documentaire se retrouve avec `git log -1 -- docs/diagnostics/sic-clarity-lot-1/campaign-3/REPRISE.md`. Main `1e48ce6c` est déjà un ancêtre par la fusion `80644ee0`. Aucun envoi dans main ni aucune publication.

## Résultat

Sur les 21 parcours L1 archivés, 136 niveaux et 3 886 commandes plus un reset, 3 277 Why, 3 529 Check et 2 489 Observed blancs. Total de 9 295 champs sur 11 661 (79,7 %), 2 150 triplets, 2 366 champs orange. Note éditoriale provisoire de 4,01/5, 15 jeux sur 21 à 4 ou plus. Le [contrôle GitHub sur le dernier code](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658462259) couvre les sept séries et les preuves natives. Les 3 939 champs antérieurs, les 1 143 correspondances communes et les 217 revalidations sont conservés.

Ouvrir `/sic-lot-1-review.html?campaign=3&game=REGN&action=92&view=reading` sur la branche. Les nouvelles admissions ne valent que pour les lectures scellées. Le résumé ordinaire applique le registre commun et distingue le reset de SS04 entre A130 et A131.

## Reproducibilité

- Vérifier les têtes et lire `AGENTS.md`. Ne pas réinstaller les textes sur une autre source. Les commandes exactes et les deux runs se trouvent dans [CONTROLES.md](CONTROLES.md).
- `node scripts/sic-lot1-third.mjs verify /tmp/sic-third` reproduit les comparaisons, les seuils et les empreintes. Lire les paires utiles uniquement. `node docs/diagnostics/sic-clarity-lot-1/campaign-3/verifier-notes.mjs` vérifie les notes et les ancrages.
- Les nouveaux champs sont décrits dans [decisions.json](decisions.json). Le paramètre `compare` n’accorde aucun blanc. Toute nouvelle admission exige sa propre revue et la mise à jour des preuves correspondantes.

## Prochain travail

Commencer par REGN A91–93 et les changements de silhouette. Départager les identités à partir de la dernière position certaine et des vues intermédiaires. Refuser un déplacement déduit de la seule destination. Vérifier le cas où deux pièces restent compatibles et celui où l’animation contredit le premier rapprochement.

Reprendre ensuite SS03 A48 pour rattacher la future barrière au plan déjà construit, FUIT A1, A2, A14 et A28 pour les hypothèses concurrentes, puis les retours de GIGO A27 et EVAS A48 et la recharge de SWCH. Séparer la cible, la commande et le retour du geste courant. Les 1 398 Observed encore orange sont le premier réservoir de progression. Ne pas abaisser les critères d’admission.
