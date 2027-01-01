# U809b · Transfert d'un effet de placement sous loi connue

[Protocole](U809-protocole.md) · [Source gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/1d6f4cd7f25d0071add006a1685d5331aeb4f020) · [Preuves C](evidence/U809b-column.json.gz) · [Antécédent SS03](distillation/SS03.md)

**37 bases sur 96 contre 7 avec le parent antérieur, pour la loi qui oriente l'effet vers la position à remplir.** Chaque base doit être réussie dans les deux vues. Les 30 gains sans perte face à ce témoin reposent sur deux mécanismes différents. La règle locale apporte 14 bases en alcôve. Le modèle complet ajoute 16 bases quand un passage sépare le point de départ de la destination. La même amélioration n'est pas uniforme face à tous les témoins.

Le modèle reçoit les lois, les conditions visibles et le but sous forme relationnelle. La suite des opérations se construit pendant l'essai. Les preuves portent sur l'utilisation de cette connaissance dans de nouvelles dispositions, pas sur l'invention des opérations, la reconnaissance d'une scène native ni l'apprentissage persistant.

## Comparaison à budget identique

Les quatre premières colonnes de résultats se rapportent aux 24 bases de chaque famille sous la loi favorable. Gains et pertes indiquent ce que le modèle complet gagne et perd face au bras de la ligne. Les totaux de vues, développements, transitions débitées et temps couvrent les trois conditions, soit 576 vues par bras. Les 192 vues de contournement sont réussies par tous et aucune des 192 vues à effet inversé ne l'est.

| Bras | Alcôve | Séparation | Passage adjacent | Réserve | Gains | Pertes | Vues réussies | Développements | Transitions | CPU s | p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prior | 7 | 0 | 0 | 0 | 30 | 0 | 207 | 2801572 | 12620497 | 51,48 | 181,9 |
| indirect | 21 | 0 | 0 | 0 | 16 | 0 | 234 | 2571097 | 11781780 | 44,98 | 188,1 |
| model | 21 | 10 | 0 | 6 | 0 | 0 | 269 | 2396687 | 11498611 | 43,83 | 185,5 |
| plaincause | 21 | 1 | 0 | 4 | 14 | 3 | 244 | 2550658 | 12113466 | 48,39 | 188,7 |
| ignorebank | 21 | 1 | 0 | 0 | 15 | 0 | 237 | 2584119 | 12247797 | 45,60 | 184,5 |
| ignorereuse | 21 | 0 | 0 | 0 | 16 | 0 | 234 | 2612195 | 12360224 | 47,70 | 191,0 |
| withoutcause | 8 | 10 | 0 | 6 | 13 | 0 | 243 | 2611780 | 12360055 | 48,15 | 181,5 |
| fallback | 7 | 10 | 0 | 6 | 14 | 0 | 242 | 2627162 | 12383336 | 47,26 | 186,6 |
| destination | 8 | 0 | 0 | 0 | 29 | 0 | 208 | 2809609 | 12055588 | 51,36 | 184,7 |

**Liaisons qui changent le résultat.** Sans réemploi de l'origine, les 16 gains à travers une séparation disparaissent. Sans prise en compte du stock, il reste un succès sur les 16. Conserver la recherche ordinaire en priorité fait perdre les 14 gains de l'alcôve. La dernière famille, réserve, avait été écartée de la mise au point avant le gel. Le modèle en réussit six sur 24. Le parent antérieur n'en réussit aucune. Une seule structure nouvelle a ainsi été éprouvée par 24 tirages, dans le même vocabulaire de lois.

**Résultat défavorable.** Le témoin qui réutilise le classement de la préparation locale dans le problème distant, `plaincause`, réussit quatre réserves, dont une commune avec le modèle. Le modèle en gagne cinq et en perd trois sur cette famille. Les pertes portent sur les tirages 11, 16 et 17 en numérotation depuis zéro. Les deux vues échouent pour 11 et 17, une pour 16. Sur la séparation simple le modèle gagne neuf cas face à ce même témoin. D'où un total de 14 gains et trois pertes face à cette alternative. Aucune sélection a posteriori entre les deux bras.

**Sensibilité à l'orientation.** 77 vues favorables réussies sur 192, soit 37 paires complètes et trois vues seules. L'autre orientation échoue sur les séparations 22 et 23 et la réserve 16. Ces cas ne contribuent pas aux 37. La contrainte de budget peut exposer les effets de l'ordre de parcours.

## Contrôles négatifs et coût des renoncements

* Voie libre. Les 192 vues sont franchies sans préparation à distance. Les 7 606 développements cumulés égalent le coût du parent. Aucune preuve de réduction de coût ici.
* Loi opposée. 48 consultations sans emploi effectif du moyen reconstruit. Le modèle et le parent dépensent chacun 1 417 725 développements. La largeur témoin épuise les possibilités pour 24 vues et s'interrompt sur 168. Il faut une preuve distincte pour affirmer que les autres sont insolubles.
* Passage adjacent à la cible. Avec la loi favorable, aucune des 48 vues n'aboutit. Douze sont prouvées impossibles par le témoin, 36 restent ouvertes à sa limite. Le résultat ne départage pas défaut de recherche et défaut structurel d'approvisionnement.
* Sur toute la loi favorable, la largeur trouve une solution sur dix vues, prouve quatorze impossibilités et laisse 168 recherches ouvertes. Chaque succès du modèle est rejoué avec un second calcul indépendant, y compris lorsque la largeur s'arrête.

## Reproduction et décisions

Le premier passage a duré 387,73 s sous Node 24.22.1, maximum 395 244 Kio de mémoire et trois branches par appel. Les 5 184 projections ou abstentions, dont 42 772 gestes simulés et 7 042 du modèle complet, et les 576 recherches témoins ont été calculées à nouveau avec égalité des résultats. Les temps sont descriptifs. La mesure ne confère aucun droit d'action dans le pilote. Aucune mémoire C n'entre dans une partie native.

```sh
node --test tests/unified/common-column.test.mjs
node --expose-gc scripts/unified/column-study.mjs repeat docs/unified/evidence/U809b-column.json.gz 1d6f4cd7f25d0071add006a1685d5331aeb4f020
```

La prochaine question consiste à vérifier s'il existe une coupe qui empêche physiquement l'acheminement du stock, puis à distinguer cette preuve d'un simple échec de recherche. Les 96 bases sont désormais exposées. Les pertes du modèle face à la préparation locale restent inscrites.