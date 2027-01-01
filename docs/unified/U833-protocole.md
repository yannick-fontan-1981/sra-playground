# U833a — Rendre disponible l’entrée d’un moyen indirect

[Mandat](GSA-unification-modelisation-raisonnement-decision.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Distillation](GSA-distillation-bidirectionnelle.md) · [Point de départ U832](U832-resultats.md)

Le modèle commun a déjà un calcul de transfert entre deux régions. La version initiale exige que la position de départ soit immédiatement accessible à pied depuis le dispositif et que toutes les lois d’action soient univoques. Ces deux hypothèses peuvent bloquer la recherche avant la simulation. Une entrée peut elle-même être rendue accessible, et une loi hypothétique peut être testée pendant l’exécution.

## Extension commune

Le lecteur de coexistence avait fourni un exemple de cette décomposition. La branche K conserve son interdiction d’importer ce lecteur, son ordonnanceur, ses gestes ou ses plans. Son propre calcul géométrique propose désormais, en plus du mode immédiat historique, des entrées dont le coût de préparation peut être payé avec le stock local. L’exposition de ce diagnostic a orienté cette extension. Aucune revendication d’indépendance.

1. Quand le coût minimal estimé de la marche dépasse le stock, rechercher une arrivée dans une région visée. Énumérer en même temps l’entrée correspondante et le placement du moyen. Une entrée sèche peut avoir un accès qui demande des appuis à construire. Comparer d’abord les besoins de stock, puis les déplacements et la portée.
2. Vérifier l’effet présumé dans une projection simplifiée. Relever si l’entrée se vide et si le moyen reste en place. Cela renseigne sur les besoins à renouveler. La projection simplifiée ne peut jamais valider un geste à elle seule.
3. Appliquer la méthode commune d’attribution de fonctions au premier support manquant du nouveau trajet. Admettre les lois encore hypothétiques, puis les contrôler au fil des observations.
4. Construire le petit graphe d’obligations répétées avec les préconditions, les effets et les consommations. Depuis toutes les configurations où la dette est nulle, propager à rebours le coût minimal et les prochaines opérations ex æquo. Ce calcul ne reçoit aucune coordonnée ni commande. Au plus six prédicats, douze opérations, huit résultats, avec débit sur les recherches, développements et arêtes ordinaires.
5. À chaque état simulé, recalculer la dette et les faits présents. Utiliser les opérations disponibles pour évaluer les suites dans la recherche physique existante. Les autres gestes restent accessibles. Rejouer la suite dans le domaine des lois non restreint avant de la proposer et la réviser après chaque commande.

La famille de l’opération géométrique, les quatre types de sous-buts, la fonction de classement et la place de cette proposition après les tentatives existantes sont programmées. Les positions, appuis, possibilités de reprise, attribution, choix de l’ordre et suite de gestes sont calculés pour l’épisode. La composante d’apprentissage de U832 reste locale. Aucune écriture durable.

## Hypothèses à reproduire

SS10 déjà exposé passe en mise au point de zéro à trois niveaux terminés. On attend une interaction entre l’enquête conditionnelle et l’entrée préparée. La première sans la seconde n’a pas su réaliser le passage. La seconde sans la première peut reconstruire un trajet sous une loi erronée. Le retrait du lien entre disponibilité et approche devrait rétablir l’échec. En revanche, le maintien fictif de la présence entre deux services et la sélection d’un unique type d’opération disponible peuvent rester sans conséquence. Surveiller aussi les coûts des 39 autres départs. L’essai ne couvre aucun jeu réservé.

| Bras | Contenu ou retrait |
|---|---|
| population | U831, correction du groupe |
| prior | U832, groupe et enquête conditionnelle |
| withoutcontact | Groupe et entrée préparée |
| model | Groupe, enquête et entrée préparée |
| withoutpopulation | Omettre les réattributions de contrôle, conserver les autres calculs |
| myopic | Oublier la seconde mesure préparée |
| unlinked | Retirer le lien au premier choix de contrôle |
| certain | Refuser la composition en présence de lois concurrentes |
| immediate | Calculer l’entrée possible puis refuser sa préparation |
| fixed | Fixer l’orientation et la position courante du moyen |
| flatrank | Même calcul, remplacer le guidage par le classement spatial historique |
| sum | Additionner les distances et compter les déficits, sans graphe |
| sever | Retirer uniquement la condition d’accès pour l’approche de l’entrée |
| retain | Ne pas déclarer le départ comme consommation de la présence |
| free | Ne pas restreindre les lois par l’attribution des fonctions |
| serial | Ne suivre que la première opération abstraite admissible dans le classement |
| direct | Calculs locaux de même force à la place des requêtes d’atlas |
| permuted | Présentation permutée |

L’interaction en niveaux vaut `model − prior − withoutcontact + population`. Le témoin direct partage l’algorithme de services répétés. Il n’en mesure pas la nécessité. Le témoin de somme et les retraits en testent différentes parties. Les variations de travail hors du point de divergence doivent être déclarées. Comparaison à plafonds identiques sur A+B, premier écran et rejeu des gestes, sans aide, avec et sans les proposants historiques disponibles dans le graphe des imports. Le pilote intact, U447z, les exclusions, la fermeture de D et le gel des 900 formes sont préservés.

## Vérification

Révision détachée, Node 24. 82 tests réussis avant gel. Sept nouveaux contrôles, dont 128 comparaisons de distances abstraites avec une exploration en avant. Le petit monde construit vérifie indépendamment le caractère exécutable d’une entrée à un seul appui. L’échec reste possible si la position n’est pas réalisable.

```sh
node --test --test-concurrency=2 tests/knowledge/atlas/role-experiment.test.mjs tests/knowledge/atlas/reopen-membership.test.mjs tests/knowledge/atlas/role-reception.test.mjs tests/knowledge/atlas/surface.test.mjs tests/unified/common-relations.test.mjs tests/unified/common-decision.test.mjs tests/unified/common-inquiry.test.mjs tests/unified/common-mobility.test.mjs tests/unified/common-surface-facts.test.mjs tests/unified/common-surface-program.test.mjs tests/unified/common-surface-lineage.test.mjs tests/unified/common-inquiry-record.test.mjs tests/unified/common-surface-verdict.test.mjs tests/unified/common-membership.test.mjs tests/unified/missing-opening.test.mjs tests/unified/membership-results.test.mjs tests/unified/common-contact-diagnostic.test.mjs tests/unified/contact-diagnostic-results.test.mjs tests/unified/common-prepared-input.test.mjs
node scripts/unified/prepared-study.mjs ../u-lab/U833-matrix model,prior,population,withoutcontact,withoutpopulation,myopic,unlinked,certain,immediate,fixed,flatrank,sum,sever,retain,free,serial,direct,permuted 4
```