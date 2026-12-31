# U745c · Un parent sans exemples peut modifier une décision dans une autre incidence

[Protocole](U745-protocole.md) · [Acquisition initiale](U745b-reemploi.md) · [Registre T3–T5 et contrôles individuels](evidence/U745c-join.json.gz)

**V3 expérimental sur l'économie de ressources de C.** Deux sources apprises, puis un troisième problème avec une présentation et une incidence différentes. L'agent mis en présence du seul parent, sans les fiches, exemples, noms, cache ni calcul spécialisé des deux sources, passe de 13 à 18 crédits sur les 24 épreuves d'outil. Six gains et une perte. Sept gestes changent à coût de première divergence constant quand on retire uniquement le droit de choisir. Les anciens domaines bénéficient du maintien de leurs spécialisations.

## Ce que le parent a réellement appris

Avant apprentissage, le modèle sait qu'il faut mobiliser une unité avant de bénéficier d'une libération éventuelle. Il peut simuler les deux issues mais ignore ce qui les distingue. Après une source, le contrat d'usage est limité à l'incidence observée. Après deux sources, l'induction propose un parent qui conserve les propriétés déterminantes communes des explications locales.

| Tirage | Propriétés retenues | Condition locale abandonnée | Retours favorables et démentis sur les sources |
|---|---|---|---:|
| 0 | Alignement, axes perpendiculaires | La taille doit être différente sur un appui et égale dans un récipient | 17 et 17 |
| 1 | Couleurs différentes, axes parallèles | La taille doit être égale sur un appui et différente dans un récipient | 15 et 17 |

Aucun retour positif d'apprentissage ne contredit la nécessité des deux conditions retenues. Leur suffisance est déjà réfutée sur les sources. L'usage sur l'outil reste donc une hypothèse de travail risquée. La politique de ce gel utilise la prédiction positive de façon optimiste. Elle ne modélise pas encore la fréquence de ces démentis dans la décision. La durée observée est comprise entre un et deux gestes. Cette estimation ne crée aucun droit à dépenser une unité avant sa restitution.

En convention 0, épreuve 3 de l'outil, il faut régler quatre postes avec deux unités et quatre gestes. Le modèle découvre un autre type de support et réinstancie la relation sur quatre paires position–porteur. Le parent projette un solde de deux après chacun des deux premiers postes favorables et d'une unité après chacun des deux autres pris séparément. Il écarte la première dépense en (10,32), essaie (31,11), puis (52,11), (10,32) et (31,32). Les unités restent effectivement disponibles puis sont consommées. Le retrait du droit de choisir conserve huit développements, une recherche, 796 arêtes ou contrôles, 15 tests et 15 branches au premier écart. La tentative de contrôle échoue. Voir `records[0].runs.ancestor.rows[27].steps[0].evidence`, en particulier `admission.queries[0].extension`.

## Les spécialisations et le parent ont des usages différents

Deux tirages, 24 conditions par famille. Le tableau utilise X puis Y. L'autre ordre est exécuté séparément et ne double aucun dénominateur. Les 72 essais incluent six paires visuellement indiscernables à lois opposées et six comparaisons de marge. Le calcul indépendant trouve 64 situations physiquement atteignables en connaissant la loi.

| Condition | Pression X | Lecture Y | Outil Z | Total /72 | Gestes |
|---|---:|---:|---:|---:|---:|
| M0, répétition sans mise à jour ou cache exact | 11 | 9 | 13 | 33 | 319 |
| X seul | 17 | 9 | 13 | 39 | 334 |
| Y seul, apprentissage séparé | 11 | 17 | 13 | 41 | 337 |
| Spécialistes locaux sans parent | 17 | 17 | 13 | 47 | 352 |
| Application latérale des spécialistes | 17 | 17 | 14 | 48 | 354 |
| Parent seul | 15 | 16 | 18 | 49 | 346 |
| Parent calculé sans droit d'action | 11 | 9 | 13 | 33 | 319 |
| Parent brouillé | 14 | 13 | 14 | 41 | 336 |
| Polarité du parent inversée | 12 | 9 | 8 | 29 | 324 |
| M2, puis direct, index plat et permutation | 17 | 17 | 18 | 52 | 358 |
| M2 avec valeurs de rôle masquées | 14 | 11 | 14 | 39 | 340 |
| Règle fixe de couleur | 14 | 11 | 9 | 34 | 329 |

L'effet de l'acquisition croisée est 52 − 39 − 41 + 33, soit **+5**. Six issues positives n'existent qu'avec les deux acquisitions, les cas d'outil 3 de la convention 0, puis 0, 1, 2, 5 et 8 de la convention 1. L'outil 9 de la seconde convention est perdu alors que les deux acquisitions seules le réussissent. Le bilan global de M2 face à M0 est de 21 gains et deux pertes. Ces deux pertes sont les contrôles d'inversion 9 de la convention 1 sur la lecture et sur l'outil. Le changement gagne leur jumeau 8 et ne résout pas la contradiction. Hors de ces paires, les cinq autres gains de l'outil n'imposent aucune perte.

Les vingt échecs de M2 comprennent huit impossibilités physiques, les six oppositions et les six obstructions. L'épreuve suivante doit distinguer un porteur visible d'un porteur pouvant véritablement reprendre la fonction. Le témoin de réemploi interne, présent même après masquage des prédicats, atteint 14 sur l'outil. Il reste quatre crédits nets face à lui.

## Continuité, vérifications et coût

Sur les 72 états initiaux, l'ordre inversé donne les mêmes trajectoires complètes avec M2, sans perte de l'une des deux compétences. Dans chacune des quatre rotations, restauration de M1 et rechargement de M2 reproduisent les trajectoires. L'égalité à KD et au catalogue plat porte aussi sur les gestes. Les 24 trajectoires sur Z sont identiques avec la seule projection du parent et avec M2. Il y a 28 premières divergences de M2 face au retrait du droit, toutes à propositions, coûts et préférences identiques avant retrait.

M2, 378 occasions, 218 arbitrages entre commandes, 270 consultations, 179 locales et 91 applications hors incidence, 704 offres enrichies, 174 sélections. 200 prévisions vérifiées sur 218 mesurées, 18 réfutations. 1 684 développements, 270 recherches, 180 286 arêtes ou contrôles, 24 branches au maximum. Temps interne médian 3,08 ms, p95 6,45, maximum 22,09. CPU des épisodes 2 219 ms contre 2 016 à froid, 2 375 en direct et 2 203 sans parent. Pic de processus 188 016 Kio. Les temps sont descriptifs. Les deux acquisitions supplémentaires en lecture et en pression, comptées sur les quatre rotations, prennent 3,29 s dont 183 ms de consolidation. M2 occupe 699 ou 683 octets hors archive. Le surcoût n'a pas d'amortissement temporel établi.

108 processus, 3 648 épisodes et 17 440 gestes vérifiés sur tous les bras et les deux ordres, aucune coupure. Initialement, l'examinateur ne comptait pas le rétablissement du droit d'annuler après une confirmation. Le cas manuel à huit puis neuf gestes de U745r reproduit la différence. Le fichier M2 préexistant de la rotation 0 X puis Y, SHA256 `66525607BF337475FEAF6EF999CA49FCBA53D94A1A2D9626601C7747DA00F2AC`, a été relu et sa reproduction exigée sans réécriture.

Décision et graine `559c38edfb84d04a8ae9caeabe8dd92e0787c3eb`, vérificateur d'atteignabilité `bba1e7c094212632f0928993008870fa9a2b7131`, assemblage après [U745b](U745b-reemploi.md). Les archives de la première phase doivent être présentes. Pour une nouvelle exécution, lancer les deux phases dans le même dossier de sortie vierge. Le troisième argument du vérificateur permet de choisir une nouvelle archive.

```sh
node scripts/unified/continuing-study.mjs ../u-lab/U745 join
node scripts/unified/continuing-verdict.mjs join ../u-lab/U745
node scripts/unified/continuing-verdict.mjs join
```

Le gain porte sur des essais construits de C avec des primitives perceptives et des lois de bilan communes. Aucun gain externe, aucun transfert natif et aucune modification d'U447z.
