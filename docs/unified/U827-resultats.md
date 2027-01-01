# U827b · Économiser une vérification ou réviser la condition demandée ?

[Protocole](U827-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/81cda7351bca1f8c19ae85a13d327c676767ceb4) · [Trajectoires et premières divergences](evidence/U827b-price.json.gz) · [Contrôle](../../scripts/unified/price-results.mjs)

Les deux interventions ont des effets différents. **181/200** par économie de calcul à question égale. **197/200** en accordant aussi la même priorité aux correspondances qui ne s'inversent pas. Le second résultat est celui d'un témoin, sur du matériel déjà étudié. Les 40 structures synthétiques ne sont ni des jeux natifs ni des départs inédits.

## Comparaison des cinq lois principales

Une ligne exige le succès dans les deux vues de chaque couple structure–loi. Une structure robuste réussit les cinq lois. Aucune divergence de score entre les deux vues. Pour les gestes, développements et arêtes, les deux exécutions sont facturées.

| Politique | Robustes /40 | Couples /200 | Gestes | Développements | Arêtes | p95 lecteur en ms |
|---|---:|---:|---:|---:|---:|---:|
| U825 | 29 | 163 | 4 732 | 6 462 298 | 37 433 182 | 22,85 |
| Borne depuis la preuve forte | 32 | 179 | 5 226 | 1 952 756 | 37 167 226 | 21,79 |
| Deux bornes | 32 | 181 | 5 356 | 1 595 314 | 37 639 326 | 21,38 |
| Sans préférence pour la réversibilité | 38 | 197 | 4 518 | 727 450 | 31 807 356 | 21,81 |
| Sans ciblage | 11 | 148 | 6 724 | 1 152 474 | 39 316 574 | 12,33 |
| Première question | 29 | 171 | 5 654 | 1 682 392 | 41 532 100 | 21,80 |
| Réessai simple | 32 | 181 | 5 356 | 1 595 314 | 37 487 588 | 21,61 |
| Calcul direct | 32 | 181 | 5 356 | 1 595 314 | 37 639 326 | 21,78 |

### Le même choix peut mener plus loin

Face à U825, 18 gains sans perte. Les 4 732 commandes antérieures sont préservées en préfixe. Sur ces préfixes, les 3 406 comparaisons avec hypothèse donnent la même question, les mêmes sites et le même projet immédiat. Le modèle prolonge 56 trajectoires. Les deux bornes écartent 176 318 évaluations dont 20 606 à partir de l'impossibilité d'inversion. Ce sont des événements de calcul, des dérivations différentes peuvent produire la même offre.

Sur la structure 27, réponse inverse, la version précédente est arrêtée après dix gestes au plafond de 60 000 développements. La première borne s'arrête après quatorze. Avec la vérification préalable d'incompatibilité, le modèle obtient le crédit au 31ᵉ geste en 52 256 développements. Les transitions passent toutefois de 156 916 à 287 090. Sur les 400 parcours, le CPU du lecteur passe de 46,69 à 50,46 s. Un décompte moindre de développements ne prouve pas une accélération. Le direct à hypothèses égales retrouve les 400 trajectoires. Le réessai simple aussi.

### Une contrainte supplémentaire peut dégrader le but

Les deux bornes gagnent 45 couples face à la lecture sans ciblage mais en perdent 12. Face au modèle à deux bornes, le témoin sans préférence pour la réversibilité gagne 16 couples et n'en perd aucun. Les 16 gains sont tous des relations convergentes, 40/40 contre 24/40. Sur les autres familles, il reste à 37, 40, 40 et 40. Il reproduit 330 trajectoires sur 400. Son CPU sur les cinq lois est de 41,94 s.

Sur la structure 24, réponse retardée, le projet qui privilégie une correspondance lisible dans les deux sens désigne les positions 4, 7, 8 et 9. Il commence par 3 en vue horizontale et atteint la limite des mesures après 14 gestes. L'autre projet n'exige que les positions 4 et 6. Il commence par 4 et termine en 20 gestes. La possibilité d'agir en sens inverse et la possibilité de remonter de la conséquence à sa cause unique sont deux hypothèses différentes. Le témoin maintient les opérations disponibles. Sa préférence change à la fois la sélection des expériences et celle des solutions réalisables. Il faut encore isoler ces deux interventions et la réduction de calcul associée.

### Contre-épreuves

Le témoin à 197 réussites échoue sur trois couples par épuisement des gestes. L'un est réussi sans ciblage. Sous délai variable, il réussit 24/40 contre 21 pour les deux bornes et 26 pour le réessai simple. Sous contrainte de bord, les scores sont 32, 28 et 28. Tous échouent sous délai long. L'immobilité coûte 612 gestes au témoin sans préférence contre 592 aux deux bornes. Abstention sur les quatre rivaux. Les 24 contextes actifs du contrôle construit sont conservés. Le prochain essai doit tester une raison observable d'exiger la réciprocité, dans une population comportant aussi des situations où elle est indispensable. Conserver les deux politiques sans promotion.

## Reproduction

Les huit bras donnent 6 336 épisodes et 74 642 gestes, avec 1 584 trajectoires précédentes vérifiées sur le détail des décisions. Plafond observé de 12 branches pour le traitement principal. Quatre travailleurs en concurrence. Rejouer la commande du protocole puis, en l'absence du fichier de sortie, `node scripts/unified/price-results.mjs ../u-lab/U827-matrix docs/unified/evidence/U827b-price.json.gz`. La relecture sur les preuves fournies s'effectue avec `node scripts/unified/price-results.mjs`. Les sept tests de `price-results`, `competitive-evidence` et `decision-account` ont réussi. Empreinte de rapport `dc2af7f2b176be8fd21442d47beaf84ede15da0e152579aeb1aae49a3ae2c8e1`. Aucun accès au jury.