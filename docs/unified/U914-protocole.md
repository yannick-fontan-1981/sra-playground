# U914a · Coopérer sans condamner la sortie d'un participant

[Dernier bilan](U913-resultats.md) · [Preuve historique](evidence/U900a-attainment.json.gz) · [Instruction](instruction/release.json) · [Registre](distillation/registre.md)

## Périmètre du gel

La réussite historique de H et le dernier échec de K sont déjà connus. Le trajet de développement de SS18 a été vu avant ce gel. La lecture hors ligne du calcul historique a inspiré l'idée de partager des obligations concurrentes. Une première simulation extérieure avec ordre de travail imposé a servi de diagnostic. Le nouveau lecteur a ensuite obtenu 410 gestes dont 80 sur la dernière ouverture, en reconstruisant seul la répartition et l'ordre depuis ses perceptions et sa mémoire locale. Cette mise au point ne prédit pas le résultat des autres départs.

K reçoit 64 clauses dont une hypothèse humaine sur la disponibilité des participants après une tâche. Les opérateurs de rapprochement, la règle d'affectation, le classement des distances et les critères de révision sont fournis par le développement. La clause ne transporte ni état, ni lecture de H, ni identité de jeu, ni nombre d'acteurs, ni instruction de geste. Aucun souvenir hors de la partie, aucune preuve de découverte autonome du principe. Le pilote inchangé, H, U447z, les gels précédents, le site et les contrôles réservés restent hors intervention. Les droits demeurent A+B en développement, C isolé et D fermé.

## Ce que le modèle construit

**G et descente.** Le modèle déduit des marques et de l'état des accès les postes qui doivent rester tenus lors de l'arrivée. Quand il faut autant de participants que de destinations et que tout le matériel disponible est requis, il vérifie si une unité reste hors de portée en tenant les passages contingents fermés. Une séparation peut dépendre de la projection. Un essai de transfert recherche alors un état où la matière rejoint des régions utiles.

Les états terminaux de cette recherche sont classés par déplacement effectué et distance d'affectation restante, puis par nombre de groupes autonomes et travail résiduel. La limite de 32 états terminaux par première recherche s'applique à la file de déplacements et ne donne aucun droit de consultation supplémentaire. Chaque état développé et chaque transition de recherche sont débités. Si une zone a plus de travail que de matériel, K la rapproche d'une zone complémentaire. Les tâches courtes qui ont une entrée utilisable sont prioritaires. Après chaque déplacement simulé d'un groupe, les autres doivent conserver leurs biens réservés. Le modèle réévalue leur premier pas possible à la fin du sous-projet. Il teste une sortie du dernier intervenant, y compris l'éventualité d'une extraction par un autre. Les distances finales tiennent compte d'un détour produit par réflexion. Ces critères limitent les essais. La simulation conjointe complète valide les commandes. Les résultats reçus en cours de partie conditionnent la poursuite du plan.

**M, E et horizontalité.** La demande porte sur le maintien des conditions pendant l'arrivée. Les producteurs sont reliés par leurs effets, unités, fenêtres et prémisses. Le modèle peut utiliser des ressources déjà accessibles, envisager un transfert, ou garder la recherche conjointe. Les propriétés permettent également une question inverse. L'algorithme de spécialisation reste programmé. Le tri des tâches dépend des acteurs et de la géométrie reconstruits, sans ordre importé. Aucun avantage de cette représentation ne sera déduit du simple nombre de consultations.

**R et transversalité.** Une ressource affectée à un poste interdit de la compter une deuxième fois. Un travail local qui empêche les suivants ou condamne son auteur contredit le projet. L'existence d'une première action et le rayon d'échange optimiste sont des indices. Ils ne prouvent pas que la destination est atteignable.

**N3.** Le même problème de disponibilité se pose à la recherche intellectuelle. La consultation examine les incompatibilités explicites de phase ou de prémisse, puis ouvre dans l'ordre de prix les offres encore admissibles. Elle peut repartir d'une autre offre si une prémisse ne se démontre pas. Les inconnues ne valent pas contradictions. On peut différer l'affectation des acteurs à un obstacle du trajet ordinaire. Si le projet distinct échoue avant la limite, l'affectation ordinaire se réactive. Il s'agit d'un principe fourni, dont l'utilisation et l'acquisition doivent rester séparées.

## Contrôles

Les trois changements d'économie de recherche sont croisés dans huit conditions sur les sept départs déjà autorisés. Les autres retraits portent sur le besoin de se répartir, le transfert initial, l'ordre, la mobilité ultérieure, le dernier dégagement, la révision d'une affectation, les poids de distance, la portée mémorisée, la superposition, l'arbre, la recherche directe et le catalogue plat. Le groupe de 29 variantes ne constitue pas 29 épreuves indépendantes. Les cinq variantes sur 40 départs contrôlent le témoin, l'instruction complète, deux ruptures d'utilisation et la reconstruction après redémarrage. Le premier effet de décision, les gestes réellement exécutés, le prix de formation du projet, le coût de continuation et les éventuelles pertes doivent être distingués.

Les plafonds restent à 32 branches par consultation et 60 000 développements, 300 000 arêtes, huit recherches, quatre enquêtes, douze sondes et 12 288 tests par épisode. C ne fournit aucune donnée à ces bras. En C, les 1 944 contextes logiques à trois valeurs conservent la même conclusion dans les deux calculs, dont 1 936 retiennent le travail conjoint. La consultation différée ouvre 2 920 branches contre 4 152 et consomme 128 674 arêtes contre 114 768. Sur 24 dispositions nouvelles, avec 22 branches déjà consommées, la seconde procédure termine le trajet et la première échoue par manque de budget. Si une unité est excédentaire, l'obligation de toutes les réserver disparaît. Ce sont des essais de calcul, sans crédit natif.

```sh
node scripts/unified/transmission/release-teaching.mjs
node scripts/unified/relational/provider-order.mjs
node --test --test-concurrency=1 tests/unified/duration-of-need.test.mjs tests/unified/access-services.test.mjs tests/unified/substitution-services.test.mjs tests/unified/opportunity-services.test.mjs tests/unified/admission-services.test.mjs tests/unified/reliability-services.test.mjs tests/unified/survey-services.test.mjs tests/unified/intermittent-effect.test.mjs tests/unified/scope-affinity.test.mjs tests/unified/release-planning.test.mjs
node scripts/unified/transmission/release.mjs ../u-lab/U914-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/release.mjs ../u-lab/U914-contrast previous,combined,only,alone,direct,plain,reverse,flat,parent,withheld,unpaid,eager,prescreen,predelay,preassign,all,screen,delay,first,stranded,order,freedom,release,revise,unit,arrival,walk,nomemory,nooverlay 4
```

Utiliser Node 24 et deux répertoires de sortie neufs pour les exécutions natives. [Contrôle des consultations](evidence/U914a-consultations.json.gz) · [Origine de l'enseignement](evidence/U914a-release.json.gz).
