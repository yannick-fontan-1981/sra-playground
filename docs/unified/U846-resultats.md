# U846b — Ce qui autorise une reprise

[Protocole](U846-protocole.md) · [Preuve native et diagnostics](evidence/U846b-native.json.gz) · [Registre](distillation/registre.md)

**Verdict.** La version complète retrouve les 40 parcours, 15 jeux, 117 niveaux et 4 074 commandes du lecteur expérimental U842 combiné. Aucune perte et aucun gain face à lui. Sur les vingt départs G3, quatre ouvertures rapportent cinq niveaux en 196 commandes. Le suivi explicite évite deux erreurs observées lors des retraits. U842 obtenait déjà ces crédits en conservant ses hypothèses. Les mécanismes étudiés restent expérimentaux. Les 40 parcours servent au développement.

## Trois premières divergences

- Sur LS19, le groupe mobile constitué de deux parties rejoint une forme de même couleur. Au quatrième retour, la frontière disparaît. Le premier suivi l'interprète comme perte de la seconde partie. Au geste 5 il descend au lieu de monter et perd le niveau. Vérifier l’ensemble du masque établit 48 pixels présents, 48 arrivées et 48 départs. Le même phénomène est retrouvé aux gestes 19, 21 et 30. La reprise du projet évite le faux retrait. Cette vérification est une mesure de compatibilité spatiale. Un double qui remplace l’objet au même instant reste possible.
- Sur AS66, tentative 6, quatre pixels changent dans le rectangle prévu. Ils appartiennent à une ligne de 48 pixels. L’analyse du voisinage détermine seulement que le phénomène dépasse l’emprise. La version sans voisinage réessaie en vain. Pas de crédit dans les deux versions.
- Sur LS20, la variante qui prend tout changement de l’image comme indice d’une nouvelle possibilité réessaie à gauche au geste 16 au lieu de partir à droite. Les reprises aux gestes 16 et 18 sont toutes deux réfutées. Le premier niveau est perdu. Ignorer tous les refus produit également une perte à partir du geste 16.

## Besoins et attribution

Le lecteur projette l’effet du geste sur chacun des participants reconnus. 94 retours de groupe ont été évalués, quatre par le masque. Aucun témoin de séparation avérée en natif. Les 17 refus enregistrés provoquent 27 réexamens, avec deux différences de contexte. Le traitement complet n’engage aucune reprise positive sur ces départs. Les trois suites de calcul, en un tour, par fermeture directe et par composition, conservent les commandes. L’intérêt du contrôle de portée est exposé par les pertes des variantes plus permissives. Aucune preuve ici d’une nécessité de la recherche composée en natif.

Dans les épreuves synthétiques, même service de prévisions et mêmes budgets. Une séparation contredit le groupe alors que la prévision principale tient. Le calcul construit les étapes de mouvement séparé puis de retrait du lien. Le contrôle en un tour conserve les deux parties à tort. Une partie déjà en place, une partie incomplète et une partie dont seule la frontière a changé sont distinguées. Le dernier cas conserve l’emprise.

Un changement local après refus fait naître un essai facturé, avec examen du coût, de la comparabilité du lieu et de la commande, de la nouveauté, de l’incertitude puis du droit de réessayer. La branche qui s’ouvre et celle qui reste fermée partagent exactement le même préfixe. Un franchissement et un échec. Aucun troisième essai après le nouvel échec. Une entrée réellement libérée par un événement plus étendu reste manquée. Ce filtre ne doit donc pas devenir un interdit universel. La substitution trompeuse reste indiscernable avant contact. Conserver l’essai négatif. Les concepts de changement local et d’empreinte sont fournis. Le choix de la liaison avec les points et le contrôle des projections dépendent des images. Aucune mémoire ne traverse ces départs.

## Comparaison générale

Les pertes du tableau se rapportent à U842 combiné, colonne de référence `prior`. Les deux dernières lignes sont indépendantes des apports U841 et se comparent aussi entre elles, à égalité de résultat. Le niveau manquant dans ces deux lignes préexistait donc à U846.

| Lecteur | Jeux | Niveaux | Gestes | Niv. G3 | Gestes G3 | Mêmes suites /40 | Masques retenus | Retraits | Reprises payées | Niv. perdus |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| prior | 15 | 117 | 4074 | 5 | 196 | 40 | 0 | 0 | 0 | 0 |
| strict | 15 | 116 | 4042 | 4 | 164 | 39 | 0 | 1 | 0 | 1 |
| anywhere | 15 | 116 | 4026 | 4 | 148 | 38 | 4 | 0 | 3 | 1 |
| patch | 15 | 117 | 4073 | 5 | 195 | 39 | 4 | 0 | 1 | 0 |
| stubborn | 15 | 116 | 4000 | 4 | 122 | 36 | 1 | 0 | 0 | 1 |
| passive | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| short | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| direct | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| flat | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| permuted | 15 | 117 | 4074 | 5 | 196 | 40 | 4 | 0 | 0 | 0 |
| alone | 15 | 116 | 4051 | 4 | 173 | 36 | 3 | 0 | 0 | 1 |
| legacy | 15 | 116 | 4051 | 4 | 173 | 36 | 0 | 0 | 0 | 1 |

Les reprises payées désignent la nouvelle enquête de validité, distincte du témoin d’insistance. Les 31 branches maximales restent sous le plafond de 32. Le compteur de transitions et de préparation passe de 11 070 811 à 11 080 258, soit +9 447 à suite inchangée. Sur 216 consultations G3, la décision du traitement prend 1,542 ms en médiane et 8,619 ms au p95, maximum 12,925 ms, cumul 480,393 ms. Génération 31,366 ms et révision 385,440 ms en cumul. Le témoin mesure 1,572 et 8,514 ms. Les temps en concurrence ne démontrent pas de gain de vitesse.

## Vérification et suite

Gel `7fbbcbe4e8d1bca97f39d57017f58f19fb2af0a4`. Les 520 départs et 52 761 commandes ont été vérifiés. Les deux références retrouvent les empreintes de U842. 136 tests, puis relecture du bilan avec empreinte `8d6d51568985171e83b3d40a05649a5fc5d513421546692567c2a30c3dd5c3d5`.

```sh
node --test tests/unified/continuity-window.test.mjs tests/unified/premise-challenges.test.mjs
node --max-old-space-size=9600 scripts/unified/window-results.mjs
```

Le prochain point ouvert en G3 est le cas d’une réécriture reconnue deux fois sans opération exploitable. M et R poursuivent séparément l’enquête sous risque dans C, avec apprentissage de la valeur des nouvelles lectures.
