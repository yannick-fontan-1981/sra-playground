# U822b · La question est-elle apparue sur les départs natifs ?

[Protocole](U821-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/ecaeec25238c5b481cd923c987c076217526f354) · [480 parcours](evidence/U822b-native.json.gz) · [Relecture des transitions](evidence/U822b-readings.json.gz) · [Fiche de TR87](distillation/TR87.md#u822) · [Registre](distillation/registre.md)

**Même résultat que K10 en lecteur isolé, 15/40 et 109/270.** Les 3 670 gestes et leurs retours sont identiques sur les 40 trajectoires du candidat. Aucune victoire nouvelle. La capacité supplémentaire d'imaginer un exemple modifié lorsque le domaine accessible est insuffisant n'est sollicitée sur aucun de ces 40 parcours normaux. Le gain d'[U821 en développement synthétique](U821-resultats.md) ne se transpose donc pas au score natif de cet essai.

| Ensemble | Jeux terminés | Niveaux | Départs avec crédit | Gestes | Développements | Arêtes | Branches max. |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 5/10 | 45/80 | 8 | 2 437 | 371 120 | 6 613 175 | 25 |
| B | 10/30 | 64/190 | 10 | 1 233 | 45 547 | 3 426 899 | 29 |
| A+B | 15/40 | 109/270 | 18 | 3 670 | 416 667 | 10 040 074 | 29 |

En A, cinq parcours interrompus par le calcul. En B, vingt sans opérateur associé. Les deux ensembles restent ceux du développement. Aucun chargement d'un spécialiste, aucun secours, aucune expérience entre jeux. Les [quinze réussites de K10](distillation/K10.md) sont reconduites sans nouveau décompte.

## Quand le besoin existe-t-il ?

Seul TR87 sollicite la relation. Sur 149 commandes, 40 changent le foyer, 18 mettent à l'épreuve une valeur incertaine, 85 substitutions sont lues et conformes, six crédits sont annoncés. Les six dérivations sont vérifiées séparément. L'image après crédit demeure inconnue. 51 occasions concernent des exemples modifiables. Les domaines ordinaires ou les autres conditions préalables ne déclenchent jamais la recherche supplémentaire. Sur 109 occasions de prévoir le délai, 103 ont une image de retour. 97 prévisions renseignées et exactes, sans aucun silence. La prédiction de délai ne change aucune commande.

**Privation.** Retirer uniquement la transmission des lois entre les niveaux de la relation ramène le lecteur à 4/6 sur TR87, 14/40 et 107/270 au total. Premier geste différent de la configuration avec mémoire au 84ᵉ. À partir du 97ᵉ et jusqu'au 112ᵉ inclus, seize projections hypothétiques donnent toutes un besoin. Quatre réutilisent la question. L'ensemble des supports encore à éprouver se resserre de quatre à un. Au terme des 129 gestes, le niveau courant a reçu 33 gestes. La projection présente exige encore neuf modifications pour deux gestes restants, et aucune commande n'est proposée.

| Comparaison à privation égale | Niveaux de TR87 | Gestes par niveau atteint | Total |
|---|---:|---|---:|
| [K10 sans transmission](U814-resultats.md), `forget` | 4 | 17, 30, 26, 23, 13 | 109 |
| U822 sans transmission, `memory` | 4 | 17, 30, 26, 23, 33 | 129 |

Première divergence entre ces deux privations au geste 102, 1 devient 4. La nouvelle version inclut également la fenêtre de réponse. Aucune absence de changement n'a été observée. L'effet total est vingt gestes supplémentaires sans bénéfice de crédit. Ce résultat invite à mesurer la faisabilité du plan après l'enquête et à isoler la sélection d'une question de la possibilité de financer le projet.

## Comparateurs et coût

Les dix conditions `model`, `prior`, `timing`, `imagined`, `passive`, `simple`, `first`, `pool`, `direct` et `permuted` conservent toutes les trajectoires. Le gel des exemples (`rigid`) descend à 14/40, 107/270, 3 619 gestes dont 98 sur TR87. La privation de mémoire (`memory`) donne 3 650 gestes au total. 43 969 gestes sur les douze conditions. Les contrôles de retrait partent des mêmes images et graines. Le pilote complet H reste séparé du lecteur.

Candidat, 3 695 consultations, 390 commandes en présence de plusieurs propositions admissibles selon le compteur du banc. Aucun undo ou reset. 232 recherches de chemin, 127 enquêtes, 152 sondes, 90 994 tests, contre 90 467 tests et 10 033 413 arêtes pour le témoin K10. Temps actif cumulé 42,63 s. Médiane 7,589 ms, p95 15,127 ms, maximum 1 535,33 ms. La projection seule atteint 1 532,17 ms. Le calcul direct fournit les mêmes gestes avec un p95 à 13,551 ms. Le CPU cumulé des tâches est de 153,8 s contre 151,9 pour le témoin et 144,0 en direct. Les campagnes concomitantes ne permettent aucune attribution de vitesse.

```sh
node scripts/unified/deficit-study.mjs ../u-lab/U822-matrix model,prior,timing,imagined,passive,simple,first,pool,rigid,memory,direct,permuted 4
node --max-old-space-size=8192 scripts/unified/deficit-verdict.mjs
node --max-old-space-size=8192 scripts/unified/deficit-readings.mjs
node scripts/unified/distillation-register.mjs
node --test --test-concurrency=2 tests/unified/deficit-verdict.test.mjs tests/unified/term-deficits.test.mjs tests/unified/common-term-readings.test.mjs
```

La première commande nécessite le gel propre. Le vérificateur prend facultativement deux arguments, le fichier neuf à créer et le dossier de collecte. Le second décodage réévalue les images par rejeu sur les seuls départs admissibles. Douze tests. Cette mesure est antérieure à la correction des grands domaines d'U824. Aucun changement de l'historique, de l'accès au jury ou du défaut.