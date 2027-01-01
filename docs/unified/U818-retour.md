# U818 · Garder une relation quand un effet tarde

[Diagnostic U817](U817-diagnostic.md) · [Mémoire locale](../../src/gsa/knowledge/common/operation-window.mjs) · [Comparaison](../../scripts/unified/correspondence-silence.mjs)

**Sur les 13 problèmes de développement dont 11 solubles, K10 en gagne huit. Garder la relation et permettre une seconde mesure en gagne onze.** Une règle simple de répétition bornée en gagne aussi onze. L’estimation du délai selon la position économise deux commandes face à cette règle sur l'ensemble des deux vues. Ce faible avantage construit demande confirmation.

### La décision après le retour

La vérification exige la même sélection, le même menu, toutes les valeurs stables et une image identique pixel par pixel. Une différence invisible dans le quotient des formes ne suffit pas à invoquer le silence. Une commande sans effet visible contredit la prévision. La liaison entre les termes reste disponible.

Une nouvelle occasion utilise la mémoire du site, de la valeur composée et de la commande. Quand une expérience doit être différée, la recherche retire l’arc concerné de son domaine courant et recalcule les chemins encore accessibles, y compris un chemin plus long vers la même valeur. Un autre porteur de la même valeur demeure utilisable. Les développements et les transitions sont débités. Les refus restent conditionnels et locaux à l’épisode. Une observation directe positive lève le refus. Les délais et les refus ne passent pas au niveau suivant.

L’estimation utilise le nombre de commandes identiques consécutives ayant précédé un changement. Dans la condition locale, une réponse immédiate déjà mesurée au même endroit favorise l'essai d'un autre chemin après un silence. À défaut, une répétition est admise. Le délai maximal testé de deux impulsions est fourni. L'instant de l'effet peut rester inconnu. L’hypothèse de délai et la prévision d’une transformation sont évaluées séparément.

### Comparaison

Même collection qu'en U817 avec un cas de latence mixte ajouté. Les deux présentations de chaque base doivent réussir. 182 exécutions appariées, 32 actions au plus. Les chiffres de temps mesurent un seul passage pendant une autre campagne et ne départagent pas les variantes.

| Condition | Bases gagnées | Gestes | Gestes silencieux | Développements | Transitions | CPU (ms) | p95 (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| K10 | 8 | 156 | 8 | 4 930 | 922 133 | 1 546 | 14,39 |
| Conserver sans exclure | 10 | 210 | 44 | 6 132 | 1 315 365 | 1 783 | 14,88 |
| Exclure dès le premier silence | 9 | 174 | 14 | 5 414 | 1 047 683 | 1 331 | 13,59 |
| Un nouvel essai autorisé | 11 | 204 | 26 | 5 974 | 1 207 447 | 1 560 | 14,72 |
| Délai partagé entre positions | 11 | 208 | 28 | 6 040 | 1 232 429 | 1 657 | 13,45 |
| Délai local | 11 | 202 | 24 | 5 932 | 1 190 745 | 1 483 | 13,78 |
| Direct au même calcul | 11 | 202 | 24 | 5 932 | 1 190 745 | 1 517 | 14,35 |

- Butée. Deux pas communs avec K10. Le premier a fonctionné, le second est resté silencieux. Le modèle écarte l’arc et change de direction au troisième choix. Succès en huit, contre neuf avec le nouvel essai systématique, et arrêt après douze si la relation reste accessible sans révision.
- Retard. La répétition permet la première mesure et la partie se termine en 14 gestes. Exclure immédiatement épuise les deux directions en deux gestes.
- Délai mixte. Les premières positions répondent dès une impulsion. Sur le nouveau site, une estimation trop large fait choisir A2 au geste 6. La version locale conserve A1 et gagne en six au lieu de neuf.
- Contrôle sans effet. Quatre actions consommées au lieu d'une. Avec des conséquences concurrentes, tous les bras s’abstiennent d’emblée.

Sur les 118 essais de transformation non terminaux du bras local, 46 ont une prévision de délai, dont 44 justes. Largeur maximale 8. Les 90 sondes et 42 enquêtes sont comptées sur les 26 épisodes. À observations initiales identiques il n’est pas possible de savoir par avance si la répétition sera utile. La règle peut aussi mal transférer une durée quand la latence dépend de la valeur elle-même. Conserver la répétition simple pour l’épreuve suivante.

### Vérifications

```sh
node scripts/unified/correspondence-silence.mjs
node --test --test-concurrency=2 tests/unified/common-symbol-observations.test.mjs tests/unified/common-symbol-survey.test.mjs tests/unified/common-expression.test.mjs tests/unified/common-secondary.test.mjs tests/unified/common-activation.test.mjs tests/unified/common-expression-verdict.test.mjs tests/unified/common-symbol-index.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/common-term-readings.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs
```

51 tests. Le contrôle sans accès aux plans du spécialiste et le chargement ordinaire donnent les mêmes traces dans le bras local. Les décisions du direct et du bras local sont identiques. La fenêtre reste optionnelle, sans activation par défaut. Aucun résultat natif ni persistance inter-épisodes ne sont revendiqués.