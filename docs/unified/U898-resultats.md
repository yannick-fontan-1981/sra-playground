# U898b · Prévoir ce que conserve une transformation

[Protocole](U898-protocole.md) · [LS19](distillation/LS19.md) · [LS20](distillation/LS20.md) · [Cours](instruction/successors.json) · [40 départs](evidence/U898b-general.json.gz) · [270 niveaux](evidence/U898b-levels.json.gz) · [92 essais](evidence/U898b-cases.json.gz) · [Liens et audit inverse](evidence/U898b-growth.json.gz)

**Sur LS19, K passe de 1 à 8 niveaux.** Il exploite une prévision déjà confirmée sur un autre support pour éviter une nouvelle sonde, tout en continuant à vérifier chaque réception. Les six niveaux accessibles après le premier déblocage dépendent de celui-ci. Le gain de sept niveaux ne représente donc pas sept découvertes indépendantes.

## Comparaison depuis chaque ouverture autorisée

| Condition | Jeux sur 40 | Niveaux sur 270 | Commandes | Transitions | Tests | CPU mesuré, s |
|---|---:|---:|---:|---:|---:|---:|
| K sans cours | 15 | 119 | 4 087 | 11 220 489 | 92 340 | 82,52 |
| K observateur | 15 | 119 | 4 063 | 11 752 321 | 92 825 | 78,40 |
| K sans liaison | 15 | 119 | 4 087 | 11 571 187 | 92 508 | 85,36 |
| [K instruit U896d](U896-resultats.md) | 32 | 222 | 5 189 | 18 037 476 | 123 149 | — |
| K instruit U898b | 33 | 229 | 5 506 | 18 789 310 | 126 731 | 92,10 |
| Nouveau processus à froid | 33 | 229 | 5 506 | 18 789 310 | 126 731 | 93,88 |

Les 39 autres trajectoires coïncident geste par geste avec U896d. Les cinq admissions officielles donnent 5/5, 33/33 en 864 commandes. Les 35 autres donnent 28/35, 196/237 en 4 642 commandes. Les 40 reprises reproduisent les décisions de K instruit à partir d’une mémoire neuve. Cela vérifie la reproductibilité, sans démontrer de rétention.

Face au K sans cours contemporain, les 119 crédits antérieurs sont conservés. Il y a 19 premiers crédits supplémentaires par départ et 91 crédits rendus accessibles ensuite. Sept premières ruptures et 34 niveaux ultérieurs sans accès restent ouverts. K instruit dépense 582 957 développements, 535 recherches, 393 enquêtes et 531 sondes. Maximum de 32 branches. Sur 5 513 consultations, le 95e centile atteint 10,12 ms pour la décision et 18,15 ms avec engagement et réception. Le pic de décision atteint 1 427 ms. Les mesures de temps proviennent de campagnes concurrentes avec des longueurs différentes. Elles ne qualifient aucune accélération.

## Ce qui fait diverger les décisions

H termine LS19 en 336 commandes. K a reçu deux possibilités supplémentaires. Il peut apprendre une relation qui modifie des attributs même quand leur effectif change. Il peut aussi reconnaître une réserve composée d’unités disjointes et prévoir un renouvellement. Sur les quatre combinaisons, l’ancien moteur, la première seule et la seconde seule terminent chacun un niveau. Les deux ensemble en terminent huit. L’interaction vaut +7 niveaux et +1 jeu sur cette admission de développement.

Les durées de K sont 5, 32, 42, 65, 32, 49, 68 et 61 commandes. La première divergence avec le K antérieur intervient au geste 8. La première divergence propre aux propriétés des services arrive plus tard.

| Occasion | Profil enrichi | Propriétés du parent seules |
|---|---|---|
| 58 | Prévoit la disposition exacte modifiée et la vérifie | Prévoit une différence quelconque et la vérifie |
| 60 | La liaison confirmée suffit, cette action ne consomme aucune sonde | Nouvelle sonde débitée |
| Fin du 130 | Quatre sondes disponibles | Aucune sonde disponible |
| 131 | Continue et constate une recharge | Arrêt, trois niveaux acquis |

L’examinateur vérifie l’identité des commandes et des images de retour sur tout le préfixe commun. Au geste 58, une valeur passe de la deuxième à la septième position sur neuf. Les deux prévisions sont confirmées. Le champ `expectsDifference` distingue un contrôle de changement quelconque d’une comparaison avec un état prévu. Sa valeur fausse demande la comparaison exacte et ne dit rien sur la conservation de l’état. La précision de la prévision et le débit de sonde sont deux médiateurs distincts. Si le moteur produit la bonne prévision et doit néanmoins payer chaque nouvelle mesure, les 130 premières commandes et les prévisions correspondantes coïncident avec celles du traitement, puis le parcours s’arrête encore à trois niveaux.

Il faut quelquefois appliquer la règle apprise dans un ancien repère puis revenir au repère présent. La correspondance utilisée dérive d’autres observations du départ. Les gestes 180, 305, 307, 309 et 311 emploient cette opération. Retirer l’autorisation de rétablir les coordonnées laisse 24 prévisions reprises contre 29. La première prévision plus précise est au geste 180, la première économie de sonde au 307, la première décision distincte au 344. K conserve trois sondes au lieu de zéro à la fin du geste 343. Le retrait empêche d’achever le dernier niveau. La même trajectoire résulte de l’obligation de conserver les axes fixes.

## Ce qui est fourni et ce que K reconstruit

Le développeur a fourni les primitives, la notion de changement de coordonnées, les préconditions et l’algorithme de composition. Le programme formule une demande de prévision à partir d’un écart. Elle mentionne le type d’effet, l’unité et la phase de retour. Elle ne contient ni méthode, ni couple de méthodes. Les observations de K déterminent les positions, les matières, les opérateurs particuliers, la compatibilité de leur composition et l’ordre des visites. H reste extérieur à l’évaluation.

Sur les 43 consultations, K ne trouve pas de composition admissible 12 fois. Il trouve une chaîne sans pouvoir calculer de résultat unique deux fois. Il émet 29 prévisions empruntées et vérifiées. Douze concernent les valeurs prises séparément, douze reprennent la disposition dont onze avec un renommage proposé et cinq changent de repère. Neuf consultations rencontrent une possibilité dont la validité temporaire ne convient pas. Seul LS19 interroge ces services au cours des 40 départs. Les neuf descriptions sont publiées, huit interviennent dans des chaînes retenues. Leur utilité individuelle ne se déduit pas de leur présence.

Les 53 contacts et les 15 retours avec restauration de réserve sont archivés. Sur 354 gestes, la lecture de la relation donne 335 confirmations, aucun démenti et huit crédits sans observation comparable de la scène précédente. Les onze autres gestes n’ont pas cette lecture confirmée. Un crédit sans lecture ne confirme pas une prévision.

## Retraits et risque de surinterprétation

| Variante sur LS19 | Niveaux | Commandes | Première différence de commande |
|---|---:|---:|---:|
| Traitement | 8 | 354 | — |
| Propriétés héritées seules | 3 | 130 | 131 |
| Calcul effectué puis usage interdit | 3 | 130 | 131 |
| Vérification facturée à chaque réemploi | 3 | 130 | 131 |
| Valeurs littérales sans renommage autorisé | 3 | 130 | 131 |
| Repère fixe ou retour de repère interdit | 7 | 343 | 344 |
| Propriétés envisagées séparément | 5 | 222 | 181 |
| Équivalences retirées | 3 | 131 | 104 |
| Sans référence à des passages antérieurs | 5 | 194 | 179 |
| Renouvellement différé | 5 | 211 | 204 |
| Sans séparation du fond | 7 | 295 | 296 |
| Sans suivi de la partie masquée | 3 | 81 | 82 |
| Parcours des services en ordre inverse | 8 | 354 | — |
| Relations programmées directement | 8 | 354 | — |
| Enchaînement fourni | 8 | 354 | — |

Le rapport conserve les 46 variantes et les limites de chaque conclusion. Le calcul direct utilise 3 557 tests contre 3 784 pour le traitement sur LS19. La composition par propriétés parvient ici au même choix en conservant les raisons et possibilités rejetées. Les 25 069 développements, 858 497 transitions, 38 recherches, 19 enquêtes, 65 sondes et 31 branches au maximum du traitement n’exigent aucun relèvement des plafonds.

**Le contre-exemple vient de LS20.** Déclarer toute modification incompatible avec une permutation donne encore 8/8 sur LS19. Sur LS20, ce raccourci change le geste 15 et fait chuter le résultat de 7/7 à 1/7. Le traitement exige une contradiction pertinente avant d’écarter cette explication, sauf indice distinct de renouvellement. Les 45 autres conditions conservent la trajectoire de LS20. Cette protection évite une perte dans un cas connu. Le transfert d’un nouveau crédit hors source reste ouvert.

## Évolution de l’arbre et suite

Les [liens L74 à L85](evidence/U898b-growth.json.gz) conservent leurs deux branches expérimentales, coûts, premières divergences et versions. Deux clauses explicites portent le cours à 49, une chaîne supplémentaire porte le nombre de justifications distinctes à 22. Les preuves des décisions font intervenir 35 termes et 18 formes du catalogue de 900. La lecture de réserve relève des conditions de construction en amont de la justification. Elle n’apparaît pas parmi les termes élus, alors que son retrait empêche le déblocage. Le décompte des seules formes mobilisées manque cette dépendance.

- G cherche comment rendre la suite possible sans vider le budget sur la première recherche. Le premier examen porte sur SS18.
- M et E doivent distinguer la permanence d’une règle de celle des coordonnées dans lesquelles elle s’exprime. Éprouver cette distinction sur les propres opérations de mesure de GSA, avec redémarrage en C isolé.
- R conserve une lecture concurrente tant qu’un indice décisif ne la dément pas. Tester le cas d’une première réponse encore correcte sous une loi modifiée.

Les autres premières ruptures restent DICO au niveau 3, SKBN au 2, SS06 au 2, SS08 au 4, SS09 au 2 et SS10 au 4. Aucun recours au jury. Les référentiels H, U447z, le pilote par défaut et le site restent inchangés. Aucune mémoire commune entre départs natifs. Aucun résultat de C n’entre dans ces décisions.

## Reproduction

Le [gel 02ac83f9a](https://github.com/yannick-fontan-1981/sra-playground/commit/02ac83f9a4093d0eb679d55a1b5a33301dc86987) contient les commandes du [protocole](U898-protocole.md). Le correctif de casse des noms de conditions précède les essais. L’examinateur de cette remise attend huit crédits LS19 pour la nouvelle édition et maintient un crédit pour celle de U896d. Le contrôle de cette dernière a été relancé. Les 200 parcours cumulés représentent 23 249 commandes et les 92 parcours ciblés 26 979. Chaque parcours a été rejoué à l’exécution. Les commandes suivantes vérifient les pièces scellées avec Node 24.

```sh
node scripts/unified/transmission/successor-results.mjs
node scripts/unified/transmission/successor-growth.mjs
node scripts/unified/transmission/nested-results.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/invent-observations.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/carried-discrepancy.test.mjs tests/unified/collective-extent.test.mjs tests/unified/common-capability-recall.test.mjs tests/unified/conditional-supply.test.mjs tests/unified/contextual-influence.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/partial-observations.test.mjs tests/unified/periodic-encounter.test.mjs tests/unified/separable-effects.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/service-domains.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/successive-effects.test.mjs tests/unified/collection-growth.test.mjs tests/unified/successor-growth.test.mjs
```
