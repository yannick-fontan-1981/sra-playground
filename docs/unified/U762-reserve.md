# U762 · La dépense peut-elle rendre un autre moyen disponible ?

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/938679e84a9522e822fe6ba960d0b1573e5f93f8) · [Contrôle de l'hôte intact](../../scripts/unified/reachable-shadow.mjs) · [40 trajets et retours](evidence/U762b-observed.json.gz) · [Fiche DIM6](distillation/DIM6.md) · [Premier protocole de transfert](U739-reserve.md)

**Lecture passive en développement.** Les questions, décisions, commandes, souvenirs du pilote H et empreintes physiques restent identiques au témoin sur les 40 départs, les 270 crédits et les 7 078 gestes, dont trois undo. L'observateur extérieur n'a soumis aucune offre au pilote. Les mêmes lectures ont été réobtenues par un second passage sur les commandes publiques. L'épreuve vérifie la reconstruction, sans améliorer le jeu.

## Ce qui a été fourni et testé

[Le capteur](../../src/gsa/knowledge/common/reachable.mjs) apporte une segmentation historique, des hypothèses de contacts et une dynamique à un pas. Les calculs de plan et le test de victoire historique sont exclus de cette représentation isolée. Les places occupées sont des conditions de l'agenda commun. Si la correspondance d'un acteur avec une destination est inconnue, la variable reste libre. Le capteur ne reçoit aucune question, intention ou commande proposée par H. Après son propre examen il apprend la commande déjà choisie, pronostique ses conséquences, puis reçoit l'image ou le seul crédit. L'observateur peut contredire ou réduire les hypothèses locales. Son état ne sort pas du départ.

[Le bilan de disponibilité](../../src/gsa/knowledge/common/supply.mjs) est un calcul fourni. Une charge ne paie l'ouverture d'une composante que si elle était accessible avant. Le rapprochement rend les autres moyens utilisables au mieux par la suite. Le calcul ignore les portes pour majorer la région disponible. Une charge topologiquement accessible peut rester coincée ou coûteuse à atteindre. L'état de disponibilité est une déduction du capteur et de cette hypothèse géométrique, distincte d'un nouvel usage observé. Ni les trois exemples natifs de U690a ni des décisions archivées ne sont donnés comme entrées.

| Mesure de la représentation commune de terrain | A | B | A+B |
|---|---:|---:|---:|
| Prévisions du geste effectif | 3 299 | 444 | 3 743 |
| Retours de positions lisibles | 3 233 | 436 | 3 669 |
| Position dans l'ensemble annoncé | 3 123 | 436 | 3 559 |
| Prévision unique conforme | 2 996 / 3 095 | 424 / 424 | 3 420 / 3 519 |
| Domaines de lois resserrés | 140 | 12 | 152 |
| Conversions visibles suivies avec bilan exact | 46 / 53 | 19 / 19 | 65 / 72 |
| Accès à au moins une autre charge dans ces bilans | 5 | 6 | 11 |

Le capteur s'applique pendant une partie des commandes de dix jeux. B ne contribue ici que par SS02. Sur 3 743 prévisions, 70 crédits sans image et quatre mesures absentes. 68 tours proposent au moins une conversion. Sept conversions mesurées n'avaient aucun pronostic correspondant, dont six lors de la révélation d'une condition. Sept autres disparitions de charges sans conversion unitaire lisible ne sont pas comptées. Le second chiffre résulte d'un autre ensemble de gestes. On ne peut pas en déduire une réussite sur toutes les dépenses. L'archive garde chaque désaccord.

Sur le parcours H de SS07, 569 pronostics, 537 retours compatibles, 24 démentis et huit crédits sans image. Au geste 16 la condition qui apparaît était inconnue et le modèle manque la conversion sur le site 152. Neuf autres conversions ont une prévision et un bilan conforme. Aux gestes 136 et 155, un moyen accessible permet de mobiliser un autre moyen. Au geste 188, les soldes passent de (1, 1, 2) à (0, 1, 3). La dernière dépense ne donne pas accès à l'unité distante. Ces positions diffèrent de celles du lecteur isolé de U690a, il s'agit de deux trajectoires. Dans la présente expérience, aucun raisonnement de choix n'a encore exploité ce solde.

## Limites et reprise

Le modèle réunit les autres facultés de K et ce capteur en observation. Il a formé 599 propositions internes, dont 517 concordent avec H. Aucune ne provient du nouvel opérateur, encore privé du droit de former un projet. L'ancienne observation [U748](U748-observation.md) en avait formé 445. Ce ne sont pas des efficacités comparables. L'ensemble de l'observateur coûte 40,69 s en appels, médiane 5,78 ms par tour, p95 10,23 ms, maximum 200,16 ms. CPU du pilote mesuré à 971,17 s, processus de campagne 269,19 s. Pic mémoire 1 032 024 Kio. 32 branches maximum. Cinq refus de débit sur trois gestes DIM6 (198, 224, 252), dont un au plafond de branches. Les trajectoires divergentes de H sollicitent des recalculs qui n'existaient pas dans K seul. Ne pas confondre ces refus et une altération du pilote.

La prochaine épreuve doit garder le rôle du moyen attaché à un intervalle et à son bénéficiaire, éprouver la continuité fonctionnelle face à l'identité, puis considérer le financement des dépenses dans une construction autonome. Les gains et les pertes de K et de F devront être comptés séparément. La nouvelle représentation n'est candidate ni au défaut ni au jury.

## Vérification

Node 24.22.1, première commande dans la copie propre du gel. La deuxième crée une nouvelle archive. Le [vérificateur](../../scripts/unified/reachable-verdict.mjs) fonctionne également sur les preuves publiées.

```sh
node scripts/unified/reachable-shadow.mjs ../u-lab/U762-shadow watch 4
node scripts/unified/reachable-verdict.mjs docs/unified/evidence/U762b-observed.json.gz ../u-lab/U762-shadow
node scripts/unified/reachable-verdict.mjs
node scripts/unified/role-shadow-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-reachable-verdict.test.mjs tests/unified/common-reachable.test.mjs tests/unified/common-role-shadow.test.mjs
```

189 tests au gel puis dix contrôles ciblés réussis. Un test de falsification simulée avait oublié de recalculer la seconde empreinte de son double, corrigé avant la nouvelle vérification. Le contrôle historique de U748b conserve sa révision obligatoire.
