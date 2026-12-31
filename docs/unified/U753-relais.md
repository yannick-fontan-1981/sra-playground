# U753 · L'autonomie du premier lecteur peut coûter des niveaux au relais

Révision `d66ce9f6df76fc473b1bb07dc547a25422e57ea6`. [U752](U752-continuite.md) a ajouté un niveau au modèle isolé. Le protocole [U750](U750-interference.md) mesure à nouveau les deux simulations suivies du secours historique lorsque K s'abstient. Les 80 départs et 14 100 commandes ont été contrôlés par rejeu natif. Aucun autre jeu, aucune mémoire partagée entre départs.

| Condition sur A+B | Jeux | Niveaux | Niveaux K | Niveaux secours | Gestes de K | Gestes du secours | Gestes totaux |
|---|---:|---:|---:|---:|---:|---:|---:|
| Transmission précoce U750 | 40 | 270 | 34 | 236 | 416 | 6 663 | 7 079 |
| Poursuite tardive U750 | 39 | 266 | 34 | 232 | 435 | 6 601 | 7 036 |
| Réactif U753 | 39 | 267 | 35 | 232 | 439 | 6 611 | 7 050 |
| Conditionnel U753 | 39 | 267 | 35 | 232 | 439 | 6 611 | 7 050 |

Chaque nouvelle condition atteint en A 10/10 et 80/80 en 4 165 gestes, entièrement délégués. B atteint 29/30 et 187/190 en 2 885 gestes. Trois annulations et aucun reset par condition. Les deux trajectoires concordent sur chaque départ.

La différence avec la transmission précoce se limite à CAVA, premier écart au geste 21. Le modèle agit jusqu'au geste 42 inclus et gagne les trois premiers niveaux. Le quatrième niveau dispose encore de 13 gestes à la transmission, mais la perte de l'identité du mobile ne produit aucune question de destination transmissible. Le secours démarre dans une situation déjà modifiée, sans l'image d'ouverture. Il ajoute zéro crédit. Le modèle avait donc gagné un niveau supplémentaire et le secours en a perdu quatre. Il reste à établir le coût propre du nouvel état, de l'absence de continuité et du moment de la délégation.

## Coûts

Maximum de 29 branches. En incluant l'observation de K après délégation, 3 712 développements et 59 recherches en réactif, 3 086 et 55 en conditionnel. Les commandes identiques isolent l'économie de 626 développements et quatre recherches. Les temps ne démontrent aucun gain global de vitesse. CPU cumulée des travailleurs, 197,10 s en réactif, 197,70 s en conditionnel. Le processus isolé de secours tardif ajoute 2,84 et 2,25 s respectivement. Durée médiane par départ de 7,25 et 7,19 s, p95 de 73,86 et 73,68 s, maximum de 81,41 et 81,75 s. Pics des travailleurs 1 245 560 et 1 239 348 Kio.

## Décision et reproduction

Conserver [U732](U732-transmission.md), le témoin U447z et H. Aucune candidature au jury. La régression de trois niveaux exclut une qualification de cette configuration. Le prochain essai doit distinguer une disparition réelle du mobile d'un changement de lieu et préciser l'état dont le relais a besoin.

[Archive complète](evidence/U753b-relay.json.gz). Première commande sur le gel U753a avec Node 24, suivantes sur U753b et chemins de sortie neufs. Trois tests de relais réussis.

```
node scripts/unified/route-relay.mjs ../u-lab/U753-live reactive,conditional 4
node scripts/unified/route-relay-verdict.mjs ../u-lab/U753-tails.json.gz ../u-lab/U753-live
node scripts/unified/route-relay-verdict.mjs
node --test tests/unified/common-route-relay.test.mjs tests/unified/common-role-relay.test.mjs
```
