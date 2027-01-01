# U772 · Ce qu’un effet permet d’éliminer

[Hypothèses avant mesure](U772-protocole.md) · [14 conditions sur A+B](evidence/U772b-native.json.gz) · [Test du projet réellement choisi](distillation/FT09-revision.md) · [Fiche](distillation/FT09.md) · [Relais précédent](U771-relais.md)

**Verdict de développement.** La révision de la portée des effets rétablit un niveau de FT09 si la première solution courte décide. Le classement informatif et cette révision se compensent ici. La version complète de K reste à 8/40 et 52/270 en 852 gestes. Les 40 parcours sont inchangés par rapport à U771. Les 32 départs sans décision restent sans décision. Aucun résultat sur de nouveaux jeux.

## Départager deux lois

Une case marquée peut modifier uniquement sa valeur, uniquement le voisin indiqué, ou les deux. Les sites admissibles et la règle de valeur viennent de la scène. Le développeur fournit les types de propagation et la règle de révision. L’absence d’un voisin retire au geste son pouvoir de distinguer un effet local d’un effet conjoint. Elle ne tranche pas la loi. La révision préserve le groupe des causes tout en ne comptant qu’une seule prévision pour leur effet commun.

| Geste depuis le départ | Conservation | Retrait après le même calcul |
|---|---|---|
| 63 | Clic (54, 40), seul le site 20 change. Conserver les deux lois. | Même clic, même effet, seule la cause locale est retenue. |
| 64 | Clic (6, 8), seul le site 0 change. Les écarts passent de 11 à 12. | Clic (46, 40), les sites 14 et 19 changent. L’hypothèse restante échoue. |
| 65 | Clic (6, 16), les sites 0 et 1 changent. Il reste 10 écarts et une seule portée compatible. | Arrêt, aucun geste supplémentaire. |
| Fin | 6/6 en 75 gestes | 5/6 en 64 gestes |

La différence commence dans la lecture du geste 63. L’examinateur vérifie l’égalité des propositions, de la commande exécutée, du coût après retour et des sites changés. Les deux conditions ont débité 29 branches et 28 027 unités de transition à cette occasion. Le même résultat est reproduit si le classement est calculé puis privé de son influence, ou si l’absence d’effet d’une loi distante est aussi envisagée. Ces répétitions concernent le même niveau.

| Niveaux FT09 | Retenir un seul représentant | Conserver toutes les causes compatibles |
|---|---:|---:|
| Premier projet court | 5 | 6 |
| Classement complet | 6 | 6 |

L’interaction vaut 6 − 6 − 6 + 5 = **−1**. Les deux modifications évitent chacune la même erreur. La combinaison ne perd aucun niveau par rapport à l’une ou l’autre. Le classement complet choisit (6, 16) d’emblée et départage les effets. L’autre voie paie le détour apparent pendant deux pas, mais termine en autant de gestes. Cette compensation est locale. À révision identique, se limiter au premier projet court sur les 40 jeux perd encore cinq niveaux sur CAVA et six sur ZIPP. L’effet du classement reste donc utile au-delà du diagnostic.

## Une prévision correcte peut cacher un mauvais plan

Au geste 26 le témoin court et le modèle complet cliquent en (22, 16). Une même commande peut figurer dans deux projets incompatibles. Le capteur classe en premier le passage du site 1 à la valeur 8, avec 11 écarts restants. Le témoin court retient une suite de 15 pas fondée sur la rotation inverse, qui prédit la valeur 12 et 10 écarts. Le premier effet du capteur est confirmé. Le projet qui justifiait le clic est démenti. Au tour suivant le témoin reconstruit un programme de 15 gestes et répète (22, 16) au lieu de (30, 16).

Le champ historique `status` mesure la première prévision et `continued` permet de réexaminer la suite. Aucun des deux ne prouve la validité de cette suite. [Le second contrôle](../../scripts/unified/projection-audit.mjs) rattache indépendamment chaque projection choisie au geste, à la mesure et à la reprise effective. Sur 1 006 décisions de FT09, huit occurrences du geste 26 révèlent cet écart et quatre du geste 64 sortent de toutes les prévisions. Le modèle complet retrouve 69 effets du projet et six crédits sans image. Le premier projet court corrigé a 68 accords, une révision et six crédits. Un crédit seul ne fournit pas une mesure des valeurs finales.

## Mesures des 560 parcours

10 524 gestes au total. Départ A, 1 jeu terminé et 8 niveaux gagnés sur 80. Départ B, 7 jeux et 44 niveaux sur 190. K complet a formulé 1 679 besoins et sélectionné 852 commandes, dont 326 en présence de plusieurs projets. Douze formes répertoriées interviennent dans les preuves. Le calcul direct à hypothèses égales et la permutation des sources retrouvent les mêmes décisions. Aucune attribution à la taille de l’atlas.

| Bras | Jeux | Niveaux | Gestes | Dév. | Recherches | Arêtes | Branches max. | CPU pilote s | CPU avec contrôles s | Médiane / p95 / max. en ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 8 | 52 | 852 | 25795 | 101 | 2093681 | 29 | 24,1 | 72,1 | 7,8 / 17,1 / 321,0 | 818 |
| prior | 8 | 52 | 852 | 25795 | 101 | 2093502 | 29 | 23,8 | 72,3 | 7,9 / 16,8 / 254,6 | 818 |
| direct | 8 | 52 | 852 | 25795 | 101 | 2093681 | 29 | 23,7 | 71,1 | 7,7 / 17,3 / 315,1 | 818 |
| permuted | 8 | 52 | 852 | 25795 | 101 | 2093681 | 29 | 24,7 | 72,7 | 8,4 / 19,5 / 273,7 | 818 |
| first | 6 | 41 | 682 | 24637 | 86 | 1855228 | 29 | 20,2 | 53,6 | 8,2 / 17,9 / 353,7 | 818 |
| early | 5 | 40 | 671 | 24638 | 87 | 1847167 | 29 | 19,5 | 53,3 | 8,0 / 17,6 / 321,5 | 818 |
| drop | 5 | 40 | 671 | 24638 | 87 | 1847315 | 29 | 19,7 | 52,5 | 7,8 / 16,8 / 305,4 | 818 |
| ranked | 8 | 52 | 852 | 25795 | 101 | 2093681 | 29 | 23,9 | 64,5 | 8,0 / 17,4 / 249,1 | 818 |
| unlinked | 6 | 41 | 682 | 24637 | 86 | 1868284 | 29 | 21,0 | 54,0 | 8,5 / 18,2 / 361,6 | 818 |
| neutral | 5 | 40 | 671 | 24638 | 87 | 1860291 | 29 | 21,0 | 54,9 | 8,1 / 18,3 / 403,1 | 818 |
| silent | 8 | 52 | 852 | 25795 | 101 | 2093710 | 29 | 24,5 | 65,8 | 8,3 / 17,3 / 284,2 | 818 |
| silentfirst | 6 | 41 | 682 | 24637 | 86 | 1855317 | 29 | 20,4 | 54,6 | 8,1 / 18,4 / 306,6 | 818 |
| silentdrop | 5 | 40 | 671 | 24638 | 87 | 1847404 | 29 | 19,3 | 52,4 | 7,9 / 17,7 / 249,9 | 818 |
| relative | 6 | 41 | 682 | 24637 | 86 | 1759292 | 29 | 20,0 | 53,3 | 8,1 / 18,5 / 335,7 | 818 |

Les temps par décision agrègent le choix, la projection du geste effectif et la réception. Le pic est le plus haut relevé par processus. La version complète ajoute 179 unités de transition, sans recherche supplémentaire par rapport à la version antérieure. Dix limitations de largeur et un refus de comparaison par manque de budget sont comptés. Les quatre travailleurs et les autres mesures concurrentes interdisent de conclure à un gain stable de vitesse.

## Contrôles et suite

[Source gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/3daa0e839558d73cb02a3d737644c8a21deae80a) et commandes de génération dans le [protocole](U772-protocole.md). Node 24.22.1. Les archives de U771 sont comparées événement par événement pour prior et early. Le journal d’examen reste séparé des entrées. Les 31 contrôles ciblés ont réussi.

```sh
node scripts/unified/projection-verdict.mjs
node scripts/unified/projection-audit.mjs
node scripts/unified/distillation-register.mjs
node --test --test-concurrency=2 tests/unified/common-projection-verdict.test.mjs tests/unified/common-projection-support.test.mjs tests/unified/common-relative-samples.test.mjs tests/unified/common-constraint-composition.test.mjs tests/unified/common-constraint-relay.test.mjs tests/unified/common-historical-verdict.test.mjs
```

Prochaine question pour C, une relation acquise dans une situation aide-t-elle à réviser un autre plan sans confondre ce qui est vrai du capteur et ce qui est nécessaire à l’intention retenue ? Contrôler les lois alternatives, les questions jamais départageables, les refus justifiés et la fausse analogie. Aucun accès au jury ni changement du pilote.
