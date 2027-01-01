# U813b · Préserver une autre possibilité à coût borné

[Protocole et diagnostic antérieur](U813-protocole.md) · [Source](https://github.com/yannick-fontan-1981/sra-playground/tree/ac9d4f486283210bc33cde3cfa448d7464f0e63a) · [Preuves actives](evidence/U813b-native.json.gz) · [Contrôle passif](evidence/U813b-retention.json.gz) · [SS07](distillation/SS07.md#u813) · [SERI](distillation/SERI.md)

**K9i termine 14/40 parties et 103/270 niveaux sur les 40 ouvertures de développement.** Il conserve la totalité des 39 parcours de K8 hors SERI. Le parcours de SERI est celui de K9. Les 38 autres que SS07 et SERI sont identiques aux deux contrôles. Les événements des deux témoins sont revérifiés contre les archives K8 et K9. Les commandes et jugements du direct et de la permutation concordent. Le pilote ordinaire et le jury restent intacts.

| Départs | Jeux | Niveaux | Gestes | Images initiales interprétées | Premières décisions |
|---|---:|---:|---:|---:|---:|
| A | 5/10 | 45/80 | 2 437 | 10 | 10 |
| B | 9/30 | 58/190 | 1 084 | 10 | 9 |
| A+B | 14/40 | 103/270 | 3 521 | 20 | 19 |

## Causalité de la récupération

Sur SS07, le compteur du premier calcul au huitième niveau passe de 107 740 à 104 443, contre 104 148 sans aucun nouveau lecteur. L'index coûte donc 295 transitions et évite une consultation de 3 592. Au geste 567, la capacité restante après la décision est de 2 983. Avec une consultation complète elle était de 44 après l'arrêt anticipé. Aucune hypothèse d'expression n'a besoin d'être formulée sur cette partie.

Quand les deux modes de saisie sont disponibles, exclure une seule des deux lectures ne dispense pas d'étudier l'autre. L'interaction vaut 8 − 7 − 7 + 7 = **+1 niveau**. C'est une complémentarité de deux conditions d'économie, sans nouvelle victoire face à K8 sur SS07. Sur SERI, quatre fois six niveaux et interaction nulle.

| Condition | SS07 | Gestes SS07 | Jeux | Crédits | Gestes | Identiques à K9i | Développements | Transitions | CPU, s | p95, ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 8 | 567 | 14 | 103 | 3521 | 40 | 389538 | 9293620 | 65,06 | 13,624 |
| prior | 7 | 566 | 13 | 102 | 3520 | 39 | 387199 | 9685709 | 60,84 | 13,866 |
| base | 8 | 567 | 13 | 97 | 3497 | 39 | 390142 | 8971348 | 62,75 | 13,401 |
| lattice | 7 | 566 | 13 | 102 | 3520 | 39 | 387199 | 9529770 | 62,64 | 14,128 |
| bridge | 7 | 566 | 13 | 102 | 3520 | 39 | 387654 | 9542244 | 59,81 | 13,26 |
| direct | 8 | 567 | 14 | 103 | 3521 | 40 | 389538 | 9293620 | 60,77 | 12,908 |
| permuted | 8 | 567 | 14 | 103 | 3521 | 40 | 389538 | 9293620 | 62,33 | 14,292 |

280 départs et 24 620 gestes rejoués. K9i obtient 17 premiers crédits, aucun undo ni reset. 29 branches maximum et 16 formes citées. Trois coupures contre quatre pour K9. Les transitions baissent de 4,0 % entre K9 et K9i. Le CPU total du pilote augmente de 60,84 à 65,06 s sur ces passages concurrents. p95 mesuré sur les décisions complètes, pic à 1 936 ms. Aucun avantage général de vitesse établi.

## Contrôle de la perception à chaque geste de H

La campagne passive mesure le coût d'un usage beaucoup plus fréquent. Les empreintes d'entrée et de retour sont vérifiées. Même parcours de 7 078 commandes, trois interventions d'hôte hors mesure. La nouvelle lecture est relancée indépendamment depuis ces observations. Le registre [U811](U811-resultats.md) fournit les mesures de la condition antérieure.

| Sur 7 075 observations | Lecture U811 | Lecture filtrée |
|---|---:|---:|
| Lectures reconnues | 213 | 213 |
| Questions issues de la modélisation | 184 | 184 |
| Coupures du budget | 525 | 30 |
| Transitions facturées | 26 931 907 | 8 709 498 |

Zéro lecture perdue, ajoutée ou modifiée. 4 245 186 opérations d'index dénombrées avant le contrôle de capacité. Les 30 coupures restantes sont sur le parcours passif de SS07, dont 26 dans le filtre lui-même. Une lecture interrompue ne démontre pas l'absence de sens. Ce test ne justifie pas de lancer une analyse coûteuse à chaque geste.

## Reproduction

```sh
node --test --test-concurrency=2 tests/unified/common-symbol-observations.test.mjs tests/unified/common-symbol-survey.test.mjs tests/unified/common-expression.test.mjs tests/unified/common-secondary.test.mjs tests/unified/common-activation.test.mjs tests/unified/common-expression-verdict.test.mjs tests/unified/common-symbol-index.test.mjs
node --max-old-space-size=8192 scripts/unified/indexed-verdict.mjs
node scripts/unified/index-retention.mjs
node scripts/unified/distillation-register.mjs
```

Le prochain écart ouvert est la réalisation d'une relation dont les exemples ou la conséquence sont modifiables. Les contrôles devront séparer perception, acquisition des substitutions, lecture inverse et vérification d'une réalisation déjà construite.