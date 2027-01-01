# U806a · Construire une étape utile lorsque le projet complet manque

[Modèle autonome U795](U795-resultats.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Règle de distillation](GSA-distillation-bidirectionnelle.md) · [Conditions de l'activité](../../src/gsa/knowledge/common/contact-status.mjs) · [Calcul](../../src/gsa/knowledge/common/activation.mjs) · [Expérience](../../scripts/unified/activation-projects.mjs)

## Premières ruptures

Quand le trajet simulé ne peut atteindre sa destination, le modèle écarte parfois aussi l'action qui donnerait l'information pour le corriger. K de U795 a 84 crédits et termine dix des 40 jeux autorisés. Au septième départ de SS05, quatre charges existent, aucune dans la région accessible à pied. L'inventaire global lui paraît suffisant et il ne touche pas une marque accessible dont il ne connaît pas le destinataire. En forçant seulement sa mise en concurrence en développement, le modèle prévoit trois gestes. Le retour révèle une ouverture qui change l'état d'une charge distante. La recherche dépense ensuite son solde sans solution.

Sur le parcours historique public de cette admission, une autre charge cache un mécanisme. La possibilité de révéler une conséquence supplémentaire est justifiée. L’emplacement, la relation et les commandes historiques restent hors du lecteur. Sur SS04, la recherche de la destination seule épuise elle aussi l'allocation. Des contrôles sur les projections de développement montrent qu’une préférence pour la proximité entre caisses et marques ne suffit pas. Il faut aussi que le mobile atteigne la région où il peut intervenir.

## Deux interventions

1. **Contact libre.** Après une recherche infructueuse sans coupure, reprendre la question d’un contact accessible sans destinataire connu. Le contact est un résultat mesurable. Son utilité est hypothétique. Le cas d'un moyen présent mais inaccessible motive la comparaison avec un test anticipé sur inventaire local nul.
2. **Effet conditionnel.** Le modèle forme depuis ses assertions une attente sur la portée d'une activation conjointe jamais observée. Un accès dont la suppression empêche le trajet à pied, ou augmente la quantité de ressources à transformer, justifie d'organiser une recherche. La suppression virtuelle d'une arête n'est pas une commande du jeu. L'hypothèse peut être démentie par un moyen de transport différent.

L’ordre de recherche combine nombre de contacts encore sans porteur indépendant et distance optimiste du participant au prochain contact. Quand ces besoins disparaissent, l'intérêt revient à la destination. Les transitions visibles restent simulées sous les lois locales. Les cartes de distance autorisent les traversées par hypothèse, leur construction est débitée. Le premier rang par contact indépendant coûte une échelle spatiale égale à la somme des dimensions de la grille. Cette estimation et les options de formulation sont fournies par le programme.

Si aucun projet complet n’a été trouvé dans la part réservée, la première activation effectivement projetée peut devenir une expérience. Le projet doit laisser au moins une commande après l'essai. La comparaison exige que sa fin satisfasse l’obligation intermédiaire. Il ne s'attribue aucune destination. Le dernier geste de cette intervention débite une enquête et une sonde. Un retour contraire annule la continuation, puis le modèle réévalue les obligations sur le nouvel état. L’historique des activations appartient à la scène et une modification du lien rouvre sa mesure.

## Contrôles sur les 40 départs natifs ouverts

Une exécution entière à partir de la première image et un rejeu par couple jeu et politique. Plafonds de 60 000 développements, 300 000 transitions, huit recherches, quatre enquêtes, douze sondes et 12 288 tests par niveau. Maximum de 32 branches par décision. Démarrage sur le graphe autonome isolé. Recomposition dans les modules ordinaires et égalité des décisions et preuves exigées. Le premier essai local avait importé une fonction de distance absente du graphe isolé. Le calcul de distance existant de K a été réutilisé sans modifier les droits du chargeur.

| Bras | Différence contrôlée |
|---|---|
| prior, contact, activation, model | U795, premier mécanisme, second mécanisme, les deux. Interaction calculée par jeu et pour chaque type de crédit. |
| watch | Conserver la recherche du contact libre de secours et refuser son usage. |
| complete, early | Exiger une continuation complète ou interrompre immédiatement la recherche sur la première activation. |
| transient | Compter le participant sur une marque comme un occupant indépendant pour classer les possibilités. |
| unsupported, immediate | Autoriser aussi le test dès le manque d'appui local ou à chaque contact disponible. |
| cut, adjacent, all | Retirer le droit d'utiliser le surcoût marginal, utiliser la proximité immédiate du but ou traiter toutes les conditions candidates. |
| distance, occupancy, breadth | Retirer le nombre de contacts sans porteur, la distance d'approche, puis les deux. |
| direct, permuted | Calcul direct des contrats déjà disponibles et permutation de l’ordre des entrées. Les opérateurs physiques et le nouveau calcul de distance sont communs. |

Les dix cas ouverts de mobilité ont servi au développement. SS04 et SS05 passent de six à huit crédits dans les essais exploratoires. SS03 et SS06 présentent un premier progrès aussi, sans intervention spécifique. Vérifier tous les parcours, les choix modifiés, les effets confirmés, les limites, les bénéfices partagés avec les contrôles et toute perte. Une candidature demandera ensuite la comparaison avec le secours et le pilote intact. Aucune transmission depuis C, aucun accès à D. Pas de promotion.

```sh
node scripts/unified/activation-projects.mjs ../u-lab/U806-matrix model,prior,contact,activation,watch,complete,early,transient,unsupported,immediate,cut,adjacent,all,distance,occupancy,breadth,direct,permuted 4
```
