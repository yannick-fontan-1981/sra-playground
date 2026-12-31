# U699b · Garder une prévision à partir de ses retours antérieurs

[Gel U699a](https://github.com/yannick-fontan-1981/sra-playground/commit/a3a5c68c89e94767737dabbe5ab698deb308e850) · [Sélections et résultats](evidence/U699b-choices.json.gz) · [Prévisions U698b](evidence/U698b-previews.json.gz) · [Expérience](../../scripts/unified/effect-judgments.mjs).

## Verdict

Les deux nominations apprises gagnent 218 points sur le relais historique si une erreur coûte autant qu’une réussite. Sur 2 720 retours, 99 erreurs deviennent justes, 124 conduisent à s’abstenir. En sens inverse 14 confirmations deviennent fausses et 76 sont abandonnées. Le solde des confirmations est de +9. À poids égal par niveau, la couverture correcte diminue. Hors des deux contributions les plus fortes, LS19 et LS20, le solde est de −60 confirmations, +76 points. Cette dernière coupe décrit la concentration du résultat après observation.

Une prévision plus étroite peut être exactement vérifiée tout en décrivant moins de changements. Sur LS20, commande publique 12, la loi de transport axial a réussi neuf fois sur neuf et le fragment cinq fois sur cinq. Les deux nominations apprises préfèrent la première, 15 pixels vérifiés sur 15. Le relais historique prévoyait 50 pixels et en retrouve 45. Le premier est plus fiable au sens du test. Le second décrit bien plus de l’image. Confier le contrôle au seul gagnant du test ferait perdre cette distinction. Aucun geste n’a été proposé au pilote.

## Comparaison des budgets de sélection

Première colonne de mesure, prévisions partielles entièrement vérifiées selon les exigences de chaque source de U698b. Puis erreurs, abstentions, différence justes moins fausses, images entièrement prévues, pixels vérifiés sur annoncés, taux de confirmations en % à poids égal par jeu puis par niveau, consultations de l’atlas et 95ᵉ centile en microsecondes de la sélection et de la mise à jour. Temps sur les 2 910 commandes, en ordre tournant sur une exécution, hors production des prévisions et hors notation. Les 190 crédits n’ont pas de retour comparable.

| Méthode | Justes | Fausses | Abst. | Solde | Images | Pixels | Jeu | Niveau | Appels | p95 µs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Historique | 1132 | 372 | 1216 | 760 | 320 | 34548/39298 | 29,43 | 28,93 | 0 | 2 |
| Porteurs | 1311 | 516 | 893 | 795 | 48 | 19642/24049 | 32,65 | 31,10 | 0 | 1 |
| Relais historique | 1549 | 548 | 623 | 1001 | 340 | 41471/48379 | 41,79 | 41,06 | 0 | 1 |
| Relais porteurs | 1490 | 607 | 623 | 883 | 124 | 22672/28325 | 40,56 | 39,51 | 0 | 1 |
| Toutes les hypothèses | 1550 | 352 | 818 | 1198 | 259 | 24178/29093 | 40,13 | 39,15 | 4571 | 123 |
| Calcul direct | 1550 | 352 | 818 | 1198 | 259 | 24178/29093 | 40,13 | 39,15 | 0 | 62 |
| Sans contexte | 1506 | 372 | 842 | 1134 | 290 | 26477/31916 | 39,31 | 38,49 | 0 | 23 |
| Choix obligatoire | 1603 | 490 | 627 | 1113 | 277 | 25177/31081 | 41,98 | 41,15 | 4571 | 120 |
| Deux nominations | 1558 | 339 | 823 | 1219 | 282 | 24191/28851 | 40,20 | 39,49 | 2688 | 64 |
| Retour choisi seul | 1436 | 345 | 939 | 1091 | 230 | 24255/29222 | 38,18 | 37,23 | 1798 | 52 |
| Gini seul | 1555 | 360 | 805 | 1195 | 254 | 24079/29026 | 40,44 | 39,33 | 4571 | 117 |
| Porteurs appris seuls | 1251 | 308 | 1161 | 943 | 44 | 19350/23033 | 31,51 | 29,96 | 3423 | 99 |

L’option complète apporte 44 confirmations et évite 20 erreurs face à la même estimation par type sans contexte. Elle mobilise une forme de l’atlas, `reasoning.induction.decision`, avec au plus six appels en un tour et une partition utilisée pour le verdict de 773 retours. Le calcul direct retrouve les mêmes estimations et les mêmes choix à chaque tour. Par rapport à l’apprentissage sur le seul retour choisi, observer aussi les rivales apporte 114 confirmations pour sept erreurs supplémentaires. En revanche, ouvrir le choix à toutes ces rivales coûte huit confirmations et treize erreurs de plus par rapport aux seules nominations. Le test de validation de la partition n’apporte que trois points nets face à Gini seul.

La mémoire du sélecteur est vidée au crédit et aux frontières de commande hôte. Les prévisions U698b restent celles de leurs producteurs historiques, y compris leur mémoire propre. Chaque bras scelle sa préférence avant la lecture des verdicts. On mesure ici le choix d’une prévision sur des commandes imposées. Le surcoût du sélecteur s’ajoute aux producteurs instrumentés séparément. Il reste à partager un budget en ligne, à déterminer quelle propriété est nécessaire au projet et à obtenir une action utile.

## Les 30 jeux de développement B

Nombre de retours mesurables puis confirmations et erreurs, dans cet ordre. Les autres retours sont des abstentions.

| Jeu | Retours | Historique | Relais historique | Toutes | Deux nominations | Sans contexte |
|---|---:|---:|---:|---:|---:|---:|
| AMZE | 28 | 6 / 0 | 21 / 0 | 19 / 0 | 21 / 0 | 19 / 0 |
| AS66 | 69 | 13 / 21 | 17 / 29 | 16 / 23 | 14 / 19 | 16 / 20 |
| CATL | 46 | 0 / 8 | 0 / 14 | 1 / 9 | 1 / 9 | 1 / 9 |
| CATR | 27 | 9 / 0 | 10 / 0 | 12 / 0 | 10 / 0 | 12 / 0 |
| CAVA | 78 | 40 / 0 | 48 / 4 | 39 / 2 | 48 / 3 | 36 / 1 |
| CONN | 35 | 29 / 0 | 29 / 0 | 29 / 0 | 29 / 0 | 29 / 0 |
| DAME | 53 | 15 / 5 | 19 / 10 | 22 / 9 | 20 / 8 | 21 / 10 |
| DICO | 56 | 23 / 0 | 32 / 3 | 32 / 2 | 32 / 3 | 32 / 2 |
| DNOI | 53 | 18 / 13 | 20 / 19 | 17 / 18 | 17 / 16 | 18 / 18 |
| FITE | 41 | 10 / 4 | 24 / 8 | 25 / 6 | 21 / 7 | 24 / 7 |
| FT09 | 69 | 10 / 0 | 59 / 0 | 59 / 0 | 59 / 0 | 59 / 0 |
| HOLE | 65 | 11 / 9 | 13 / 15 | 8 / 11 | 8 / 11 | 8 / 11 |
| LOGI | 10 | 4 / 0 | 4 / 0 | 4 / 0 | 4 / 0 | 4 / 0 |
| LS19 | 328 | 157 / 47 | 268 / 51 | 306 / 13 | 304 / 14 | 304 / 15 |
| LS20 | 404 | 242 / 61 | 325 / 65 | 360 / 28 | 358 / 29 | 346 / 40 |
| MEMO | 54 | 2 / 2 | 2 / 10 | 2 / 8 | 2 / 6 | 2 / 8 |
| MIND | 74 | 13 / 20 | 18 / 23 | 13 / 17 | 13 / 16 | 13 / 19 |
| REWI | 12 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| RLAI | 10 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| SB26 | 116 | 50 / 43 | 50 / 52 | 40 / 50 | 40 / 50 | 40 / 50 |
| SC25 | 121 | 58 / 21 | 58 / 24 | 50 / 22 | 57 / 24 | 44 / 22 |
| SEQN | 41 | 0 / 0 | 3 / 7 | 3 / 6 | 3 / 6 | 3 / 6 |
| SERI | 18 | 0 / 0 | 1 / 0 | 1 / 0 | 1 / 0 | 1 / 0 |
| SKBN | 107 | 27 / 8 | 89 / 10 | 88 / 2 | 93 / 2 | 87 / 12 |
| SS02 | 436 | 275 / 54 | 305 / 112 | 292 / 79 | 290 / 68 | 277 / 76 |
| STCK | 35 | 0 / 4 | 3 / 9 | 3 / 5 | 3 / 5 | 3 / 5 |
| SYME | 72 | 11 / 21 | 20 / 35 | 8 / 16 | 4 / 17 | 3 / 13 |
| THER | 19 | 10 / 1 | 10 / 1 | 9 / 2 | 9 / 2 | 9 / 2 |
| TR87 | 148 | 12 / 30 | 12 / 47 | 4 / 24 | 8 / 24 | 7 / 26 |
| ZIPP | 95 | 87 / 0 | 89 / 0 | 88 / 0 | 89 / 0 | 88 / 0 |

## Vérification

Depuis cette révision, utiliser Node 24. Le contrôle reproduit toutes les estimations, décisions, empreintes et notes hors chronométrage. Il compare les valeurs JSON du relevé, où un attribut indéfini est absent. Le premier contrôle de la révision de gel échouait sur la présence de cet attribut en mémoire. L’archive produite au gel est conservée sans modification.

```sh
node --test tests/unified/effect-reliability.test.mjs
node scripts/unified/effect-judgments.mjs check docs/unified/evidence/U699b-choices.json.gz
```

Pour un autre chronométrage, utiliser `run` avec une destination neuve hors de l’arbre de travail propre. L’empreinte des sources de U698b est vérifiée. Aucun droit supplémentaire d’accès aux jeux, aucune modification du témoin ou du masque.
