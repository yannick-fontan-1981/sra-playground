# U793a · Quand le côté de l’opérateur n’existe pas encore

[Dossier](distillation/SS02.md) · [Limite précédente](U792-resultats.md) · [Calcul des prérequis](../../src/gsa/knowledge/common/approach-prerequisites.mjs)

Le modèle a reconnu une marque à servir et des charges, mais il n’est pas parvenu à construire un chemin d’approche. Si l’opération peut transformer une surface, la position manquante de l’opérateur peut devenir le résultat d’une autre opération. Cette hypothèse fait naître une nouvelle obligation en remontant depuis l’effet désiré. Il reste à vérifier qu’elle ne consomme pas la charge indispensable pour atteindre le but final.

1. Quand la recherche d’un maintien et son calcul d’approche n’ont abouti à aucun placement, remonter depuis chaque marque et, indépendamment, depuis l’arrivée visée. Chaque déplacement inverse de charge énumère les positions nécessaires pour l’objet et l’opérateur. Retenir un chemin par site en préférant les besoins de transformation les moins nombreux.
2. Apparier chaque obligation à une charge distincte. Les supports manquants de la meilleure attribution et de la marche finale deviennent de nouvelles demandes. Refaire l’attribution, y compris des anciennes charges, tant qu’une nouvelle demande apparaît. L’explication s’arrête si la pénurie demeure. Une conversion commune n’est comptée qu’une fois.
3. Réévaluer l’attribution sur les états projetés, en distinguant ce qui a été payé, ce qui reste possible et les conditions qui sortiraient du projet. Le coût tient compte des déplacements, des transformations restantes, de la distance de l’opérateur et de l’avancement. Les tables sont propres à cette tentative. Le contrôle d’une trajectoire utilise les opérateurs ordinaires. Seule la simulation de toutes les commandes permet d’agir.

**Portée.** Un opérateur, une arrivée, une loi de contact axiale, une commande conditionnelle à maintien simultané. L’affectation réutilise uniquement le calcul numérique de la permutation minimale. Aucun pouvoir d’action supplémentaire pour les anciens lecteurs. Chaque appariement est débité à hauteur de la matrice et du cube de sa taille. Les graphes inverses débitent les arcs examinés. Aucun mouvement n’est extrait des données de H. Réduire chaque site à une possibilité peut rater deux réalisations qui partagent un moyen. Le modèle peut aussi proposer une transformation irréalisable.

### Contrôles sur les 40 ouvertures de développement

Le premier essai depuis l’ouverture de SS02 a trouvé 118 commandes au cinquième niveau avec une charge par usage. L’absence de support d’intervention, l’absence de prévision de l’arrivée et la duplication des réserves ont toutes laissé K à quatre niveaux. Une épreuve unitaire avec une arrivée elle-même sur le matériau à transformer a révélé son omission dans le décompte de marche. Correction avant gel, vérification dans cette campagne.

| Bras | Interprétation |
|---|---|
| model, prior | Nouvelles dépendances ou U792 |
| noSide | L’opérateur n’a pas besoin de sol dans le calcul inverse |
| noSupport | Omettre les demandes de transformation qui viennent des livraisons |
| noExit | Omettre les demandes de transformation qui viennent de l’arrivée |
| neither | Aucun de ces deux motifs |
| duplicate | Laisser une charge assurer plusieurs usages simultanés dans l’estimation |
| direct | Déplacements inverses écrits directement, même primitive d’affectation |
| first, permuted | Première offre et ordre inversé |

Mesurer l’interaction sur les crédits entre les demandes pour la livraison et celles pour l’arrivée. Distinguer le point d’appel programmé, l’ensemble des obligations construit sur l’image et le geste changé. Aucun changement du témoin ou des droits d’ouverture.

```sh
node --test tests/unified/common-prerequisites.test.mjs
node scripts/unified/prerequisite-projects.mjs ../u-lab/U793-matrix model,prior,noSide,noSupport,noExit,neither,duplicate,direct,first,permuted 4
```
