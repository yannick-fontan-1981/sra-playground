# U808b · Construire une possibilité à partir d'un effet secondaire

[Protocole](U808-protocole.md) · [Source gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/090dc57cdf236f8a56da631965f37700cdc41bf6) · [Preuves](evidence/U808b-native.json.gz) · [Fiche SS03](distillation/SS03.md) · [Vérificateur](../../scripts/unified/secondary-verdict.mjs)

**K seul passe de 12 à 13 jeux terminés et de 95 à 97 niveaux sur A+B.** Le seul changement de parcours du modèle complet par rapport à K7 est SS03, utilisé en développement. H en avait déjà remporté les huit niveaux. Aucun niveau perdu. Aucun droit de consulter les intentions, plans élus ou commandes de H ne revient au modèle. Le concepteur a examiné la dernière suite historique et réglé les priorités sur cette source. Aucun nouveau succès indépendant revendiqué.

| Départs ouverts | Parties terminées | Niveaux | Gestes | Ouvertures interprétées | Avec commande |
|---|---:|---:|---:|---:|---:|
| A | 5/10 | 45/80 | 2 437 | 10 | 10 |
| B | 8/30 | 52/190 | 1 060 | 9 | 8 |
| Ensemble | 13/40 | 97/270 | 3 497 | 19 | 18 |

## Besoin, changement de décision et résultat

Les numéros ci-dessous sont des repères de l'examinateur dans le plan de la scène. La connaissance commune compare des objets, des positions, des relations de contrôle et des effets projetés. Elle ne reçoit aucun de ces numéros à suivre.

1. **Niveau 2.** Le premier geste différent de K7 arrive à la commande globale 47. Un dépôt indirect permet aussi une solution ici, en 31 gestes contre 27. Conserver les deux méthodes et comparer leur coût serait préférable à une priorité invariable.
2. **Niveau 7.** Au geste 279, le modèle remonte depuis la destination. Il faut occuper deux positions dans des impasses. La fermeture en 132 peut alimenter 112, mais aucune cause ne conduit encore à 165. La commande 2 essaie un contact en 187. Le monde dément la projection, ce qui révèle une liaison. Au geste 280, la ligne 167 → 166 → 165 devient simulable. Le projet compte 63 gestes, 763 développements et 3 052 transitions propres à cette recherche. Au total, 18 904 transitions sont débitées sur cette décision. Les deux placements se produisent aux gestes 289 et 330. Crédit au 342.
3. **Niveau 8.** Au geste 343, le modèle extrait deux indices sous des charges en 186 et 211. La condition en 186 commande l'accès à 111 et l'accès opposé en 188. Le maintien immédiat bloque donc le franchissement intermédiaire. Après le passage, rétablir le même effet depuis une autre région exige un moyen distant. La condition en 211 commande 192, orienté vers 186. Le modèle prévoit une ligne continue de six positions. Le projet requiert 2 909 développements et 11 636 transitions de recherche, 38 398 transitions débitées en tout. Les 152 commandes prévues dès l'ouverture sont exécutées dans l'ordre. Les 151 positions d'ensemble observables concordent. Le retour final apporte le crédit, sans lecture de position.

| Geste du projet | Geste de la partie | Longueur occupée depuis l'origine avant libération | Cible atteinte |
|---:|---:|---:|---|
| 64 | 406 | 2 | non |
| 88 | 430 | 3 | non |
| 120 | 462 | 5 | non |
| 144 | 486 | 6 | oui |

La longueur est mesurée sur les charges et occupants avant le geste. Un réemploi sans remplissage complet ne suffit pas. La première commande du dernier niveau est 4. Le crédit final arrive au geste 494.

## Contrôles

À réalisation indirecte constante, les quatre bras indirect, compound, remote et model donnent 7, 7, 7 et 8 niveaux. L'interaction entre lecture des marques recouvertes et préparation d'un rétablissement à distance vaut **+1 niveau et +1 jeu**. Observer la marque sans adopter la réinterprétation échoue aussi à sept. Retirer le test d'alignement fort laisse les gestes inchangés. La restauration demande ici de considérer le stock, la complétude de la ligne et la possibilité de réemploi. Sans la préférence de continuité, la partie se termine en 30 gestes de plus.

Un essai immédiat reproduit toutes les commandes. L'examen de tous les accès marginaux termine autant de niveaux avec quatre gestes de moins, en modifiant SS04, SS05 et SS06. Le calcul direct et la permutation des entrées reproduisent toutes les décisions. Les 16 formes citées dans les traces ne prouvent donc aucun bénéfice de l'index en tant que tel. Le nouveau mécanisme de dépôt mesuré n'intervient que sur SS03. La question du transfert est traitée [séparément en C](U809-protocole.md).

| Condition | Niv. SS03 | Gestes SS03 | Jeux | Niveaux | Gestes | Trajets identiques à K8 sur 40 | Développements | Transitions | CPU pilote (s) | p95 (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 8 | 494 | 13 | 97 | 3497 | 40 | 390142 | 8971348 | 80,80 | 18,251 |
| prior | 6 | 274 | 12 | 95 | 3277 | 39 | 448095 | 8891508 | 81,68 | 18,726 |
| indirect | 7 | 352 | 12 | 96 | 3355 | 39 | 387767 | 8752334 | 79,11 | 18,225 |
| compound | 7 | 342 | 12 | 96 | 3345 | 39 | 447649 | 8959673 | 81,58 | 18,463 |
| remote | 7 | 352 | 12 | 96 | 3355 | 39 | 387351 | 8784699 | 84,08 | 20,228 |
| record | 7 | 352 | 12 | 96 | 3355 | 39 | 387350 | 8788519 | 84,03 | 19,269 |
| nobinding | 8 | 494 | 13 | 97 | 3497 | 40 | 390142 | 8971348 | 84,98 | 18,288 |
| nodiscovery | 6 | 278 | 12 | 95 | 3281 | 39 | 440171 | 8912213 | 84,68 | 18,985 |
| nopreparation | 6 | 294 | 12 | 95 | 3297 | 39 | 431631 | 8938437 | 88,86 | 20,961 |
| withouttrain | 6 | 326 | 12 | 95 | 3329 | 39 | 423363 | 8931153 | 84,25 | 19,471 |
| withoutswitch | 8 | 496 | 13 | 97 | 3499 | 39 | 390051 | 8972843 | 84,12 | 18,896 |
| withoutassembly | 6 | 294 | 12 | 95 | 3297 | 39 | 426512 | 8913343 | 83,76 | 18,865 |
| withoutcause | 6 | 294 | 12 | 95 | 3297 | 39 | 427481 | 8917219 | 83,50 | 19,225 |
| plaincause | 7 | 342 | 12 | 96 | 3345 | 39 | 447233 | 9000053 | 81,61 | 19,662 |
| ignorebank | 7 | 342 | 12 | 96 | 3345 | 39 | 447233 | 9000053 | 82,44 | 19,139 |
| ignorecolumn | 7 | 342 | 12 | 96 | 3345 | 39 | 447233 | 9000053 | 83,69 | 18,813 |
| ignorerun | 8 | 524 | 13 | 97 | 3527 | 39 | 389815 | 9003485 | 85,98 | 20,349 |
| ignorereuse | 7 | 342 | 12 | 96 | 3345 | 39 | 447233 | 9000053 | 83,38 | 19,411 |
| broad | 8 | 494 | 13 | 97 | 3493 | 37 | 376655 | 8759835 | 80,84 | 19,021 |
| immediate | 8 | 494 | 13 | 97 | 3497 | 40 | 387929 | 8952101 | 80,05 | 18,736 |
| fallback | 6 | 275 | 12 | 95 | 3278 | 39 | 427234 | 8932172 | 79,20 | 18,881 |
| direct | 8 | 494 | 13 | 97 | 3497 | 40 | 390142 | 8971348 | 80,49 | 18,52 |
| permuted | 8 | 494 | 13 | 97 | 3497 | 40 | 390142 | 8971348 | 85,75 | 20,782 |

## Occasion de décider, limites et coût

* 3 524 occasions, 3 502 avec un besoin, 4 747 projets admissibles. Parmi les 3 497 commandes retenues, 328 avec plusieurs projets et 3 125 avec continuation. Ces catégories peuvent se recouvrir. 3 382 lectures confirmées, 27 contredites et 92 non mesurables, sur les prévisions et non sur des gestes nécessairement distincts. Zéro annulation et zéro redémarrage. Le plafond observé est de 29 branches sur 32.
* Sur A, cinq arrêts par épuisement du calcul. Sur B, 21 ouvertures sans opérateur rattaché à une observation et une sans écart exploitable. La priorité suivante consiste à éprouver le lien entre une relation observée et le moyen qui peut la transformer. Multiplier les variantes de placement laisse ces 21 départs intacts.
* Médiane par occasion 10,195 ms, p95 18,251 ms, maximum 1 563,438 ms. Le maximum de la projection seule atteint 1 557,846 ms. P95 séparés de perception 2,358 ms, construction d'intention 4,671 ms, projection 1,299 ms, comparaison 0,314 ms, contrôle 0,430 ms et révision 7,501 ms. CPU pilote 80,796 s et CPU des parcours avec contrôles 188,609 s. Plus haute mémoire des travailleurs 1 016 304 Kio. Les chronométrages dépendent des calculs concurrents et ne sont pas une preuve d'accélération.

## Contrôle des archives

Node 24.22.1. Les 920 parcours ont terminé et les 77 850 gestes ont été contrôlés. À l'écriture de l'index, le nom temporaire de 256 caractères a dépassé la limite du système. Seule la durée murale globale du premier lot est indisponible, conservée à `null`. Le [contrôle hors ligne](../../scripts/unified/secondary-receipts.mjs) a vérifié chaque origine, révision, politique, exécutable, coût individuel et empreinte depuis le gel propre. Il a rétabli l'index des fichiers achevés sans modifier une seule décision. Pour les lots futurs, le nom de l'index long utilise l'empreinte de la liste ordonnée tout en conservant le contenu complet et la lecture de l'ancien fichier. Les preuves du témoin U806 sont comparées sur les événements entiers.

Pour une reproduction depuis la [génération gelée](U808-protocole.md) sous Windows, après l'échec de nom trop long uniquement et dans la copie du gel, utiliser `node --max-old-space-size=8192 ../hid/scripts/unified/secondary-receipts.mjs ../u-lab/U808-matrix`, où `../hid` contient la révision des preuves. À cette dernière, la fabrication initiale de l'archive encore absente utilise `node --max-old-space-size=8192 scripts/unified/secondary-verdict.mjs docs/unified/evidence/U808b-native.json.gz ../u-lab/U808-matrix`. Les commandes ci-dessous vérifient les archives publiées. 63 tests de calcul et de contrôle, un test supplémentaire du nom long, relecture du rapport et du registre réussis.

```sh
node --test --test-concurrency=1 tests/unified/common-activation.test.mjs tests/unified/common-access-cuts.test.mjs tests/unified/common-surface-program.test.mjs tests/unified/common-surface-facts.test.mjs tests/unified/common-reachable.test.mjs tests/unified/common-regional-access.test.mjs tests/unified/common-surface-lineage.test.mjs tests/unified/common-inquiry-record.test.mjs tests/unified/common-inquiry.test.mjs tests/unified/common-mobility.test.mjs tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs tests/unified/common-receiving-seal.test.mjs tests/unified/common-initiative-relay.test.mjs tests/unified/common-activation-verdict.test.mjs tests/unified/common-steering.test.mjs tests/unified/common-secondary.test.mjs tests/unified/common-secondary-verdict.test.mjs
node --test tests/unified/batch-index.test.mjs
node --max-old-space-size=8192 scripts/unified/secondary-verdict.mjs
node scripts/unified/distillation-register.mjs
```