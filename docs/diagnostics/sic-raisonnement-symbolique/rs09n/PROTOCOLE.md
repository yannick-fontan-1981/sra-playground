# RS-09N · Une réponse en sens inverse est-elle testable ?

## Reproduction préalable

[07P](../rs07p/README.md) conserve 21 présuppositions C16 pour 20 observations de GARE. [07O](../rs07o/README.md) retrouve les mêmes gestes après retrait. Les possibilités de retour et le classement des choix restent séparés. [La recherche de contrôle](horizons.mjs) part des scènes enregistrées avant décision. Elle réutilise les transitions physiques mais remplace le classement pondéré par une recherche en largeur jusqu’au premier remplissage ou dégagement local, dans une limite de cinq commandes.

- Au geste 37, le seul essai de retour déplace une charge déjà placée. Il faut au minimum cinq gestes pour atteindre le prochain effet local avec cette première commande contre deux avec le départ retenu.
- Au geste 54, deux relations en sens inverse sont envisageables pour le même acteur. Les trois essais disponibles portent seulement sur la deuxième. Un seul donne un remplissage immédiat. Les deux autres ont besoin de trois gestes.
- Au geste 55, le premier progrès est à deux gestes avec le départ retenu et trois pour les deux autres essais. Au 56, un essai atteint l’effet en un geste et le second en quatre. [Détails](horizons.json).

## Ce que le moteur doit distinguer

**C16**. Un effet mesuré de A sur B et une possibilité actuelle d’agir sur B permettent de présupposer B vers A. Distinguer les paires, le sens de chaque réponse, les commandes ambiguës et l’absence de test disponible. Conserver la mémoire de l’observation de départ et du retour. Un autre destinataire ou un appel à B sans transfert ne tranche rien sur la paire.

**P23 et C13**. Avant la commande, prévoir la réponse pour l’intervention et pour une évolution indépendante de ce choix. Sur les rails, le contrôle est la projection des bras à positions inchangées. Il ne constitue pas un geste neutre réellement proposé. Garder l’hypothèse autonome si elle annonce le même effet. Si elle est absente, ne pas inférer une réaction. Après la commande, vérifier la comparabilité, les deux extrémités, l’identité et la disponibilité du support. Révoquer seulement les attentes concernées. Distinguer la confirmation d’une projection du constat causal.

**Décision**. Préférer une expérience qui sépare les prévisions quand la même classe de progrès, de conservation, d’effort et de coût est accessible. Ne pas perdre une préparation déjà établie pour un simple essai. Comparer le choix avec et sans les deux questions avant tout résultat, y compris sur des scènes transformées, un transfert automatique et des transitions manquantes. Compter uniquement les émissions et les retours réellement mesurés. Le transfert à une réaction mobile indépendante sera une étape distincte.
