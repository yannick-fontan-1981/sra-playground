# AC10a · Comment une limite du modèle devient une enquête

[Plan](AC9-plan.md) · [Hiérarchie](hierarchie.md) · [Point de départ AC9c](AC9c.md) · [Comparaison exécutable](../../../scripts/knowledge/atlas/composition.mjs)

### Pourquoi cette comparaison

Sur un diagnostic ouvert, AC9c voit une cible de l’autre côté d’une coupure et une marque sans destinataire connu. Le lecteur s’arrête avant d’émettre une commande. Le proposant de référence aussi. La première manipulation de développement a consisté à permettre toute enquête devant une coupure de ce type. Cette règle a déclenché des gestes sans permettre de terminer le premier niveau.

Le nouveau modèle est construit et testé sur les mêmes dix départs autorisés. Tous ont déjà été vus. Le gel fixe les calculs et les comparaisons pour en permettre la répétition. Il ne crée aucun échantillon indépendant.

## Trois types de connaissances

1. **Monde.** Les participants, obstacles, objets et buts supposés proviennent des pixels. L’interprétation de la grille orthogonale et celle de la transition commandée doivent être justifiées. Le modèle peut formuler une condition sans lui inventer de destinataire. L’héritage supplémentaire « grille à accès conditionnels » attend un indice de liaison.
2. **Raisonnement.** La marche vers une destination présumée peut exiger plus de supports qu’il n’y a de ressources visibles. On regroupe les lieux secs accessibles entre eux. Chaque case restant à équiper forme sa propre classe. Entrer sur une case à équiper coûte une unité. Un plus court chemin simple ne la paie qu’une fois. Le quotient ignore les corps mobiles et le coût de leur manipulation. Il donne une borne optimiste dans le modèle de marche à supports permanents. Un transfert à distance, un changement de terrain, une matière mal interprétée ou un autre but sont toujours possibles.
3. **Mobilisation.** Une insuffisance certaine dans cette interprétation donne une raison de rechercher une autre voie. Le modèle cherche une marque dont une modification permettrait de révéler une conséquence. Si la marque est sur une autre rive, le modèle examine comment l’atteindre. Un corps local ne peut parfois être poussé dans aucune direction. Une expérience sur un contact isolé demande qui pourrait le dégager, une autre qui pourrait le déposer dans le passage. Une affectation distingue les deux fonctions, en privilégiant pour le dégagement le participant le plus proche d’un contact possible. Ce choix reste une hypothèse. La recherche physique réintroduit tous les corps et obstacles.

La prédiction porte à chaque fois sur **toutes les lois encore vivantes**, y compris celles écartées pour construire le projet provisoire. Seul le retour public autorise une révision empirique. Le modèle peut avoir raison sur le déplacement et tort sur le terrain. Les calculs reprennent sur le modèle révisé. Aucune commande future, identité, solution, question ou indication sur un niveau ne vient de l’hôte.

## Statique et dynamique

Les [liaisons](../../../src/gsa/knowledge/atlas/assembly.mjs) donnent un sens aux ports. L’atlas reçoit les faits locaux et une conclusion à établir. Sa recherche inverse part de la conclusion, retrouve les formes capables de la produire et doit justifier leurs prémisses.

| Conclusion demandée par le modèle | Formes de l’atlas employées quand la preuve aboutit | Conversions de représentation également débitées |
|---|---|---|
| Nombre de trajets du coût minimum que pourrait couvrir le stock avant toute réutilisation | Quotient de graphe, trajet pondéré, capacité d’un stock pour une recette | Coût sur le lieu d’arrivée, consommation d’une route |
| Participants à essayer pour les fonctions complémentaires | Jointure par mécanisme, affectation de participants distincts | Domaines des rôles en fonction du rang local |

Une unité de capacité signifie que le stock couvrirait au moins le coût minimum d’un trajet. Le modèle ne prédit ni la faisabilité de ce trajet ni le nombre de traversées réelles. Il ne retient ici que le constat de capacité nulle. Les conversions sont visibles, bornées et séparées du décompte des 900 formes. La géométrie des contacts, les hypothèses de support, l’ordre de préférence et les sens des ports figurent dans le code général. Les objets, le déficit, les fonctions réalisables, leurs porteurs possibles, le projet, ses réfutations et la suite se forment en jeu. Rien ne promeut une hypothèse locale en loi durable.

## Témoins et retraits

Les groupes `pilot` et `transfer` couvrent ensemble les dix départs. Le groupe `access` répète les trois cas de développement où la nouvelle question avait été activée pendant la mise au point. Ne jamais ajouter ses niveaux aux dix autres.

- Faire décider le modèle, reproduire avec une nouvelle instance à chaque crédit, et laisser le proposant habituel décider sous observation. Refaire aussi les deux témoins habituels avec et sans mémoire. Vérifier les empreintes des décisions d’AC9c.
- Calculer directement les mêmes conclusions avec une implémentation locale indépendante des opérateurs. Exiger les mêmes valeurs, porteurs, prévisions, révisions et décisions. Cette comparaison isole l’interrogation de l’atlas de la valeur des idées qu’il met à disposition.
- Donner au calcul direct les mêmes capacités simulées. Essayer toutes les lois ensemble, puis seulement celles ayant produit au moins un contact utile, sans les attribuer à un rôle précis. Dans un autre bras, garder une seule loi provisoire par rôle. Inverser la priorité géométrique et rendre compte de la différence.
- Examiner l’ouverture inconditionnelle de l’enquête, le déficit seul, les retraits des méthodes de calcul, de l’attention et de la révision, et le modèle avec ses lois figées. Au premier écart, comparer les projets et les actions depuis le même préfixe. Un crédit qui permet d’accéder au suivant n’en explique pas la résolution.

### Budgets et répétition

Hôte [U617a](https://github.com/yannick-fontan-1981/sra-playground/tree/c2f2e6eadb548647da79754ceabc8930d12211c5), départs et plafonds d’[AC9](AC9-plan.md). Le nombre de branches inclut la réponse au geste. Les projections de contacts isolés sont débitées du compte de 12 occasions et 12 288 simulations. L’approche de la marque consomme une des quatre investigations et au plus 1 800 développements et 24 000 transitions, débités du même compte de 60 000 développements, huit recherches et 300 000 transitions. La recherche de trajet courant reste limitée à 12 000 développements par passe. Les gestes publics demeurent ceux du budget natif. Chaque parcours est rejoué depuis l’ouverture. Aucun passage par le pilote partagé ni par le banc masqué.

Depuis la racine du dépôt, utiliser Node 24 et des chemins de fichiers encore libres.

```sh
node --test --test-concurrency=1 tests/knowledge/atlas/*.test.mjs
node scripts/knowledge/atlas/composition.mjs pilot pilot.json.gz
node scripts/knowledge/atlas/composition.mjs transfer transfer.json.gz
node scripts/knowledge/atlas/composition.mjs access access.json.gz
```
