# Six jeux · Comparaisons de retours sur les mêmes commandes

Le [catalogue expérimental](archived-comparisons.json) rapproche les propositions **Observed** de l’hérité et du candidat de la capture, dans l’ordre des commandes. Sur 175 commandes examinées, les six lecteurs produisent **156 formulations et 19 abstentions**. Le reset indépendant de SS04 conserve sa revue native. Les propositions ne font partie ni des 774 champs blancs des séries 07 et 08 ni d’une publication dans Playground.

| Jeu | Commandes de contrôle | Propositions | Point décisif pour une nouvelle revue |
| --- | --- | ---: | --- |
| [SP80](README.md) | A1–110 | 91 | À A82 le nombre de gestes restants vient du plan initial. À A110 l’image 22 prouve le remplissage. A35–53 restent ambigus. Distinguer case occupée et coin du rectangle avant le transfert. |
| [SS03](SS03.md) | A343, A399–400, A483–484 | 5 | Le maintien des pièces doit rester visible à A399–400 et A484. À A483 on ne connaissait pas l’état des deux passages cachés. Une phrase décrivant les deux étapes doit rester lisible. |
| [SS04](SS04.md) | A130–131, A363–364, A438, A442–443 | 7 | A130 montre une perte officielle. A364 montre un motif qui change à distance. L’hérité affirme aussi un lien avec le passage. Sa justification nécessite le certificat d’apprentissage après le contact. |
| [SWCH](SWCH.md) | A160, A162, A168 | 3 | Le refus est local à la direction et à la position d’essai. Le comptage des places exige une observation de la jauge, indépendante de la découverte de la salle. |
| [THER](THER.md) | A26–47 | 22 | Le nombre de cases colorées, les longueurs inchangées, le support des marques et les sommes sont vérifiés séparément. Relire le vocabulaire des deux axes à chaque clic. |
| [TU93](TU93.md) | A178–205 | 28 | A190 et A196 ne permettent pas de situer le poursuivant séparément. A193 ne sait pas encore ce que la pièce recouvre. Seul A194 autorise à qualifier le sol découvert. |

## Ce que compare le catalogue

Pour chaque commande, `legacy` et `nativeCandidate` proviennent du verdict exact de la source indiquée. `proposed` est produit par la grammaire existante à partir des mesures de la commande. Une valeur nulle correspond à une abstention. Les identifiants et les empreintes relient l’exemple au catalogue, à l’avant et au retour natif. A194 ajoute la référence antérieure qui permet de constater qu’une patrouille occupait la case. Les empreintes des faits, de la clause et de la phrase permettent de détecter un changement lors de la reproduction.

La liste des commandes dans le [script de comparaison](compare-returns.mjs) sélectionne des exemples pour le test. Les lecteurs ne reçoivent aucune liste de parcours. Toute intégration appelle une nouvelle capture et une décision éditoriale sur le texte exact. La reproduction sur les archives se fait sans lancer le moteur.

```sh
P=docs/diagnostics/sic-clarity-integration/lot-1-observed
node "$P/compare-returns.mjs" | diff - "$P/archived-comparisons.json"
node --test --test-concurrency=1 "$P"/*-return.test.mjs
```

## Pourquoi agir maintenant

Le [second catalogue](archived-choices.json) compare les Why de 22 décisions sur les tubes et d’une arrivée avec plusieurs patrouilles. Le [script](compare-choices.mjs) ne transmet aux producteurs que la commande choisie, les faits et les références disponibles au moment du choix et, pour les tubes, la grille avant le clic. L’hérité et le candidat archivé ne sont lus pour la comparaison qu’une fois la proposition produite. Les autres décisions de TU93 restent hors de cette variante.

### THER A47

Le [calcul de la longueur](quota-choice.ts) compare les préfixes aux marques des deux axes. Il vérifie l’unicité, le premier écart et l’effet d’une éventuelle case supplémentaire avant toute observation du clic. Les [tests](quota-choice.test.mjs) incluent les 22 éditions et les contre-exemples. Le premier tube doit rester vide. Avant le clic de fin, il manque 0, 1, 1, 2, 0 cases par ligne et 0, 0, 0, 3, 1 par colonne.

> The marks allow 1 arrangement. 6 of 7 tubes match their required lengths. A click at row 4, column 5 can fill all 4 missing cells in the empty tube at row 2, column 4. The next cell at row 3, column 5 would push its row and its column beyond their required counts.

Le clic précis est expliqué par les déficits. L’hérité indique aussi que SIC connaît ce mode d’édition par un essai antérieur. Le nouveau producteur exige cette preuve, mais ne la rappelle pas encore au lecteur. Lors du raccordement, privilégier une référence à l’apprentissage sur le premier usage. L’énumération sert au contrôle hors moteur. Ne pas refaire la recherche pendant la présentation du résumé.

### TU93 A205

Le [calcul de l’arrivée](encounter-choice.ts) vérifie le déplacement connu, la cible, les mouvements prévus des deux patrouilles et la position prévue du poursuivant d’après la trace. Les [tests](encounter-choice.test.mjs) refusent les cas d’apprentissage, une collision, un changement de commande incohérent ou une preuve manquante.

> Right can move the controlled piece from pixel (28, 41) onto the target at pixel (34, 41) because SIC predicts that both patrols and the following guard end this step elsewhere.

Le Check déjà admis porte les positions prévues. L’image 12 qui les montre ensemble ne figure à aucun endroit du calcul de Why. Le lecteur doit retrouver ces détails dans Check. Une revue sur le résumé intégré devra confirmer que ces deux phrases y sont effectivement présentées ensemble.

## Rendu de la grammaire commune

Le [test comparatif](compare-grammar.mjs) charge séparément les grammaires du lot avant synchronisation (`7ee8e127`) et de la branche commune (`8ba33093`). Le [relevé par jeu](grammar-8ba33093.json) porte sur les clauses archivées de 07 et 08. Le test reproduit la suppression des phrases répétées dans les retours lors de la capture et vérifie chaque fois le rendu original avant de comparer le rendu commun. Son témoin indépendant vérifie la différence d’article devant « unique ». Les deux commits du [reçu](../../sic-clarity-lot-1/retained-evidence.json) doivent être disponibles dans Git. Le contrôle vérifie que leurs dépendances communes sont identiques à celles du répertoire de travail.

```sh
P=docs/diagnostics/sic-clarity-integration/lot-1-observed
node "$P/compare-choices.mjs" | diff - "$P/archived-choices.json"
node "$P/compare-grammar.mjs" | diff - "$P/grammar-8ba33093.json"
node --test --test-concurrency=1 "$P"/*-choice.test.mjs
```
