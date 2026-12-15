# RS-06N · P05 et le choix du geste après retrait de la preuve

[Protocole](PROTOCOLE.md) · [Mesures](resultats.json) · [Retrait expérimental](cut.mjs) · [Contrôle](verify.mjs) · [Source des témoins](../rs06m/README.md)

**La preuve commune économise 18 commandes sur deux parcours qui conservent leurs douze crédits.** Ce bénéfice est déjà présent dans [RS-05J](../rs05j/report.json). Les deux parcours avec preuve reproduisent les empreintes de J et les deux retraits reproduisent les empreintes qui précèdent J. Le nouveau résultat porte sur l’attribution du choix. Le nombre de crédits et le coût restent ceux de J.

| Jeu | Gestes par niveau avec preuve | Gestes par niveau sans preuve | Total avec | Total sans | Économie |
|---|---|---|---:|---:|---:|
| COMB | 3, 7, 11, 15, 23, 26 | 8, 7, 11, 15, 23, 26 | 85 | 90 | 5 |
| TEQU | 8, 17, 19, 18, 13, 18 | 8, 18, 23, 22, 15, 20 | 93 | 106 | 13 |

## Que change cette preuve ?

Dans chaque jeu, on retire localement l’observation antérieure et le reçu qui la désigne dans le lecteur de dépendance sélective. Les autres stratégies gardent leur histoire. Le moteur choisit librement parmi ce qui reste. C01 et C02 survivent au retrait. C08, C11, C13, C24 et C25 perdent ensemble leur appui. Le test mesure la contribution conjointe du mécanisme actif, sans départager ces cinq conditions.

- **COMB L1, deuxième commande.** Après le changement observé au geste 1, le moteur essaie un autre réglage par un clic en (38, 20). Sans cette preuve, la recherche d’une commande reprend. ACTION3 ne change aucun pixel. La différence de cinq gestes se concentre sur ce niveau.
- **TEQU L2, treizième commande depuis L1.** La mesure du geste 12 permet de modifier l’ordre de préparation. Le moteur exécute ACTION5. Sans cette preuve il clique en (14, 6). Dans les deux cas, la même stratégie reste responsable. Le surcoût du parcours atteint treize gestes.

Les deux premières divergences surviennent avec une seule proposition sélective dans chaque scène. Le bénéfice tient à la possibilité de proposer cette commande. Le classement entre plusieurs commandes de ce lecteur n’intervient pas à ces deux instants. Les commandes suivantes appartiennent à des historiques distincts. Les 79 et 5 propositions des témoins deviennent respectivement 79 et 9 occasions masquées. Ces totaux ne permettent aucune comparaison geste pour geste après le premier écart.

## Limite de l’attribution et suite

Le témoin historique informé de J obtient déjà les mêmes résultats. La preuve est utile dans les deux contextes connus. Démontrer une capacité supérieure à connaissances égales demande un transfert indépendant. Conserver les deux adaptateurs physiques et chercher le calcul commun le plus simple qui justifie l’essai, conserve les prévisions et reconnaît la contradiction.

## La condition minimale dépend du domaine des faits

Le [contrôle exhaustif](basis.mjs) énumère les 128 combinaisons des sept faits du [lecteur sélectif](../../../../src/sic/relation-hypotheses.ts) et les 128 sous-ensembles de ses exigences. À candidat donné, huit contrats ont la même décision d’admission que le contrat complet. Un seul est minimal par inclusion, avec C02, C11, C13 et C25. Dans ce lecteur, C02 implique C01, C11 implique C08 et C24, et C25 implique aussi C24. Le test vérifie également l’absence de candidat.

**Précaution pour RS-06O.** Si un autre lecteur peut retirer une règle indépendamment des faits, les quatre conditions seules donnent sept faux accords sur les 128 ensembles d’identifiants possibles. Une preuve de C11 issue d’un autre contexte pourrait ainsi masquer l’absence de C08. Garder les dépendances, la provenance, les motifs de suspension et les sept noms pour le diagnostic. Le moteur distribué conserve son contrat actuel.

## Reproduction avec Node 24

Depuis la racine, réutiliser les journaux de M décompressés sous `<catalogue>`. Donner au journal de retrait un chemin neuf. Les modes et budgets sont vérifiés dans les deux bras.

```powershell
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE = 'complete'
$dir = 'docs/diagnostics/sic-raisonnement-symbolique/rs06n'
node "$dir/basis.mjs"
node --import "./$dir/cut.mjs" scripts/check-sic-chronological.mjs COMB,TEQU auto "<journal>" 1 sic active
node "$dir/verify.mjs" "<catalogue>" "<journal>" "$dir/resultats.json"
```
