# U694 · Une condition d’action peut-elle survivre à un changement de monde ?

31 décembre 2026 · [Mandat](GSA-decouverte-autonome-monde-inconnu.md) §5 B, E, F et G, lot 3 · [Registre](README.md)

## Lacune et hypothèse

À l’ouverture de SYME sous U692, le lecteur avait déjà une lecture des positions à corriger. Le premier geste d’un tiers permettait d’écarter trois effets concurrents. Pourtant le choix d’un effet local dès le départ préservait chaque geste et chaque crédit. Cette comparaison ne démontre aucune utilité pour la décision d’une révision sur expérience. Sur la réserve exposée U690, la protection de l’occasion d’agir a aidé dans une direction et nui dans l’autre. À plafond public atteint, elle n’a pas établi d’avantage de la mémoire sur le départ à froid.

Nous cherchons donc un fait plus étroit que la physique d’une commande et plus large que sa portée sur une image. **Qu’est-ce qui fait que cette commande puisse encore agir à cet instant ?** Un déplacement collectif et une écriture locale pourraient exiger la présence d’un moyen appartenant à un autre élément. Quand ce moyen est fragile, une opération apparemment satisfaisante peut le supprimer trop tôt. Un changement de porteur peut au contraire le conserver.

## Induction U694a

[Opérations](../../src/gsa/knowledge/atlas/condition-induction.mjs) · [Contrôles](../../tests/unified/condition-induction.test.mjs)

Pour chaque interprétation de l’effet, prévoir avant la commande deux résultats complets. Le premier inclut l’intervention. Le second ne garde que la dynamique déjà en cours. Il peut donc comporter un changement. Conserver les quatre situations suivantes.

| Correspondance après retour | Conséquence |
|---|---|
| Intervention seule | Témoignage favorable à l’action |
| Dynamique antérieure seule | Témoignage en faveur d’une intervention empêchée dans cette lecture |
| Les deux | Intervention non mesurable, par exemple à saturation |
| Aucune | Lecture contredite |

Reprendre les comparaisons des étapes antérieures quand une hypothèse physique est réfutée. Ne retenir un exemple que si toutes les explications encore compatibles répondent de la même manière. Préserver les prédictions initiales. La conclusion reste conditionnelle au répertoire de lois envisagées. Un état caché non modélisé peut l’invalider.

Comparer cinq quantités mesurables dans le contexte de l’opération. Elles concernent le participant, un voisin spatial, l’ensemble des autres et deux correspondances entre un signal et une région. Ces familles de traits sont fournies. Le trait utile, la polarité et la borne doivent être découverts. Les limites sont calculées dans les deux directions, y compris le cas où un excès inhibe l’opération. Plusieurs traits compatibles, plusieurs seuils, une mesure manquante ou une liaison au patrimoine indisponible ne donnent aucun privilège à un autre trait.

Une série source distincte doit ensuite confirmer au moins une occurrence de chaque signe sans contradiction. La sortie autorisée est limitée au trait, au sens de l’inégalité, à un entier et à la portée « effet public mesurable ». Aucun identifiant de monde, commande, numéro, position, couleur absolue, quantité initiale, trajet ni affectation locale. Il s’agit d’une hypothèse à mettre à l’épreuve du prochain contexte. Pas d’apprentissage sur les autres mondes du même ensemble cible.

Les deux calculs préexistants mobilisés sont `reasoning.revision.disprove` pour la réfutation et `reasoning.induction.threshold` pour les bornes. Le témoin arithmétique local doit retrouver les mêmes résultats. Aucun ajout au catalogue de 900 formes. Les tests couvrent un mouvement préalable, une saturation, une réinterprétation tardive, le retrait de chaque forme et les deux sens de trois coupures pour chacun des cinq traits.

## Qualification à préparer

Construire les quatre rotations avant tout tirage de validation. Les quantités liées peuvent porter sur une ressource en circulation, un signe réécrit, des effets décalés entre participants ou une marque à conserver pour plusieurs lectures. Examiner en particulier le moment où la ressource ou la marque est encore nécessaire, le dernier bénéficiaire, l’opération menaçante et une réapparition ailleurs. Comparer à une mémoire permutée et à l’absence de mémoire en laissant les mêmes possibilités de découvrir sur place. La validation doit porter sur la commande effective et la suite accessible. Un changement de classement ne suffit pas.

Le protocole de tirage, la version du consommateur, les plafonds, les lois de contrôle et les exclusions seront déposés avant le lancement. Aucune réserve synthétique n’a été tirée pour développer U694a. Les essais unitaires portent sur des vecteurs construits isolément. Aucun emprunt au panel masqué. Aucun droit du pilote n’est modifié.

```sh
node --test tests/unified/condition-induction.test.mjs
```
