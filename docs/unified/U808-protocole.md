# U808a · Déduire une opération de placement à partir d'un effet secondaire

[Distillation](GSA-distillation-bidirectionnelle.md) · [U806](U806-resultats.md) · [Opérations indirectes](../../src/gsa/knowledge/common/secondary-motion.mjs) · [Lecture de marques](../../src/gsa/knowledge/common/compound-marks.mjs) · [Réemploi d'un déplacement](../../src/gsa/knowledge/common/remote-pressure.mjs)

## Ce qui est fourni et ce qui est reconstruit

Le déplacement d'un occupant par fermeture et la propagation d'une poussée font déjà partie de la physique projetée par K. Le modèle pouvait vérifier ces effets sans savoir les rechercher en partant d'un besoin. Sur SS03 de développement, la position qui doit garder un passage ouvert est une impasse. Une traction locale vers une case demande une sortie au-delà de cette case. L'absence d'une telle sortie écarte la traction directe. On ne peut en déduire que la position est inaccessible.

* Remonter depuis la position à occuper. Rechercher une cause orientée vers elle et les positions qui devraient relayer son effet. En cas de moyen manquant, rendre prioritaire une expérience proposée par le modèle sur un contact non attribué. La preuve de mise en place reste la simulation complète du projet.
* Quand aucune marque de commande n'est lisible sur sol nu, soustraire d'une figure composite les traits reconnus d'un objet. Tester la correspondance de l'indice résiduel avec une bande ailleurs. Ne retenir qu'une hypothèse sans ambiguïté, avec les mêmes acteurs et buts et les charges visibles conservées. Le calcul exploite la forme existante de liaison des rôles.
* Si l'appui qui libère une destination ferme une entrée antérieure, sa conservation permanente peut être nuisible. Déterminer les régions séparées par cette entrée. Chercher depuis la région de destination un moyen de rétablir l'appui. La fermeture d'un accès peut pousser une suite de charges, tout en libérant sa propre position. Son réemploi devient envisageable. Cette possibilité et les autres restent soumises à la même exploration de transitions.

Les priorités sont des hypothèses de développement. Le coût de préparation de la ligne utilise deux fois la somme des dimensions pour sa fraction inoccupée, deux unités par lacune de continuité et trois par unité de distance vers la charge ou la commande d'un émetteur déjà occupé. Les essais de réglage ont porté sur la scène de développement. Le moteur ne reçoit ni l'ordre des sous-buts, ni la longueur de la ligne, ni une commande d'un tiers. L'assemblage de cette estimation et le choix des trois familles d'opérations relèvent encore du programme.

## Sources et exclusions

Seules les observations publiques des départs A+B déjà ouverts sont autorisées. Le diagnostic SS03 appartient à A. Le développeur a examiné la projection des commandes du précédent succès H sur sa dernière scène pour distinguer lacune de représentation et lacune d'organisation. Cela a confirmé la possibilité de décaler une file entière en réutilisant son origine. Cette exposition exclut toute interprétation de ce diagnostic comme transfert indépendant. La suite et les scores de H restent hors du calcul autonome.

Premier essai de développement depuis le départ ordinaire, huit niveaux en 494 gestes contre six en 274 pour U806 et huit en 475 pour H. La recherche indirecte seule a ajouté un niveau, puis répété une tentative bloquée. Avec en plus la lecture des marques, elle a renoncé dès le début de la dernière scène. La troisième intervention a projeté 152 gestes et les a exécutés. Les neuf autres parties de A ont conservé leur trajectoire dans ce relevé. Les contrôles complets et le périmètre B restent à vérifier.

## Comparaison

| Bras | Question |
|---|---|
| prior, indirect | Que produit la recherche d'un moyen indirect depuis le besoin actuel par rapport à K7 ? |
| indirect, compound, remote, model | Sur cette base, croiser lecture des indices et réemploi à distance. Mesurer l'interaction par partie et par niveau. |
| record, nobinding | Reconnaître sans appliquer, ou tolérer un indice non apparié. |
| nodiscovery, nopreparation | Supprimer l'enquête suscitée par le moyen manquant ou la préparation de son emploi. |
| withouttrain, withoutswitch, withoutassembly, withoutcause | Écarter les positions intermédiaires, les entrées qui déclenchent le mouvement, la récompense d'assemblage ou l'orientation vers la cause. |
| plaincause | Réemployer la préparation locale sans projection de restauration à distance. |
| ignorebank, ignorecolumn, ignorerun, ignorereuse | Écarter respectivement la réserve de l'autre région, la complétude de la ligne, sa continuité ou la priorité donnée au déclenchement après rechargement. |
| broad, immediate, fallback | Admettre aussi tous les accès marginaux, tester le contact libre systématiquement, ou préférer la méthode antérieure de maintien avant l'opération indirecte. |
| direct, permuted | Calcul des mêmes contrats sans consultation de l'atlas et inversion des entrées, à opérateurs égaux. |

23 bras et 40 départs, avec le même plafond par niveau que U806. Chaque recherche paie son ouverture et ses transitions. Les calculs de classement s'ajoutent au temps CPU. Aucun enseignement conservé entre jeux, aucun accès réservé, aucune modification de U447z ni activation. Reproduction sur un dossier vierge à la révision du gel.

```sh
node --test tests/unified/common-secondary.test.mjs
node scripts/unified/secondary-projects.mjs ../u-lab/U808-matrix model,prior,indirect,compound,remote,record,nobinding,nodiscovery,nopreparation,withouttrain,withoutswitch,withoutassembly,withoutcause,plaincause,ignorebank,ignorecolumn,ignorerun,ignorereuse,broad,immediate,fallback,direct,permuted 4
```