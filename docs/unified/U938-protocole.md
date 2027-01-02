# U938a · Coût et portée de la reprise de trajectoire sur A+B

[U937, mécanisme figé](U937-protocole.md) · [Référence](U924-resultats.md) · [Suivi](U932-suivi.md) · [Relais séparé](U935-R138-2027-01-02.md)

**Après observation d’un gain exposé sur SS08, avant confrontation aux 36 autres ouvertures.** À l’occasion 60 du niveau 4, le calcul prudent a reconstruit les neuf opérations restantes puis le calcul des six dernières après un autre démenti. Le témoin payé s’est arrêté. Ce diagnostic a orienté cette vérification et ne peut pas y apporter de preuve indépendante.

## Sélection fixe

[Les cinq conditions](../../scripts/unified/readiness/reproject-stability.mjs) proviennent du [même lecteur](https://github.com/yannick-fontan-1981/sra-playground/commit/b151672dea4dbbd61c871970b9da3bd3237da283). Vérifier les 40 départs autorisés depuis leur première observation avec le contrôle antérieur, le recalcul prudent et son retrait payé, le recalcul conditionnel et son retrait payé. Ordre tournant, deux processus séparés, un seul environnement par travailleur. 200 trajectoires, dont les répétitions des quatre diagnostics. Périmètre, cours de 71 clauses, options de chaque condition, 32 branches, plafonds par niveau et limites de gestes conservés. Aucune liste de jeu ni méthode extérieure dans le lecteur. H reste absent de K. Aucun élargissement aux confirmations ou à D.

## Questions et contrôles prévus

* Priorité au cas prudent à résultats égaux. Il exige que la nouvelle simulation ne rencontre qu’un effet par opération et que toutes les lois vivantes soient compatibles avec le mouvement. Comparer à la tolérance d’un mouvement conditionnel. Aucun réglage en cours de série.
* Prévoir un gain de premier crédit sur SS08 en conservant les 35 fins. La possibilité d’une perte due au coût de la vérification ou à une continuation nuisible reste ouverte. Séparer les changements de coût et de choix, crédit par crédit. Répertorier aussi les échecs avant la première vérification.
* Contrôler la répétabilité des quatre diagnostics. Pour les 36 autres trajectoires de développement, compter séparément absence d’occasion, ancrage insuffisant, arrêt de la projection, validation complète, changement de geste et effet sur les deux totaux. Ces 36 ouvertures ont déjà servi à d’autres travaux. Il s’agit d’une vérification du mécanisme hors de ses quatre diagnostics, sans qualification indépendante.
* Maintenir le premier geste, l’ensemble des reçus et les coûts de réception dans l’analyse d’attribution. Facturer aussi les refus. Toute différence de parcours antérieur remet en cause la comparaison. Aucun cumul de meilleurs scores et aucune promotion.

~~~sh
node scripts/unified/readiness/reproject-stability.mjs
~~~

Le contrôle concerne exclusivement A+B. Aucun résultat de K seul ne modifie le gel de F ni les règles de préparation R138. Les expérimentations de continuité sur H restent distinctes.
