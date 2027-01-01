# U826b · Une nouvelle lecture sans emploi natif

[Protocole](U826-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/82920663abf4e5e4490354dfa83e40f227d8e964) · [Sept bras et preuves](evidence/U826b-native.json.gz) · [Table de distillation](distillation/registre.md) · [Contrôle synthétique](U825-resultats.md)

**Aucun gain sur les départs natifs autorisés.** Les 40 suites d'actions et retours du modèle reproduisent celles de U822. Les tentatives de déduire une unité à partir de groupes ne produisent aucune nouvelle lecture admise. La version précédente reste disponible. Les 40 départs de développement ont été rejoués pour chacun des sept bras. Tous partent de la première image et se passent du secours H. Aucun apprentissage entre jeux.

| Population | Jeux | Niveaux | Gestes | Décisions examinées | Développements | Arêtes | Pic de branches |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 5/10 | 45/80 | 2 437 | 2 442 | 371 120 | 6 613 326 | 25 |
| B | 10/30 | 64/190 | 1 233 | 1 253 | 45 547 | 3 426 975 | 29 |
| A+B | 15/40 | 109/270 | 3 670 | 3 695 | 416 667 | 10 040 301 | 29 |

Les consultations supplémentaires de géométrie coûtent 151 arêtes sur sept décisions de DIM6 et 76 sur six de SERI. Aucune ne donne une hypothèse utilisée. Les 3 695 consultations incluent 25 arrêts sans geste. Vingt ouvertures ne trouvent pas d'opérateur applicable. Cinq parcours s'interrompent à une limite de calcul. Sur les 3 670 gestes, 390 ont plusieurs premières commandes possibles. La concordance avec le motif de décision est à examiner séparément. Aucun undo ou reset n'a été commandé.

**Rectification U826c.** La première édition a pris le nombre de retours avec image pour le nombre de prévisions confirmées. Le [contrôle par retour et par prévision](../../scripts/unified/decision-account.mjs) distingue les deux. Les 3 561 retours avec image portent 3 569 prévisions, dont 3 535 confirmées, 27 contredites et 7 non mesurables. Huit images portent deux prévisions. Une image confirme un aspect et en dément un autre. Les 109 crédits terminaux donnent 20 confirmations et 89 conclusions non mesurables. Le décompte corrigé conserve l'archive, les scores, les gestes et toutes les mesures de coût.

| Bras | Jeux | Niveaux | Gestes | Arêtes | p95 lecteur en ms |
|---|---:|---:|---:|---:|---:|
| U822 rejoué | 15 | 109 | 3 670 | 10 040 074 | 16,14 |
| Unité commune | 15 | 109 | 3 670 | 10 040 301 | 16,28 |
| Signe isolé | 15 | 109 | 3 670 | 10 041 316 | 18,59 |
| Réessai simple | 15 | 109 | 3 670 | 10 033 640 | 17,66 |
| Sans mémoire entre niveaux | 14 | 107 | 3 650 | 9 935 396 | 19,02 |
| Direct | 15 | 109 | 3 670 | 10 040 301 | 16,41 |
| Permutation des producteurs | 15 | 109 | 3 670 | 10 040 301 | 17,20 |

Seul le retrait de la mémoire change une trajectoire. TR87 passe de 6 à 4 crédits, comme dans [U822](U822-resultats.md). Les 25 670 gestes de la campagne ont été contrôlés. L'audit des transitions de correspondance, exécuté à part sur les parcours concernés, retrouve exactement les [mesures précédentes](evidence/U822b-readings.json.gz) sous chaque politique homologue. Pour le lecteur, la médiane est de 9,18 ms et le maximum atteint 1 903 ms. Le CPU du pilote est de 81,37 s, le CPU de l'essai de 186,84 s, sous concurrence de quatre travailleurs. Le pic mémoire du travailleur inclut les parties précédentes et ne permet pas d'attribuer un écart à la déduction de maille.

## Deux sens de la distillation

- Du particulier au général, les [quinze fiches et renvois K10](distillation/K10.md) conservent leurs preuves et limites. Les 40 nouvelles réussites **de couples synthétiques** dans U825 proviennent d'un élargissement programmé de la perception. Un seul signe isolé suffit à expliquer le gain dans cette famille.
- Du général au particulier, la reconstruction sans signe isolé a été vérifiée sur un contrôle construit. La lecture n'est utilisée sur aucun des 40 départs natifs. Aucune acquisition durable supplémentaire. L'essai restant concerne le transfert à des groupes inédits sans signe isolé et le risque de reconnaître à tort un groupement fortuit.

Aucun changement du défaut, de U447z ou du jury. Pas de candidature. La priorité pour les gains natifs reste le lien entre observation, condition non satisfaite et moyen d'agir, avec mesure du coût de génération.

## Reprise

Après l'exécution du [protocole](U826-protocole.md), sur une copie où le fichier de sortie n'existe pas, lancer `node --max-old-space-size=4608 scripts/unified/native-unit-results.mjs docs/unified/evidence/U826b-native.json.gz ../u-lab/U826-matrix`. Pour revérifier directement les preuves distribuées, `node --max-old-space-size=4608 scripts/unified/native-unit-results.mjs --replay` et `node --max-old-space-size=4608 scripts/unified/distillation-register.mjs`. Le résultat vérifié porte l'empreinte `d03d34aa2c56bacf1809b66df2e2aa3b24219a0eaba1ff5329b795a9cc7496ec`.