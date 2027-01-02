# U896d · Retrouver la bonne occurrence quand plusieurs propriétés changent

[Protocole](U896-protocole.md) · [Premier audit](U896-audit.md) · [Correction](U896-contenu.md) · [Fiche MEMO](distillation/MEMO.md) · [40 départs](evidence/U896d-general.json.gz) · [132 essais ciblés](evidence/U896d-cases.json.gz) · [270 niveaux](evidence/U896d-levels.json.gz) · [Contrôle des correspondances](evidence/U896d-observations.json.gz) · [Relations](evidence/U896d-growth.json.gz)

Le contenu pertinent peut provenir d’une possibilité que le moteur n’a pas retenue. Préserver uniquement la dernière décision perd cette information. Préserver toute l’histoire sans la portée des observations réintroduit des possibilités périmées. Dans MEMO, K construit à chaque présentation une collection de références qui expire à la présentation suivante. L’enseignement fournit cette durée, les opérateurs de perception et la famille des changements admissibles. K détermine les objets, les correspondances et les transformations requises. Ce premier résultat reste circonscrit au développement.

## Comparaison native

| Condition | Jeux sur 40 | Niveaux sur 270 | Gestes | Transitions débitées | Tests |
|---|---:|---:|---:|---:|---:|
| K contemporain à vide | 15 | 119 | 4 087 | 11 220 483 | 92 340 |
| K observateur | 15 | 119 | 4 080 | 11 766 906 | 92 777 |
| K sans liaison | 15 | 119 | 4 087 | 11 561 361 | 92 416 |
| [K instruit U895b](U895-resultats.md) | 31 | 218 | 5 154 | 17 717 874 | — |
| K instruit U896d | 32 | 222 | 5 189 | 18 037 476 | 123 149 |
| Redémarrage à froid | 32 | 222 | 5 189 | 18 037 476 | 123 149 |

Les cinq admissions officielles donnent 5/5, 33/33 en 864 gestes. Les 35 autres donnent 27/35, 189/237 en 4 325 gestes. Les 39 autres parcours sont identiques à U895b. Les 40 redémarrages reproduisent les parcours de la condition active. Sur les 103 crédits de plus qu’à vide, 18 sont des premiers déblocages et 85 sont obtenus ensuite. Huit premiers arrêts laissent 40 niveaux en aval sans lecture. Il n’y a aucune perte de crédit dans cette comparaison.

Le cumul courant emploie 558 101 développements, 507 recherches, 380 enquêtes et 482 sondes. Le maximum local atteint 32 branches. Sur 5 197 consultations, médiane 3,56 ms, p95 10,18 ms et pointe 1 137 ms. Le CPU mesuré est de 78,55 s contre 66,77 s à vide et 80,38 s au redémarrage. Ces temps d’un seul passage dépendent de la machine et des travaux simultanés.

## Épreuve du mécanisme enseigné

Au geste 1, la commande diffère déjà du cours précédent mais les deux positions désignent la même figure. La première divergence d’état public survient au geste 23. La nouvelle commande en (25, 47) retrouve la figure observée en (16, 22). La commande en (50, 27) laisse échapper le troisième niveau. Après cette divergence les suites ont chacune leur propre histoire.

| Variation sur MEMO | Crédits | Gestes | Conclusion locale |
|---|---:|---:|---|
| Cours précédent | 2 | 25 | La prochaine référence n’est pas reconstruite |
| K instruit | 6 | 60 | Les 54 antécédents et les six crédits sont retrouvés |
| Sans la mémoire de la vue, ou dernier choix seul | 2 | 25 | Même écart au geste 23 |
| Seulement les objets écartés quand il en existe | 6 | 60 | La vue complète constitue une réserve plus large que nécessaire ici |
| Toutes les vues à égalité | 2 | 25 | Ambiguïté avant le geste 26 |
| Un seul trait par objet | 1 | 13 | Perte face au cours précédent |
| Couleur fixe, orientation fixe ou identité exacte | 3 | 32 | Premier écart au geste 33 |
| Taille fixe | 4 | 41 | Écart au geste 42 |
| Indicateurs tous entièrement visibles | 5 | 59 | Réception bloquée au dernier retour intermédiaire |
| Progrès supposé sans lecture | 6 | 60 | Aucun des 54 progrès intermédiaires mesuré |
| Profils parents seuls, relation retirée ou priorité tardive | 2 | 25 | L’occasion de l’utiliser dépend de sa mobilisation sous budget |
| Calcul direct à mêmes hypothèses | 6 | 60 | 354 539 transitions et 661 tests, contre 366 507 et 1 373 |

Le calcul direct utilise jusqu’à 26 branches contre 32. K instruit engage 56 sondes et 19 enquêtes sur les six niveaux. Le cube des huit conditions donne une interaction couleur × orientation de +1 crédit, couleur × taille et orientation × taille de 0, et une interaction d’ordre trois de +2. Ces différences portent sur des scores cumulés avec accès séquentiel aux niveaux. Elles ne dénombrent pas des gains indépendants. Les correspondances aux gestes 43, 45 et 59 exigent concrètement les trois transformations.

## Fécondité, filiation et limites

Les [liens L62 à L73](evidence/U896d-growth.json.gz) séparent les deux apports anciens du principe nouveau, les retraits et les bénéficiaires sans gain. Le bilan courant passe à 47 clauses déclarées et 21 chaînes dans les preuves, dont une qui relie la comparaison entre vues à la continuité d’un témoin. Dix-huit formes de l’atlas sont citées sur les 900. Ce nombre n’attribue aucun crédit à la taille du répertoire.

| Direction | Effet contrôlé et limite |
|---|---|
| Ascendante | L’adresse ou la marque, le contenu invariant et la portée de la correspondance sont séparés. Les 767 couples de dessins comparés sur pixels retrouvent les mêmes témoins que le calcul réduit. |
| Descendante | Une référence simultanée, une vue qui expire et des présentations qui se transforment peuvent fournir le même service. Une référence valable jusqu’à réfutation reste une possibilité à éprouver. Des survivances concurrentes imposent une suspension. |
| Horizontale | MEMO reprend la comparaison de REWI et la réception d’une mesure de DICO. Les deux permissions sont nécessaires à la liaison étudiée. Aucun crédit supplémentaire en sens inverse sur REWI ou DICO, ni sur LS19. |
| Transversale | Sur 60 consultations, 11 sélections sans comparaison, 22 comparaisons d’exemples, 27 sous transformation. Les profils des services guident la composition. La demande et le domaine des transformations sont programmés. Les termes de la méthode sont présents dans REWI, avec zéro collection antérieure reconstruite et zéro sélection du calcul sous transformation. |
| Réflexive | N3 reste à éprouver sur un choix du raisonnement. Une opération intellectuelle laissée de côté peut fournir le témoin qui manque à une nouvelle expérience, à condition que sa justification soit encore valide. |

Les gestes de K et les observations publiques coïncident avec H. Les 45 démentis, neuf confirmations et six crédits classés par l’examinateur historique de H gardent leur interprétation propre. Pour K, le premier gel avait cinq attributions erronées de contenu dont quatre modifiaient le rôle de l’objet antérieur. La correction conserve chaque commande et supprime ces cinq écarts. La continuité de la marque et celle du contenu peuvent mener à deux réponses distinctes. Il reste à justifier la priorité du signal en cas de conflit inédit.

### G, M et R

- G construit les 54 correspondances dont 48 avec un membre non sélectionné. Une figure est réutilisable même si elle ne donnait pas lieu à une action.
- M passe d’un producteur à l’autre selon la relation à maintenir. Le recours au direct reste moins coûteux lorsque les opérateurs et leur enchaînement sont déjà fournis.
- R conserve deux témoins partiellement masqués au geste 59 et exige une preuve complète du nouvel indicateur. Ce contrôle change la mesure, son retrait complet ne change pas le score.

### Reprise

Le premier projet non admissible est celui du niveau 3 de DICO. LS19 et SKBN restent sans différence accessible au deuxième niveau. Cinq autres arrêts sont classés au plafond de calcul, SS06 au niveau 2, SS08 au 4, SS09 au 2, SS10 au 4 et SS18 dès l’ouverture. Les deux prochains examens concernent la reprise d’une preuve sur un groupe dont la composition change et l’usage d’un moyen d’action encore insuffisamment identifié. H, U447z, le pilote et le site restent inchangés. AC reste en pause. D est fermé.

```sh
node scripts/unified/transmission/collection-results.mjs
node scripts/unified/transmission/nested-results.mjs
node scripts/unified/transmission/collection-readings.mjs --inside
node scripts/unified/transmission/collection-growth.mjs
node --test --test-concurrency=1 tests/unified/cross-readings.test.mjs tests/unified/serial-exchange.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/series-growth.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/cohort-growth.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/pattern-growth.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transcription-growth.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/useful-report.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/impulse-growth.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/address-growth.test.mjs tests/unified/measurement-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/duration-growth.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/view-growth.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/collection-growth.test.mjs
```
