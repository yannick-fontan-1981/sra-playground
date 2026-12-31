# U660 · Composition informationnelle réservée

Protocole du 31 décembre 2026, avant toute exécution du générateur. [Mandat](../GSA-generation-autonome-des-possibilites.md) et [réservation U649](U649-protocole.md). Épreuve symbolique distincte des jeux ARC, sans changement de pilote ni nouvelle autorisation.

## Ce que l'on cherche à invalider

Le modèle croit qu'un événement est utile seulement par l'une de ses lectures. Lorsque deux mondes exigent des gestes incompatibles, ce découpage peut rendre la suite impossible à certifier. L'hypothèse est que le regroupement de plusieurs observations du même geste redonne un moyen. Si une opération peut en supprimer une autre, le modèle doit trouver une expérience qui conserve ce moyen jusqu'au moment utile.

Le premier cas sera la première réalisation de la condition `early`, répétition zéro, dans l'ordre tiré de l'empreinte du commit qui contient ensemble ce protocole, le lecteur et le générateur. Garder le tout premier verdict même négatif. Les exercices unitaires ont vérifié séparément une paire de composantes et deux témoins scalaires, jamais leur composition dans ce générateur.

## Frontière

Un état initial est représenté par sept cases catégorielles publiques, dont certaines peuvent être inconnues. La grammaire des observations et le crédit du milieu sont fournis. Huit configurations complètes sont visibles dans les essais préalables. Le lecteur choisit un geste à chaque essai, enregistre les observations, les commandes qui restent et le crédit éventuel. Au même état initial, il choisit une commande encore inexplorée. Chaque essai dure un geste. Le milieu propose 11 à 14 commandes, soit 88 à 112 essais. Cette acquisition systématique est coûteuse. Aucun exemple de programme en plusieurs gestes n'est présenté.

Les huit ouvertures d'épreuve cachent tout ou partie des traits distinctifs. Même interface pour le lecteur pendant l'acquisition et le test. Il ne reçoit que les cases, le menu et le budget courant, puis le geste joué et son retour. Le lecteur ignore la condition expérimentale, l'ordre des configurations, la règle de crédit, le générateur, les rôles des commandes, les autres futurs et le choix exact de référence. Les ordres de menus, états, couleurs, colonnes et commandes sont permutés. Les comparaisons appariées conservent les mêmes permutations. L'apprentissage ne traverse pas les répétitions. Aucun retour de l'examinateur ne rentre dans la mémoire.

**Aides résiduelles.** Il s'agit de recomposer des cas partiellement observés dont les effets individuels ont été appris dans le même univers. L'existence d'un crédit à rechercher, l'identification des cases, la stabilité supposée des observations d'une opération et l'intersection des menus successifs sont préparées. Le déclenchement de la seconde tentative après échec de la première et la grammaire de composition sont codés. Ni la segmentation des pixels natifs ni l'invention d'un objectif sans exemples de crédit ne sont évaluées ici.

## Épreuves et témoins

Douze tirages déterministes, sept conditions et huit états par tirage. Un tirage utilise une seule source de hasard dérivée du SHA complet. Une réponse composite présente deux composantes utiles et un double inversé. Une lecture isolée présente une autre composante. Des leurres et répétitions s'ajoutent. Le lecteur est comparé à une énumération indépendante qui éprouve toutes les premières commandes pour chaque classe d'ouvertures indiscernables.

| Condition | Différence pertinente |
|---|---|
| early | Prendre la mesure composite détruit la mesure isolée |
| reverse | La perte est inversée |
| free | Les deux mesures restent disponibles dans les deux ordres |
| mutual | Chacune supprime l'autre |
| branch | La première réponse décide laquelle de deux mesures composites est utile |
| common | Le même geste donne crédit pour les huit états |
| one-left | Une composante est déjà observable et le budget est réduit d'un geste |

Comparer les quatre combinaisons de composition des lectures et de prise en compte de l'expiration. Ajouter le calcul direct avec la même inférence, la projection scalaire avec quatre fois plus de calcul, le retrait effectif de la couverture, le retrait de son lien fonctionnel, le choix glouton, le regroupement d'emblée de toutes les valeurs mesurables, un retrait fictif et l'absence d'expérience. Le retrait de couverture ne supprime pas le capteur. Le témoin de lecture brute peut exploiter tous les champs sans invoquer cette forme. Il fournit un contrôle fort.

## Décision et mesures

Le premier essai est concluant pour la construction d'un moyen si le premier calcul échoue, une propriété conservée et un changement de représentation sont tracés avant action, la seconde proposition est sûre d'après l'énumération, ses retours annoncés se produisent, le lecteur obtient le crédit dans le budget, et le retrait de la combinaison l'en empêche. Mesurer l'expiration à part en vérifiant l'échec ou le succès du choix sans prise en compte des pertes. Vérifier les huit états, les inversions, les alternatives et les refus. Un crédit obtenu par hasard dans une branche ne prouve pas la sûreté. Le témoin brut ou le direct peuvent retrouver le même résultat à moindre coût. Ce résultat contredirait la nécessité de l'atlas pour ce laboratoire.

Budget de trois gestes, deux pour `one-left`. Par choix, au plus 32 branches de construction et de sélection avec consultations facturées, 2 048 projections élémentaires et 12 288 comparaisons de champs entre paires. Seul le témoin de recherche longue multiplie ces plafonds de recherche par quatre. Les plafonds ne comptent pas les opérations internes aux primitives. La mémoire du lecteur contient au plus 16 ouvertures complètes et 24 interventions par ouverture. Seuils de qualification du coût de laboratoire de 250 ms par décision et 512 Mio de mémoire résidente du processus. Déclarer un dépassement sans effacer le résultat. Mesurer séparément le coût d'acquisition et de décision, avec les preuves et leur sérialisation dans le coût total. L'énumération de référence n'entre jamais dans les coûts du lecteur.

Les diagnostics conservent les empreintes avant geste et à la réception, les lectures, les options, le crédit, les occasions, les branches, les limites, le temps et la mémoire. Le premier essai est écrit séparément avant les autres résultats. Reproduction sur la révision de gel, dans une copie propre, par `node scripts/unified/held-observations.mjs <SHA-complet> <sortie-neuve.json.gz>`. Aucune sortie existante n'est remplacée. Le script produit aussi une copie de la première mesure en suffixe `.first`.
