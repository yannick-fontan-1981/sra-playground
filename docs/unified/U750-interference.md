# U750 · Interférence entre mise en œuvre et transmission d'une connaissance

Contrôle F6 et P7 sur les 40 départs ouverts A+B, code `6cae0303da3330be8b32eae159994dcfe7329537`. Les 160 parcours ont été joués puis rejoués en natif, 28 187 commandes. Ce gel suit [U749](U749-rappel.md). Il précède les nouvelles simulations U751–U752. Aucune inspection réservée.

## Expérience

Le modèle isolé K commence. La première abstention transfère irrévocablement le contrôle à un pilote historique neuf, avec les gestes réellement restants. K peut continuer à observer. Le relais ne reçoit aucune image passée, aucun plan ni aucune commande du préfixe. Son option de lecture n'autorise qu'une marque corroborée par deux arrivées prévues puis créditées dans des épisodes distincts. Il faut en outre que la destination soit ambiguë au moment précis de l'abstention. L'échec d'un test n'autorise aucune transmission tardive. Les budgets des calculs de K et du secours sont comptés séparément.

Le facteur A autorise K à appliquer les deux relations au calcul de ses projets. Le facteur B autorise le relais à utiliser la marque exportée. Le second facteur peut rester sans occasion, ce qui explique l'interférence.

| A | B | Jeux | Niveaux | Par K | Par le secours | Gestes de K | Gestes du secours | Total |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Non | Non | 39 | 266 | 34 | 232 | 416 | 6 620 | 7 036 |
| Non | Oui | 40 | 270 | 34 | 236 | 416 | 6 663 | 7 079 |
| Oui | Non | 39 | 266 | 34 | 232 | 435 | 6 601 | 7 036 |
| Oui | Oui | 39 | 266 | 34 | 232 | 435 | 6 601 | 7 036 |

A comme population de développement, dix ouvertures et 80 niveaux en 4 165 gestes dans chaque bras. K s'y abstient immédiatement. B comme population, 30 ouvertures et 190 niveaux en 2 914 gestes pour la transmission seule, 186 en 2 871 gestes pour chacune des trois autres conditions. Trois undo, aucun reset par condition. K intervient sur six ouvertures et finit cinq jeux avant toute délégation. Un seul passage de main après avoir commencé à agir.

## Première différence utile et coût de l'erreur

Sur CAVA, sans usage de l'association par K, il reste 22 gestes au passage de main à l'ouverture du niveau 3. Le même message est contrôlé dans les deux conditions. Autoriser sa lecture change le clic 26 de (27, 28) vers (41, 28). Le secours apporte alors quatre crédits. K en avait gagné deux.

Si K agit lui-même avec ces connaissances, il reste trois gestes au relais et aucune ambiguïté de destination encore consultable. L'autorisation B ne laisse plus passer de marque. Les deux récepteurs retrouvent exactement le même parcours et ne gagnent aucun niveau de plus. Interaction sur les niveaux, 266 − 266 − 270 + 266 = **−4**. Cela mesure l'effet du moment et de l'état de la délégation. Cela n'isole pas l'effet d'un message à solde identique entre délégation précoce et tardive.

Le bras transmission seule retrouve le score de H avec un geste supplémentaire. Les trajectoires de CAVA, DNOI, SB26, SYME et ZIPP diffèrent de H. La première divergence de CAVA vis-à-vis de H est au geste 16. La comparaison du droit de lecture entre préfixes identiques reste au geste 26. [U732](U732-transmission.md) conservait le score en 7 078 gestes. Garder cette référence plus économique.

## Coûts et vérification

La transmission seule a un maximum de 30 branches sur 32 côté K, y compris l'observation après délégation. Débits de K sur les parcours complets, 4 143 développements, 56 recherches, 741 093 transitions, 209 investigations, 44 sondes et 82 148 tests. Durée médiane par ouverture 7,89 s, p95 81,73 s, maximum 104,12 s. CPU cumulé des travailleurs 220,56 s et 6,61 s supplémentaires dans le processus du relais isolé tardif. Les mesures système ne représentent pas toute la CPU des dépendances natives. Archive des coûts et des écarts [ici](evidence/U750b-relay.json.gz).

Node 24 sur U750a pour la première ligne. Les autres sont disponibles sur U750b. Racines de sortie neuves.

```
node scripts/unified/role-relay.mjs ../u-lab/U750-native cold,relay,pursue,combined 5
node scripts/unified/role-relay-verdict.mjs ../u-lab/U750-relay.json.gz ../u-lab/U750-native
node scripts/unified/role-relay-verdict.mjs
node --test tests/unified/common-role-relay.test.mjs tests/unified/common-role-recall.test.mjs
```

Cinq tests réussis. Chaque préfixe concorde avec [K isolé](U749-rappel.md) et les crédits sont comptés sur la seule trajectoire vécue. Le relais U750 avec les deux droits est rejeté. U447z et le pilote restent intacts. Le test suivant vérifie si les [obligations d'accès](U751-duree.md) restaurent cette compatibilité.
