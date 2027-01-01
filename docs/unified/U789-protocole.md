# U789a · Apprentissage du spécialiste sur une suite entièrement commune

[Reprise avec cession anticipée](U787-resultats.md) · [Essai d'une loi isolée](U786-resultats.md) · [Antécédent sur CAVA](U731-memoire-du-relais.md) · [Exécution](../../scripts/unified/matched-relay.mjs)

## Objet

Sur les quatre mêmes transmissions à une ouverture de niveau, la proposition du spécialiste diffère de celle de K dès le premier geste sur deux départs, au deuxième sur un troisième, au 96e sur le dernier. Dans ce dernier cas, K avait déjà cédé après le geste 51. Les 44 gestes suivants restent identiques, puis le secours froid prend une autre décision. Éprouver si conserver les apprentissages sur les 51 décisions communes suffit à supprimer la perte, à observations du suffixe, budget disponible et compteurs de redémarrage identiques.

## Acquisition de la suite

K agit seul dès la première observation et le spécialiste ne peut pas lui communiquer ses propositions. L'hôte conserve les observations publiques de cette partie, le solde et les actions effectives jusqu'à la première abstention. À ce moment seulement, une instance neuve du spécialiste tente de reconstruire la suite à partir de ses propres décisions. Elle reçoit l'observation et le budget puis choisit sans connaître la commande réelle ni son effet. L'hôte confronte la commande entière, coordonnées comprises. En cas d'accord il révèle le retour, y compris les images publiques de transition normalement accessibles. Aucune action de redémarrage du jeu n'est simulée ou remboursée. Si une seule commande diverge, arrêter avant tout retour et détruire intégralement l'état. Repartir à froid à la position atteinte par K.

Le lecteur historique peut disposer de ses exemples ordinaires scellés. Les deux bras n'ont aucun transfert de commande depuis K et n'accèdent pas à l'archive de référence pendant le choix. Une fois le passage de relais effectué, la première révision et les compteurs de niveau sont locaux dans les deux bras. Tous les gestes de H restent imputés au secours.

- `keep` conserve l'état du spécialiste uniquement après accord sur chaque commande jusqu'au crédit public.
- `erase` paie les mêmes décisions mais restaure une instance neuve avant le premier choix libre, y compris si tous les gestes concordent.

Sur les cas avec désaccord, prévoir une égalité avec le secours froid dans les deux bras. Sinon la révision du protocole est obligatoire. Sur le cas d'accord complet, un gain après retrait de la remise à zéro serait un effet de l'état conservé. Il faudrait isoler ensuite le savoir décisif. Un calcul intégral du spécialiste sur chaque geste est coûteux. Aucun transfert durable entre univers n'est autorisé ici. H seul reste le témoin plus simple pour comparer les victoires et les coûts.

Essai de développement limité aux quatre départs déjà ouverts de U786. L'échantillon est connu et ciblé. Aucun score à quarante ne sera déduit par addition. Le contrôle des observations interdit que le nombre total des niveaux, utilisé par l'examinateur, soit livré à l'apprenant.

```sh
node --test tests/unified/common-matched-relay.test.mjs tests/unified/common-receiving-seal.test.mjs tests/unified/common-motion-receiver.test.mjs
node scripts/unified/matched-relay.mjs ../u-lab/U789-matched keep,erase 4
```