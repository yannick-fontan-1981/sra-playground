# U791a · Reconstruire un accès pour l’opérateur

[Question d’origine](distillation/SS02.md) · [Calcul](../../src/gsa/knowledge/common/approach-supply.mjs) · [Intervention](../../src/gsa/knowledge/common/access-cuts.mjs)

Quand le modèle doit conserver un passage praticable et que sa recherche ordinaire d’un placement durable s’épuise, il lui reste parfois assez de moyens pour reformuler son problème. Une charge peut être sur le chemin le plus court du mobile et devoir être déplacée elle-même. Pour la placer, l’opérateur doit pouvoir changer de côté. Certaines positions du mobile nécessitent alors d’utiliser une autre charge pour fabriquer un support. Cette propriété s’applique aussi à la traction, avec un côté différent.

Reprendre la démarche du spécialiste, qui tient compte des changements de matière, des charges dans les passages étroits et de la distance de livraison. K utilise les rôles issus de sa perception, ses lois de déplacement, l’opérateur inverse de contact et son propre simulateur. Il ne reçoit ni préfixe, ni réussite, ni prévision de H. Cette version n’exige pas le souvenir du niveau précédent pour proposer la décomposition. Elle teste un principe extrait de H, indépendamment du message de U790.

### Limites et hypothèses

- La première recherche est conservée. L’estimation ne s’active que pour une obligation restante de simultanéité, une loi axiale par acteur de même polarité et suffisamment de charges. Les hypothèses précédemment satisfaites doivent rester vérifiées après le placement.
- Éviter de compter le passage que l’on veut activer parmi les moyens de l’activer. Considérer une charge dans un étranglement comme une entrave possible. Compter ensuite le nombre de supports à créer et remonter les déplacements possibles d’une charge en incluant le côté de l’opérateur. Le coût estimé ne peut écarter une transition. La projection entière et sa reprise sur l’image suivante restent obligatoires.
- Le classement réutilise ses distances dans la recherche locale. Une modification des supports ou des entraves invalide les tables concernées. Les inspections, déplacements simulés et développements sont débités du même reste. Le nombre de branches ne doit pas dépasser 32.

### Comparaison

Les essais de mise au point sur les quatre départs ayant présenté une obligation de maintien ont donné un premier crédit supplémentaire sur SS02 au terme de 47 gestes et aucun autre gain. Les plafonds incluent désormais le classement des candidats et la production des seuils de matière. Le niveau 4 à deux marques est une limite connue. Vérifier depuis les 40 ouvertures l’ampleur du résultat et les pertes éventuelles.

| Bras | Variation |
|---|---|
| model | Choisir un moyen d’approche et une position d’intervention |
| prior | Conserver les décisions et calculs de U786b |
| free | Ignorer l’entrave des charges dans les voies étroites |
| absent | Accepter une position d’opérateur sur une matière non aménagée dans l’estimation |
| both | Retirer ces deux éléments du classement |
| simple | Seule proximité entre les charges et les marques |
| direct | Calcul direct à hypothèses égales |
| first, permuted | Témoins historiques de choix et d’ordre |

L’interaction sur les crédits vaut model − free − absent + both. Le témoin C [U788](U788-resultats.md) garde sa propre empreinte et refuse toute autre version. Les tests des scènes déjà exposées emploient en plus un processus de développement qui rend sa véritable empreinte. Aucune réutilisation de ce résultat comme tirage inédit. Aucune nouvelle autorisation.

```sh
node --test tests/unified/common-approach.test.mjs tests/unified/common-passage.test.mjs
node scripts/unified/approach-projects.mjs ../u-lab/U791-matrix model,prior,free,absent,both,simple,direct,first,permuted 4
```