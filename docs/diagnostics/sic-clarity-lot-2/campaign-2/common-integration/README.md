# Lot 2 · Import pour la prochaine intégration des cinq lots

Les adaptations transversales et les tests restent ici. La branche du lot n’a changé ni le catalogue partagé de la PR 319, ni son test historique. Le fichier actif `src/sic/exact-field-reviews.json` contient les admissions validées du lot. Ne pas copier en bloc ce fichier par-dessus le travail des autres lots.

## Catalogue

Dans le constructeur commun, appliquer `withLotTwoReviews(readFieldReviews())` après les imports de la première campagne, puis conserver les contrôles de `bound`, de l’hérité, de la phrase produite, des preuves de la décision et du résultat. [L’adaptateur](import-reviews.mjs) lit le [registre d’avis individuels](../validated.json) figé sur `ea1d227e`. L’empreinte couvre les textes et les références. Chaque entrée a un seul champ, un instant de décision et une source de rejeu. Seul Observed peut dépendre du retour. Une différence de texte, un autre geste ou un autre retour demande un nouveau contrôle sur la source commune. Ne pas reporter les signatures de sortie sur un autre SHA.

Les 385 avis regroupent 383 nouvelles admissions et deux changements de phrase antérieurement blanche. Les 152 autres changements de signature sans changement de texte ne sont pas des gains. L’import conserve les avis antérieurs pour ces champs. Le constructeur doit recalculer leurs signatures depuis la décision capturée. Les tests de [conflit et de substitution](import.test.mjs) conservent l’entrée originale d’un autre lot, les Observed acquis de R11L et les réserves sur les résultats de fin. La [projection exploratoire](../selection.json) précède la correction de SNAR et ne sert pas d’entrée au catalogue.

## Raccordements

- Les producteurs qui alimentent le registre sont décrits dans les notes par jeu. Les retours d’un déplacement de grille encore ouvert passent par `resolutionObservation` du contrôle courant. L’enregistrement du trajet reste différé. Conserver la contre-épreuve [grid-prefix](grid-prefix.test.mjs). Réunir les lecteurs de résultats de `resolution-reasoning.ts` sans supprimer les variantes déjà retenues par les autres lots.
- Les essais [acteurs](actor-obligations.ts), [responsable du transfert](relay-subject.ts), [réparations](repair-results.ts), [effets conjoints](coupled-effects.ts), [sites suivis](tracked-configuration.ts) et [quantité exacte](exact-symbol-count.patch) restent isolés. Rejouer les familles communes concernées avant activation. Les 92 Check de SS07 et 16 Why de CATL ne sont pas comptés. La composition ne doit pas identifier un jeu par son code.
- Le contrôle historique de la v382 attend l’orange sur les Why A42 et A44 de R11L. [Le contrôle de la branche](../live.mjs) exige leurs signatures exactes en blanc et les trois Observed inchangés. Réunir les deux jeux d’attentes selon le registre du déploiement concerné lors de la prochaine intégration.

## Reproduction à la racine du dépôt

Le [workflow du lot](../../../../../.github/workflows/sic-clarity-lot-2-viewer.yml) utilise Node 24. Le téléchargement a besoin d’un accès en lecture aux artefacts des runs indiqués. Chaque ZIP est vérifié avant lecture. Les résultats volumineux sont conservés dans l’artefact du workflow.

```sh
C=docs/diagnostics/sic-clarity-lot-2/campaign-2
P=$(mktemp -d)
python "$C/acquire.py" "$P" "$C/validated.json" --continuity
node "$C/compare.mjs" "$P/v382" "$P/latest" "$P/report" "$C/validated.json"
cmp src/sic/exact-field-reviews.json "$P/report/field-reviews.json"
npm run test:sic-continuity -- "$P"/continuity/*.jsonl
SIC_LOT2_RECEIPTS="$P/v382" node --test --test-concurrency=1 "$C"/common-integration/*.test.mjs
```

La vérification de continuité relit les 26 témoins de la campagne commune. Les cinq rejeux ciblés sont des exécutions natives distinctes. Le contrôle navigateur utilise les preuves des 22 jeux et une nouvelle partie de R11L sur la version compilée. Les résultats de déploiement relèvent de l’intégration commune.
