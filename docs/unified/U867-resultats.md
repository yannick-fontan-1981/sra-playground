# U867b · Apprendre sur quel support interroger un raisonnement

**Une condition acquise change l’enquête suivante après redémarrage.** Sur le support Z tenu hors formation, les seize conclusions sont toutes déterminées dans 65 cas sur 224, contre 15 à froid. Le parent seul retrouve 65 cas. Les deux enfants privés du parent retombent à 15. Quand la même observation initiale cache un effet inverse, le parent détruit 55 réussites. Le suspendre au premier démenti en rétablit 38.

[Protocole figé](U867-protocole.md) · [Code du gel](https://github.com/yannick-fontan-1981/sra-playground/commit/5791fddb6f2bf15d0e491e9ae27e47de2e0f9a8f) · [État relu](evidence/U867b-knowledge.json.gz) · [Examen des transferts](evidence/U867b-exam.json.gz)

## Ce que l’élève a construit

Les capteurs alignent quatre grandeurs nommées ici a, b, c et d. À chaque tentative de formation, le programme propose une lecture parmi quatre, d’après la rareté des comparaisons déjà observées. Une mesure peut répondre ou rester silencieuse. Après 48 tentatives, il génère les comparaisons orientées et cherche à expliquer ces deux classes. La seule composition minimale compatible dans les quatre formations X et les quatre formations Y est **d ≤ c et c < b**. La frontière basse est incluse, la frontière haute exclue. La grandeur a est écartée. Sur les 16 vérifications suivantes par cours, le programme obtient les deux polarités et aucune erreur. Le cours en ordre ordinaire trouve aussi cette expression. Le choix des exemples par rareté n’apporte donc ici aucun bénéfice démontré.

La grammaire, l’alignement des grandeurs, la recherche de contraste, le test d’unicité, le partage d’une relation commune et la préférence pour une voie réputée lisible étaient programmés. La condition et ses liaisons proviennent des observations. Les sept conventions de comparaison et la méthode de [U866](U866-resultats.md) sont conservées. Le rapprochement des rôles intellectuels reste fourni. Il n’y a ni découverte de la grammaire ni invention de la procédure entière de préparation.

Les deux descendants de X et Y coexistent avec un parent commun. Chaque état accepté contient uniquement des comparaisons, leur polarité, des compteurs, une version et des domaines. La formation s’arrête avant la collecte. Les quatre cohortes, tous instantanés réunis, tiennent dans 384 octets compressés. Le processus qui choisit ses lectures reçoit un état validé à l’entrée. Sa liste de fichiers exclut les formateurs, les réponses cachées et les générateurs. Chaque demande recommence sans les mesures faites sur la précédente.

## Lecture des effets

Une case vaut un succès si les seize nouvelles comparaisons peuvent être tranchées après quatre lectures au maximum. Les huit rendus de chaque base sont appariés. Les sept conventions et les transformations partagent des observations. Il ne faut pas sommer ces lignes comme autant de difficultés indépendantes.

| Condition, 224 par ligne | Vide | XY | Parent seul | Enfants seuls | Liens permutés | Suspendre | X inversé appris | X rétabli | Gains / pertes XY |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| X, impulsion | 16 | 77 | 77 | 77 | 25 | 77 | 7 | 77 | +61 / 0 |
| Y, bande | 18 | 69 | 69 | 69 | 22 | 69 | 69 | 69 | +51 / 0 |
| Z, portée d’une assertion | 15 | 65 | 65 | 15 | 19 | 65 | 15 | 65 | +50 / 0 |
| Z inversé | 76 | 21 | 21 | 76 | 61 | 59 | 76 | 21 | 0 / −55 |
| Z avec interruption | 14 | 48 | 48 | 14 | 18 | 47 | 14 | 48 | +34 / 0 |
| Z toujours silencieux | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Z toujours lisible | 170 | 170 | 170 | 170 | 170 | 170 | 170 | 170 | 0 / 0 |
| X inversé | 68 | 17 | 17 | 17 | 53 | 46 | 163 | 17 | 0 / −51 |

Sur Z ordinaire, XY, YX, X, Y, la formule fournie et le parent seul font exactement les mêmes choix. Les deux cours sont redondants pour cette règle. L’interaction des deux sources, 65 − 65 − 65 + 15, vaut −50. Former une seconde branche sert à conserver une distinction en cas de contradiction. Après le cours inverse sur X, la règle de Y reste exploitable, le parent commun est suspendu et X ordinaire perd 70 succès. Le rappel du premier sens restaure les choix mais perd les bénéfices du sens inversé. Le système conserve une version locale par domaine. Il ne sait pas encore repérer et conserver deux régimes d’un même domaine.

## Changement du raisonnement ultérieur

Sur Z, les courbes à zéro, une, deux, trois et quatre lectures sont 0, 5, 7, 10, 15 à froid et 0, 6, 11, 32, 65 après XY. La prévision a changé le premier choix dans 96 cas, le deuxième dans 38 et le troisième dans sept. Dans 83 cas elle n’a changé aucun choix. Le bras qui paie le calcul puis ignore son avis retrouve toutes les décisions à froid. Les 50 gains ont une première divergence sur un menu dont aucune offre n’a même été lue pendant la formation, vérifications comprises. Sur 835 essais, seules deux offres choisies sont déjà connues par valeur, et aucun menu entier. Un cache de ces valeurs ne peut justifier les changements décisifs. Le contrôle porte sur l’égalité exacte.

- Cohorte 0, cas 66. Les sept conventions sont encore en concurrence. La première offre lit c = 4 avant d = 5. À froid elle reste silencieuse. La seconde, choisie après apprentissage, lit c = d = 8 avant b = 12. Quatre réponses conduisent de sept hypothèses à cinq, deux puis une, la comparaison qui conserve les multiplicités. À froid une seule réponse et sept hypothèses subsistent. La règle a préparé la lecture et les réponses ont tranché le contenu.
- Cohorte 0, cas 146. La priorité donnée à la demande en cours engage une mesure dont la suite est illisible. Avec la priorité à la quantité d’information et la règle, deux lectures aboutissent à la comparaison par étendue. Aucun des trois autres bras ne la détermine. Sur Z, 11 succès exigent cette combinaison et sept succès de XY disparaissent quand on ajoute la préférence informative. Deux autres, acquis à froid et avec XY, sont également perdus par cette préférence. Les scores vide, XY, information seule et ensemble sont 15, 65, 20 et 71. L’interaction agrégée est de +1.
- Cohorte 0, cas 35 inversé. La première voie annoncée muette répond. Garder la relation conduit à un autre choix au quatrième essai et à six conventions encore possibles. La suspension locale permet la dernière lecture qui établit l’étendue. Dans le régime interrompu, suspendre l’ensemble sur une exception coûte une réussite. Un démenti justifie le réexamen de la portée.

## Coût et degré de preuve

Sur les quatre cohortes, le trajet X puis Y a coûté 512 mesures de formation, 91 240 transitions, 2 248 développements et 1 344 vérifications, avec un maximum de 25 branches. La formation de tous les témoins compris représente 1 792 essais. Sur Z ordinaire, 835 mesures d’application contre 877, 418 réponses contre 260, 1 871 conclusions tranchées sur 3 584 contre 1 106. Les 42 lectures économisées ne remboursent pas le coût des cours. Le travail de calcul passe de 3 313 021 à 3 504 561 transitions, 49 902 vérifications et 26 branches au maximum pour XY. Les temps internes, tous rendus confondus pour XY, sont de 1 141,68 ms sur les enquêtes et 283,80 ms sur leur application. Le pic résident du lecteur atteint 76 279 808 octets. La résolution des compteurs CPU de processus courts limite les interprétations chronométriques.

**Degré retenu pour la condition de lecture, V2 en C avec transfert conditionnel documenté.** Le parent se réemploie hors des deux programmes sources. Une même structure d’intervalle est fournie par trois capteurs. Le changement de lignée intellectuelle, la reconnaissance de l’alignement et l’accumulation sans oubli ne sont donc pas établis. La compétence N3 de HOLE et CATL reste V1 dans ce montage. Le savoir acquis porte sur la préparation d’une lecture de l’expérience. Aucune mémoire de C ne franchit la frontière native.

## Vérification

[Formation](evidence/U867b-formation.json.gz) · [Cohorte 0](evidence/U867b-retention-0.json.gz) · [1](evidence/U867b-retention-1.json.gz) · [2](evidence/U867b-retention-2.json.gz) · [3](evidence/U867b-retention-3.json.gz)

```sh
node scripts/unified/relational/retained-study.mjs --replay
node scripts/unified/relational/condition-witnesses.mjs
node --test --test-concurrency=1 tests/unified/readable-effect.test.mjs tests/unified/comparative-inquiry.test.mjs
```

Les 28 cours et les 32 256 applications ont été exécutés une seconde fois. Les traces de choix et leurs contrôles sont identiques. Empreinte agrégée `a498b183f239aafe89cc3bffc3a8cf7deebaa507eb64884a795a5caaee5ac5c7`. Les deux commandes d’examen sont réservées au contrôle hors décision.
