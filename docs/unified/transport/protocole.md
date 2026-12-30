# HT01 · Emprunter une technique à un jeu de poussée

Protocole annoncé avant intervention dans le pilote. Recherche sur `feat/gsa-world-models`, en complément du [protocole permanent U235](../README.md#u235--protocole-permanent-délargissement-hid--gsa). Les admissions historiques et leur comptage restent figés. L'enseignant est le solveur TypeScript de PicoKosmos. Les hypothèses et les annotations viennent de Codex. Aucune réponse humaine ou validation par Yannick n'est supposée.

## Ce qui reste à apprendre

Dans le solveur, une charge peut individuellement atteindre une destination qui ne lui est pas disponible collectivement. Une autre charge peut en avoir absolument besoin. Le rôle à transposer est **la possibilité à usage exclusif**, en distinguant l’existence d’une affectation, la possibilité d’imposer un choix et l’exécution conjointe des choix.

* Une quantité disponible une seule fois peut être consommée par un autre besoin. Un groupe de besoins qui a trop peu d'issues prouve une impossibilité seulement si les issues sont exhaustives et les besoins obligatoires. Une capacité renouvelable ou une alternative omise invalide la conclusion.
* Projeter l'effet d'un choix puis réaffecter les autres besoins. Conserver les choix interchangeables. Essayer aussi la réciproque, les capacités multiples, les priorités, les coûts et le délai de disponibilité. Une affectation même parfaite peut former une boucle ou couper une dépendance.
* Une preuve vaut sur ses prémisses. Après un changement, retrouver les rôles et vérifier l'effet. Interrompre la suite incompatible. Compter les retours à l'état antérieur comme des gestes et revérifier ce qui a été récupéré. Ne pas confondre une hypothèse abandonnée en simulation avec une commande undo.
* Mesurer par retrait le passage de la prédiction à l'intervention. Un calcul seul ne prouve aucun progrès.

## Témoin avant modification

Révision `aeb94d25333c4e96ceb3046e588be882a14afbe7`, Node 24.22.3, édition `counted-factoredsharedparticipants`, vue native. Empreinte des entrées du banc `cea6a31ca9cb92c609c8e5f138c53ff3cf38ec555e385cccbdbbe88511e060f0`. Parcours chronologiques puis rejeu sur un autre répartiteur natif par `scripts/unified/replay.mjs`.

| Admission | Gestes du niveau 1 au 6 | Première limite observée | Attente et hypothèse rivale |
| --- | --- | --- | --- |
| ZIPP | 8, 15, 15, 15, 24, 24 | Dès la troisième grille, 16 développements pour 15 transitions. Sur la cinquième, 38 pour 24. | Un pas consomme l'unique entrée d'une case. Tester si la réservation prévient des impasses avant les essais. Les obligations locales pourraient déjà suffire. |
| THER | 3, 3, 4, 4, 5, 6 | Le premier clic n'active qu'une cellule, compatible aussi avec une bascule locale. Dix nœuds de contrôle des valeurs au premier niveau. | Une cellule comptée dans deux marges peut manquer ailleurs. Isoler des préfixes contraints avant l'exploration et préférer une intervention qui sépare plusieurs lectures. Le bilan par marge pourrait déjà tout déterminer. |

**Réfutation publique.** Sur le chemin, une commande peut autoriser la revisite ou ne pas prolonger la marque. Sur les chaînes, le clic peut ne modifier que son destinataire, inverser le sens attendu ou laisser une autre répartition active. Le crédit du moteur tranche le dernier geste. Il ne confirme pas à lui seul la géométrie de l'état terminal remplacé par le niveau suivant.

## Comparaisons annoncées

1. Partir du niveau 1, un processus de décision anonyme par essai, mêmes images accessibles, légalité, graine et mémoire hors famille. Garder les 80 gestes par niveau et les plafonds de recherche du témoin. Le décideur ne reçoit ni code du jeu, ni niveau, ni journal, ni butin d'un autre essai.
2. Comparer le pilote antérieur, l'extension, le retrait de la réservation et celui de la préférence d'intervention. Ne pas enlever le planificateur historique pour fabriquer un gain. Rejouer chaque parcours, vérifier l'ordre des crédits, les gestes concrets, les retours et les plafonds. Distinguer les calculs économisés des coûts additionnels.
3. Dans le laboratoire, comparer les possibilités prédites à une énumération indépendante des petites instances. Inclure des variations de porteur, représentation, échelle, capacités, commandes et réponses, des ambiguïtés et des contradictions. Réserver les familles de contrôle jusqu'au gel de la méthode. Distinguer ces contrôles d'un nouveau jeu aveugle.
4. Rendre consultables les faits par geste de l'enseignant, les couples modèle/principe, leur provenance, l'élargissement par dimension, la traduction commune et ce qui agit vraiment. Une épreuve symbolique ne qualifie pas la perception. La coordination HID reçoit le SHA et les limites avant toute réutilisation.

Les deux jeux ont déjà été résolus. Une amélioration du calcul ou un changement de geste à score égal sera rapporté comme tel. Les titres non admis restent hors du diagnostic.
