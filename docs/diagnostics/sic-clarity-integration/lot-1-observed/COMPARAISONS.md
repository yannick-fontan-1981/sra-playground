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
