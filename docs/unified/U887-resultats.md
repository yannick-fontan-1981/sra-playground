# U887b · Ce qu'une question résout et ce qu'elle laisse à apprendre

[Gel](U887-protocole.md) · [Profils](U880-croissance.md) · [Bénéficiaires](U878-fecondite.md) · [Distillation](U850-distillation.md) · [Rétention](U860-apprentissage.md)

En C isolé, viser les désaccords qui changent l'issue actuelle donne **26 décisions justifiées supplémentaires** à nombre de questions égal. Sur une autre tâche après redémarrage, le même traitement donne **12 gains et 16 pertes**. L'objectif de l'enquête a donc des conséquences différentes sur la décision et sur l'apprentissage suivant.

## Ce que le programme construit

Exemple vérifiable dans la [synthèse](evidence/U887b-relevance.json.gz), histoire 7, demande 18. Deux fonctions doivent être assurées avec deux unités. La seconde dépend de la validité d'un relais entre deux groupes de personnes. Le lecteur dispose de trois conventions encore compatibles. Il essaie d'abord de satisfaire la demande sans la ressource contestée, puis en l'admettant. La conclusion change. Une information manque.

Le profil précise que le relais peut dépendre d'un mandat orienté. Le lecteur construit deux groupes disjoints de deux personnes. Il compare un passage sans mandat au même passage avec une autorisation du premier membre sortant au premier membre entrant. Chaque essai partage deux paires de lois. Le premier sépare une seule des deux paires qui changent la décision en cours. Le second les sépare toutes les deux. Le lecteur propose le second. Après le retour il reste deux conventions possibles, suffisantes pour ce projet.

Le concepteur fournit les lois candidates, les propriétés, les opérations, la réduction par symétrie et le critère de sélection. La demande publique ne nomme ni partenaire ni méthode. Le lecteur instancie les questions, prévoit les désaccords et filtre ses hypothèses après un retour réel. Les hypothèses conservées diffèrent selon la réponse. Le critère lui-même reste fourni.

| Variante sur 12 circonstances chacune | Questions | Interprétation |
| --- | ---: | --- |
| Offre contestée indispensable | 12 | La permission change le verdict |
| Substitut indépendant | 0 | Un plan commun suffit |
| Substitut d'origine partagée | 8 | La multiplicité apparente peut masquer une incompatibilité |
| Dépense au-delà du disponible | 0 | Même le cas favorable échoue |

Les 48 verdicts sont justifiés. Une conclusion d'impossibilité démontrée compte ici comme réponse. Aucun niveau de jeu n'entre dans ce décompte.

## Comparaisons appariées

| Traitement | Réponses justifiées sur 432 | Sondes émises | Demandes avec coupure | Pic de branches | Réemploi sur 96 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pertinence pour le projet | 409 | 47 | 0 | 32 | 24 |
| Enquête retirée | 362 | 0 | 0 | 32 | 0 |
| Séparation de toute paire, une sonde au plus | 383 | 47 | 0 | 32 | 28 |
| Séparation de toute paire, deux sondes au plus | 409 | 73 | 0 | 32 | 40 |
| Enquêter même si le désaccord est sans conséquence | 383 | 90 | 0 | 32 | — |
| Profils hérités seuls | 351 | 0 | 69 | 32 | — |
| Énumération sans réduction | 362 | 0 | 47 | 32 | — |
| Ordre inverse | 409 | 47 | 0 | 32 | — |
| Propriétés recodées en direct | 409 | 47 | 0 | 24 | — |
| Premier terme, contrôle risqué | 362 | 0 | 0 | 32 | — |

- Sur 47 enquêtes ciblées, 41 premières propositions diffèrent de la séparation générale. Dans 34 cas il reste plusieurs termes après l'enquête. Les 23 abstentions restantes correspondent à une information incomplète. Choisir le premier terme donnerait 32 succès de fait sans justification et 15 erreurs.
- Le retrait des propriétés précises change également la capacité de finir sous le plafond. Le direct retrouve toutes les questions, réponses, mises à jour et plans avec un pic inférieur. Le gain est attribuable aux distinctions exploitées et à l'économie de recherche. Une supériorité de la représentation déclarative reste à établir.
- Sur 432 demandes, on trouve 31 mémoires initiales et 50 entrées publiques distinctes. Avec la mémoire, la demande et la loi externe, 431 triplets sont distincts. Leur décompte donne 408 réponses justifiées contre 382 à séparation générale. Les cas construits restent dépendants.
- Coût cumulé du ciblage sur 479 appels, 4 445 développements, 337 521 arêtes et 7 313 tests, p95 observé de 6,07 ms par appel. Séparation générale à une sonde, 4 596 développements, 342 754 arêtes et 7 422 tests. Calcul direct, 4 445 développements, 259 021 arêtes et 4 395 tests, p95 de 4,10 ms. Ces temps décrivent une passe. Le plafond de 32 branches est commun aux opérations d'une consultation. Seule une réponse publique permet de poursuivre sur une consultation nouvelle.

## Réemploi et limites

Chaque lecture suivante se fait dans un processus neuf qui reçoit uniquement les termes survivants et la nouvelle situation à sept porteurs. Il n'a droit à aucune nouvelle mesure. Les 384 redémarrages représentent quatre traitements de 96 lignes appariées, six contextes de départ, deux nouvelles entrées publiques et 24 couples distincts de mémoire et d'entrée dans le traitement ciblé. Ses 24 réussites correspondent à huit couples distincts. Vingt réussites concernent l'orientation directe du mandat, quatre le sens inverse.

L'absence d'enquête ne permet de conclure sur aucune ligne. Face à la séparation générale à une sonde, le ciblage gagne 12 fois, perd 16 fois, et égale 68 fois. En autorisant la séparation générale à poser une seconde question, le ciblage perd 16 fois sans gain. Ce dernier bras utilise 26 sondes supplémentaires à l'apprentissage. Il ne démontre aucun gain à effort égal.

**Rattachement.** G génère une expérience, M confronte ses conséquences à celles des partenaires substituables, R constate si une offre manque, E rend interrogeables les conditions de portée et de mandat. Le contrôle réflexif N3 porte sur la sélection d'une opération d'enquête par son effet sur le raisonnement puis sur une tâche ultérieure. Il reste à éprouver un arbitrage qui préserve les distinctions susceptibles de resservir, sans avoir accès à la tâche future. Aucune conclusion sur un transfert natif ou indépendant. Aucune écriture dans K natif.

## Reproduction

Node 24 et [sources du gel](https://github.com/yannick-fontan-1981/sra-playground/tree/45ace69e645b8e28ceb2036e2d23b6d2cf90f74f). Les [réponses](evidence/U887b-decision.json.gz) et [reprises](evidence/U887b-retention.json.gz) sont scellées. L'examinateur recalcule les partitions, les coûts, les droits, les choix, les termes et la validité de chaque réponse. Les temps peuvent varier en relançant la génération décrite au protocole.

```sh
node scripts/unified/relational/useful-report.mjs
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/useful-report.test.mjs
```
