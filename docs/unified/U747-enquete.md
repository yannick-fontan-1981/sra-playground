# U747a · Mesurer une restriction avant que le crédit masque son effet

[Origine du problème](U745d-retention.md) · [Contrôle antérieur](U746-durees.md) · [Avenant F3–F7](GSA-filiation-specialisation-apprentissage-continu.md) · [Essai](../../scripts/unified/challenge-study.mjs) · [Scènes et partitions](../../scripts/unified/challenge-draw.mjs)

## Engagement avant tirage

Le SHA du premier commit réunissant ce protocole, le [calcul de contestation](../../src/gsa/knowledge/common/scope-dispute.mjs) et le banc fournit la graine. Les deux conventions de U745 et les cinq types de scènes sont déjà connus. Seules les nouvelles réalisations et les épisodes de révision sont tirés ici. Référence de mémoire M3 relue à partir des seuls épisodes d'acquisition X, Y puis Z. Aucune observation de contrôle ne rentre dans cette mémoire.

Le modèle sait qu'une restriction du parent peut avoir un champ d'application excessif. Il peut recalculer une prévision de dépense en retirant la restriction empruntée et en conservant les clauses propres à l'incidence. Si la suppression seule prédit une récupération, la fin du projet peut cacher le seul retour discriminant. Le modèle cherche une utilisation anticipée pour laquelle la suite reste finançable si la dépense est réelle ou si l'unité revient. Le coût de la suite et une marge physique après la mesure sont nécessaires. La preuve est conditionnelle aux autres prévisions encore vivantes. Le cas général d'interactions entre paiements n'est pas traité.

La classe de règles, le calcul de divergence, la prise en compte de l'information avant la fin et les capteurs sont fournis. Aucun attribut à tester, geste ou ordre n'est fourni au contrôleur. La restriction, la polarité qui la contredit, le site du test, le moment de sa réalisation et la révision obtenue doivent pouvoir être retrouvés avant de leur attribuer un progrès.

## Protocole

- Deux conventions. Dans chacune, deux apprentissages contre-factuels distincts, soit l'appui X, soit la mesure Y. Chaque scénario part de la même version M3. Les cibles sont les mêmes dans les deux ordres pour permettre la comparaison. Ne jamais additionner les deux dénominateurs.
- Quatre épisodes sources à quatre positions et deux unités. Une marque supplémentaire accompagne un porteur. Dans chaque paire sa seule orientation relative change. Ce porteur prend la relève quand son axe et celui de la marque concordent. La condition initiale du modèle, attribuée à la seule présence d'une marque supplémentaire, est trop stricte. L'opposition de ces deux conditions, la définition des objets et la génération des paires sont des choix de l'examinateur.
- Sur chaque source, contrôle à une unité sans consolidation. L'épreuve vise le refus d'un essai qui pourrait épuiser les moyens encore nécessaires. Comparer à la contestation immédiate de toute restriction, sans test de solvabilité. La scène élémentaire à trois sites de `common-disputes` est déjà exposée.
- Acquisition sur les quatre épisodes, une seule consolidation à la fin, redémarrage du processus et mémoire réduite. Aucun résultat hors acquisition dans l'entrée du modèle. Comparer ordre antérieur, droit de tester retiré en conservant le calcul, contestation protégée, essai systématique, calcul direct, catalogue plat et permutation.
- Au redémarrage, **toute interrogation active pour apprendre est désactivée**. Seule la mémoire transmise peut changer le résultat. Pour chaque convention, 5 familles × 7 contrastes × 2 vues. Les bases ont trois ou six positions. Exiger les deux vues pour le critère principal. Les deux conventions fournissent 70 bases et 140 présentations par scénario. Rapporter aussi les pertes par présentation. Des variantes à entrée identique et effets opposés restent liées et ne définissent pas une population d'essais indépendants.
- La première variante offre une marge. La deuxième contient une unité avec une exception positive. À l'exception de la famille outil qui conserve sa butée, une action portant la marque parallèle facilite le reste de la tâche. La troisième comporte un autre motif d'échec. Dans les variantes 3 et 4 en numérotation à partir de zéro, les mêmes pixels et le même menu que la deuxième masquent une convention adverse. La marge supplémentaire de trois gestes de la variante 4 peut permettre d'annuler. Les deux dernières situations ne comportent pas de marque supplémentaire ou la présentent de travers. Comparer aussi la mémoire révisée aux 240 présentations déjà ouvertes de U745e.
- Les contrôles au redémarrage comprennent M3, la nouvelle mémoire, les deux mémoires d'acquisition sans droit de contestation, la lecture sous interdiction de décision, le parent seul avant et après, les descendants locaux, la suppression du spécialiste source, le remplacement du seul parent par son ancienne version, le froid, le direct, l'index plat et l'ordre permuté.

## Verdict recherché

Un effet de mesure exige une différence de geste et de retour réellement mesuré face à l'interdiction. Une preuve de réutilisation suite à cette mesure exige en plus une décision différente après redémarrage par rapport à l'apprentissage ordinaire. Une remontée utile exige un gain dans une autre incidence, avec retrait du spécialiste source et contrôle du parent précédent. Des acquisitions identiques après un nombre différent de mesures réfutent l'avantage propre de ce détour pour ces essais. Une perte sous loi adverse doit rester comptée, même si la paire est indiscernable. Un calcul direct équivalent reste une solution valable.

Les hypothèses sont une hausse des retours contradictoires à deux unités, la préservation de la dernière unité dans les témoins, puis un progrès possible sur l'autre incidence. Une généralisation excessive vers un monde où l'ancienne restriction est toujours vraie est attendue. L'absence de progrès ou le coût de cette généralisation ne justifie aucun changement du tirage.

Plafonds U745 inchangés, dont 32 branches par occasion, huit recherches, quatre enquêtes et douze sondes par épisode. Validation indépendante des comptes, des commandes, du contenu sauvegardé, des conditions identiques et de la faisabilité. Comparer les signatures structurelles et les ouvertures aux acquisitions. Arrêt à la première abstention, au crédit ou à l'épuisement. Conserver les résultats par condition et l'état jetable de chaque application. Aucune qualification native.

Node 24.22.1. 111 tests réussis avant le tirage. Les quatre fragments peuvent être exécutés séparément avec l'argument final 00, 01, 10 ou 11. L'appel sans fragment rassemble et revérifie les fragments du même gel.

```sh
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/challenge-study.mjs ../u-lab/U747-disputes
```
