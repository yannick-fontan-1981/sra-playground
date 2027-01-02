# U875a · Vérifier la portée de chaque correspondance

[Écart U873](U873-resultats.md) · [LS19](distillation/LS19.md) · [LS20](distillation/LS20.md) · [Mémoire U872](U872-resultats.md)

## Condition qui manquait

Dans U873, le réviseur se trompait sur six preuves. Deux erreurs atteignaient des problèmes dont le code était resté stable. Une interprétation obtenue ailleurs avait éliminé leur bonne explication. Une compétence de reconnaissance de constantes devient dangereuse si les données d’un interlocuteur suffisent à réviser les conventions de tous les autres.

Le nouveau choix consiste à établir la portée des correspondances sur chaque contrat. Le développeur propose cette règle de prudence, la complémentarité des places offertes et exclues, le critère d’unanimité et la possibilité de reconnaître des classes par leurs multiplicités. Les registres des deux signes figuraient déjà dans les entrées de U873. La comparaison et le nombre de propriétés à relier proviennent des états acquis en C lors de U872. Leur sélection dans une grammaire bornée est autonome. L’applicabilité de cette grammaire aux justifications est proposée.

## Calcul du lecteur

- La [garde de portée](../../src/gsa/knowledge/common/role-conservation.mjs) compare le relevé d’origine aux quantités de la preuve qu’elle vient d’émettre. Trois propriétés observables sont disponibles, dont certaines peuvent être accessoires. Elle laisse les projections compatibles en concurrence.
- Une propriété utile peut changer de position. Le programme demande si la quantité présente et la quantité exclue couvrent chaque capacité du nouveau rapport. Leurs sommes doivent être entières en unités de capacité. Les correspondances de propriétés sont envisagées entre deux rapports successifs d’une même demande. Les réponses d’une demande voisine n’autorisent aucune élimination.
- Si une échelle manque, l’égalité à l’intérieur d’un même registre reste lisible. Par exemple, deux classes de capacités maximales trois présentent les effectifs 2 et 1, et les absences 1 et 2. Ces compléments autorisent seulement à compter sur une unité par classe sans connaître leur correspondance. Une somme de trois ne démontre pas la présence de deux unités dans une classe désignée. Le calcul emploie la borne garantie sur tout appariement encore compatible.
- Le [réviseur](../../src/gsa/knowledge/common/scope-inspection.mjs) reprend la recherche si le contrat des demandes a changé, si aucun appariement n’est reconnu ou si les interprétations compatibles divergent sur la validité du certificat. Un calcul tronqué n’autorise aucune réutilisation. Le plafond de 32 demeure par consultation. La question d’[apprentissage ultérieur](../../src/gsa/knowledge/common/evidence-agenda.mjs) dispose uniquement du reliquat. Les lectures, les choix et la comparaison des dépenses avant retrait restent distincts.
- Le contrôle qui ignore même l’identité fonctionnelle exige que la plus faible capacité encore disponible suffise au besoin le plus élevé. Il coûte des réexamens en échange d’une protection contre une permutation de porteurs qu’aucun indice ne révèle.

## Essai avant exposition des nouveaux tirages

Quatre cohortes dérivées du gel. Douze épisodes par régime. Dix régimes de U873, une permutation des propriétés fonctionnelles, une permutation sous occultation et une réattribution de porteurs sans indice. Cela donne **624 épisodes par condition**. Les épisodes ont des principes et des données communes, particulièrement les deux versions dont les apparences sont identiques. Aucune indépendance statistique entre ces versions.

**Deux tableaux obligatoires.** Sur 576 épisodes où les repères visibles gardent leur signification fonctionnelle à l’ordre des propriétés près, vérifier la validité et l’apprentissage conjointement contre le réviseur U873. Sur 48 autres, les rôles réels sont réattribués derrière la même présentation. Confronter le réemploi avec ou sans droit de faire confiance aux marques. Publier aussi le total, toutes les erreurs, les gains et les pertes. Dans les deux cas, l’[examinateur](../../scripts/unified/relational/scope-audit.mjs) vérifie indépendamment la justification, le résultat numérique et la réponse suivante. Le rappel de la projection apprise et l’existence d’un critère de conservation écrit par le développeur ne se confondent pas avec l’apprentissage d’un nouveau mode de révision.

**Vingt conditions.** Les deux origines, le départ sans mémoire, le retrait des décisions de réemploi après consultation, la comparaison équipée du même savoir explicite, les indices inchangés, le premier rapprochement, le retrait des compléments, celui des quantités émises, la perte des distinctions sous occultation, la confusion de capacités, le refus d’une identité présumée, la présence seule, les retraits de l’opération ou de l’arité, la restauration, l’ordre inverse, le réviseur antérieur, le contrôle direct muni des identités et le recalcul de chaque problème. Le dernier sert aussi à vérifier que le retrait total retrouve le même apprentissage. Les tests de construction comportent 5 832 comparaisons sur des inventaires bornés.

```
node --test --test-concurrency=1 tests/unified/certificate-review.test.mjs tests/unified/evidence-footprint.test.mjs tests/unified/role-conservation.test.mjs
node scripts/unified/relational/scope-study.mjs --collect <SHA>
node scripts/unified/relational/scope-study.mjs --replay
```

La vérification sans nouvelle collecte fonctionne sans argument. Les nouveaux cas restent exclusivement dans C. Les témoins, le pilote, H, les droits natifs, le jury fermé, les exclusions et la pause AC restent intacts. Les archives U873 ont été recalculées à empreinte identique après extension de l’examinateur.
