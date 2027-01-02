# U934b · Un porteur occupé et le prix d’un autre chemin

[Prévision et protocole U934a](U934-protocole.md) · [Code de l’essai](https://github.com/yannick-fontan-1981/sra-playground/commit/9658d9eecbc3c7fe94199ad20b96c78739beb5c6) · [560 épisodes, offres et réceptions](evidence/U934b-availability.json.gz) · [Vérification des comptes](../../scripts/unified/relational/resource-results.mjs) · [Séquence du changement](../../scripts/unified/relational/resource-effects.mjs) · [Vingt chantiers](U932-suivi.md)

**C construit et isolé.** Un gain sur 48 situations ordinaires, aucune perte de réussite, quatre raccourcis. Sur huit jumeaux à loi différente, aucun gain et quinze gestes de plus. Les groupes sont apparentés. Le changement est reproductible sur le nouveau tirage d’une même famille de problèmes. Aucun nouveau niveau natif, aucun effet établi hors de cette famille. Le modèle et la combinaison sont enseignés. K calcule localement qui est engagé, quelles conditions dépendent de lui et où il doit agir.

## Résultat brut sur les mêmes 48 entrées

| Intervention | Réussites | Gestes | Développements | Transitions |
|---|---:|---:|---:|---:|
| K+ ordinaire | 31 | 828 | 322 340 | 3 106 991 |
| Diagnostic payé sans autorité | 31 | 828 | 303 834 | 3 149 811 |
| Ni engagement ni prix du détour | 31 | 828 | 303 834 | 3 149 811 |
| Engagement seul | 32 | 841 | 287 909 | 2 943 836 |
| Prix du détour seul | 31 | 820 | 304 735 | 3 152 643 |
| Deux relations | 32 | 833 | 288 810 | 2 946 668 |
| Calcul direct équivalent | 32 | 833 | 288 810 | 2 946 668 |
| Sans report | 32 | 841 | 288 268 | 2 909 894 |
| Sans report, proximité seule | 32 | 841 | 288 500 | 2 910 231 |
| Sans report, pénurie seule | 31 | 820 | 307 185 | 3 136 222 |

La prévision de gain avec un porteur déjà employé est confirmée sur une situation. Le simple classement par proximité sans report retrouve ce score. Le calcul des obligations rend compte du moment où la préférence a de l’intérêt. Sa supériorité pour gagner reste à établir. Le prix du détour rend huit gestes sur quatre entrées avec deux coupures, au prix de 901 développements et 2 832 transitions de plus que l’engagement seul. L’interaction factorielle est nulle sur les quatre mesures pour chaque entrée. Les deux termes aident dans des circonstances disjointes. Le calcul direct produit les mêmes preuves de décision et les mêmes retours dans les 56 cas.

Sur les 48, le diagnostic est disponible dans 24 situations, pour 26 consultations. Quatre autorisent le positionnement malgré un surplus apparent, huit l’écartent malgré une marge nulle. Onze profils de dépense et six projets changent par rapport au calcul payé sans autorité. Six premières commandes divergent après un préfixe identique. Les seize occupations présentes dès l’ouverture réussissent sans recourir à ce diagnostic. Elles n’en prouvent pas la qualité. Les huit situations à deux coupures sans voie secondaire échouent dans toutes les conditions.

## D’une décision à la suivante

Sur l’entrée 28, avant le geste 5, une charge occupe le site 81. Deux charges semblent disponibles et une seule doit combler une coupure. Retirer l’accès rend la destination 103 inaccessible dans la marche optimiste. La destination 66 reste accessible. Le modèle réévalue la disponibilité de la seconde charge et le projet à la même image et aux mêmes soldes. Le calcul de remplacement fait 199 contrôles. Les douze premiers gestes restent identiques. Au geste 13, la sélection en (19, 19) remplace la direction 2. La charge cède sa place à un acteur avant 17, le site est libre avant 18, la traversée est équipée avant 20 et un acteur occupe de nouveau le site avant 24. Réussite en 31 gestes. Sans autorité, la charge conserve sa place, le calcul s’arrête après 20 gestes. L’écart atteint 197 872 transitions économisées. L’autre changement de commande de ce type, entrée 35, ajoute deux gestes à une réussite conservée.

Sur l’entrée 13, le détour conserve le minimum de deux charges au premier calcul. Le changement de commande intervient au geste 5, de 3 à 2. La réussite passe de 27 à 25 gestes. Les entrées 20, 34 et 48 gagnent aussi deux gestes chacune. À l’inverse, sur 29, jumelle de 28, l’action supplémentaire ne produit aucun passage et la suite coûte quinze gestes de plus.

## Ce qui manque pour réviser une loi

Les huit jumelles ont les mêmes apparences et les mêmes prévisions que leurs sources jusqu’au premier retour divergent. Sur six, la charge disparaît et la surface attendue n’apparaît pas. Les cinq prévisions à une hypothèse et celle à quatre hypothèses sont démenties. Sur l’entrée 10, deux possibilités de mouvement conservaient la charge. Toutes celles qui la consommaient ajoutaient un passage. Aucune ne représente la disparition seule. Le nombre de possibilités reste inchangé dans les six cas, suivis de 80 gestes. Deux paires ne rencontrent jamais l’effet distinctif. Ces 80 gestes ne sont pas tous nécessairement évitables au vu des seuls pixels.

**Contrôle ajouté après le tirage, examinateur seul.** Une marche relâchée autorise une charge quelconque à équiper chaque coupure visitée. Elle place gratuitement les autres acteurs et les charges restantes sur les commandes d’accès. Le voyageur ne peut tenir un interrupteur éloigné pendant le passage. Si une destination reste inaccessible dans ce calcul optimiste, la scène est impossible. Ce contrôle exclut exactement les huit situations ordinaires à deux coupures sans détour et les huit absorptions. Il ne certifie pas la faisabilité des autres. Les dénominateurs initiaux sont conservés. Les essais unitaires opposent cette borne à la recherche exacte sur 720 arrangements courts et incluent un faux espoir de la relaxation. La prochaine épreuve devra prévoir une situation démentie mais récupérable pour distinguer révision utile et arrêt automatique.

## Coûts, filiation et statut des preuves

9 649 commandes et leurs retours revérifiés, aucun épisode relancé, 18 branches maximum sur 32. Pour les 48 ordinaires, le calcul actif consomme 59,475 s CPU lecteur, le témoin payé 61,691 s et l’ordinaire 60,990 s. Maximum résident lecteur respectif 179 500, 237 396 et 257 864 Kio. Le calcul actif comprend 189 077 transitions de réception. Par rapport au témoin payé, il économise 15 024 développements et 203 143 transitions, pour cinq gestes de plus. Sur les huit absorptions, 141 gestes contre 126, 1 588 011 transitions contre 1 722 857. Deux travailleurs, pas de conclusion générale de vitesse.

* **N1 et N2.** Réemploi de la marche marginale et du positionnement de K. Le parent fourni distingue quantité, disponibilité et coût d’un accès de substitution. La descente forme ici une obligation temporaire sur un porteur. Les usages voisins concernent le maintien de l’accès et le choix d’un détour. La ressemblance avec les réservations de [Pico](U918-pico.md) est fonctionnelle. Aucune filiation automatique depuis Pico n’est déduite de ce résultat.
* **G, M, R et E.** Le besoin et la liaison aux charges se forment dans le modèle. La mise en relation des deux calculs provient du développement. L’attente de formation du passage peut être réfutée sans enrichir la classe des lois. La sélection dynamique de la paire avant projection n’est pas établie.
* **S, A et PC.** La circonstance reconnue au geste 5 change une décision différée. Le calcul avant le geste est distinct de la justification après le trajet. Le contrôle d’impossibilité est postérieur. Le maintien d’une preuve et du financement de sa réception comme deux fonctions concurrentes reste une hypothèse N3, sans résultat réflexif sur ce tirage.

~~~sh
node --test tests/unified/committed-stock.test.mjs tests/unified/resource-upper-bound.test.mjs
node --max-old-space-size=3584 scripts/unified/relational/stock-effects.mjs
node --max-old-space-size=3584 scripts/unified/relational/resource-effects.mjs
~~~

Le dernier contrôle reconstruit les 560 trajectoires depuis les commandes, les images produites et les six soldes, valide le gel et les reçus, puis vérifie les comparaisons et les contre-exemples. Les deux archives restent hors décision. Aucune mémoire n’est transmise au pilote natif.
