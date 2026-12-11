# Campagne 5 · Série B · Pourquoi bouger avant un transfert ?

## Périmètre de relecture

La sélection `route` avec `samePremises=false` dans `campagne-4-positions.json` donne exactement 36 Why. Pour SS08, il s’agit de A284, A290, A306, A348–349 et A401–404. Pour SS09, ce sont A335–341, A638–643, A682–687 et A709–716. Dans SS06, les deux demandes A87 et A116 encadrent un autre trajet comparable. La lecture s’étend à A87–102, A107 et A115–116, en protégeant le Why déjà blanc d’A103.

**55 décisions sur 6 niveaux.** Les ZIP du rejeu 48690710419 et les clichés Chromium qualifiés de 48692911994 confirment un Why hérité, un Check blanc et un Observed blanc dans chacun des 55 cas. Les ZIP de rejeu seuls conservent le rendu provisoire antérieur à l’admission. Les deux champs déjà blancs restent à protéger séparément du Why.

## Le choix à expliquer

La formulation héritée indique une condition précise, la case d’alignement. L’ancienne composition donne la prochaine case et la destination finale, mais omet l’étape qui relie ces deux intentions. Le premier changement attendu dans le groupe peut concerner une autre pièce, une charge ou un appui. Dans SS08, il s’agit de cinq contacts et quatre appuis. Dans SS09, sept contacts et vingt transferts précèdent la projection recherchée ou concernent un autre objet.

Le producteur suit désormais l’indice stable de la pièce déplacée dans le plan arrêté avant la commande. Il recherche le premier transfert qui la déplace effectivement vers une case de projection. Il lie la commande à la preuve antérieure de son acquisition. Le déplacement de la pièce, la case dont dépend son transfert et son arrivée prévue sont trois informations distinctes. Le décompte part de la fin du geste actuel, inclut le transfert et exclut les gestes qui ne déplacent que le partenaire. Il décrit le plan courant et ne garantit ni un minimum ni l’exécution complète.

## Contrôles et observations

Les deux masques mesurés correspondent pour la première fois à la prévision à l’image 3 dans les 55 décisions. La pièce commandée a quitté sa case et la marque de sélection suit son corps. La concordance concerne les deux pièces. À SS09 A716, le refus de la scène subsiste, comme l’explique la [série A](campagne-5-a.md).

- SS06 A87 puis A116. Les deux contrôles demandent aussi de suivre 14 passages. Leurs cases changent à l’image 4. Le sens prévu d’ouverture des colonnes 7 et 13 s’inverse entre ces actions. Le retour sur les deux corps ne suffit pas à qualifier la nature du changement des passages.
- SS09 A340–341, A643 et A687. Le contrôle mentionne également le réflecteur. À A714–715, il distingue le motif. Les neuf pixels de la case initiale apparaissent à l’emplacement prévu à l’image 3 et y restent. L’Observed hérité de la campagne 4 décrit seulement les pièces. Il reste à lui faire rapporter cette mesure supplémentaire.
- SS06 A91, A98–102 et A107. Le même contrôle de déplacement du réflecteur s’applique lors de l’approche. A103 conserve sa justification de l’alignement atteint.

## Reproduction

Exécuter `verify-c5-b.py` sur les trois ZIP natifs reader de SS06, SS08 et SS09. Ajouter `--baseline --extend --rendered` suivi des ZIP vérifiés links, gates et relay de la campagne 4 pour reconstruire l’état de départ. Pour la campagne 5, enlever `--baseline`. Après qualification, ajouter `--published` avec les nouveaux ZIP de rendu. L’option `--out` enregistre les mesures.

Le contrôle confronte les pièces et le geste au préfixe natif, puis le départ du transfert à l’alignement historique et sa commande au reçu antérieur. Il compare aussi la destination au même indice de pièce dans le plan final. Lorsque la commande future dépasse le préfixe d’exécution archivé, le certificat de la décision est la seule preuve disponible de son arrivée projetée. Les images suivantes ne sont jamais utilisées pour choisir le Why.
