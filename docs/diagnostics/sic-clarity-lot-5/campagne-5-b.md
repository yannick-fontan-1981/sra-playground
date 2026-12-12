# Campagne 5 · Série B · Pourquoi bouger avant un transfert ?

## Périmètre de relecture

La sélection `route` avec `samePremises=false` dans `campagne-4-positions.json` donne exactement 36 Why. Pour SS08, il s’agit de A284, A290, A306, A348–349 et A401–404. Pour SS09, ce sont A335–341, A638–643, A682–687 et A709–716. Dans SS06, les deux demandes A87 et A116 encadrent un autre trajet comparable. La lecture s’étend à A87–102, A107 et A115–116, en protégeant le Why déjà blanc d’A103.

**55 décisions sur 6 niveaux.** Les ZIP du rejeu 48690710419 et les clichés Chromium qualifiés de 48692911994 confirment un Why hérité, un Check blanc et un Observed blanc dans chacun des 55 cas. Les ZIP de rejeu seuls conservent le rendu provisoire antérieur à l’admission. Les deux champs déjà blancs restent à protéger séparément du Why.

## Le choix à expliquer

La formulation héritée indique une condition précise, la case d’alignement. L’ancienne composition donne la prochaine case et la destination finale, mais omet l’étape qui relie ces deux intentions. Le premier changement attendu dans le groupe peut concerner une autre pièce, une charge ou un appui. Dans SS08, il s’agit de cinq contacts et quatre appuis. Dans SS09, sept contacts et vingt transferts précèdent la projection recherchée ou concernent un autre objet.

Le producteur suit désormais l’indice stable de la pièce déplacée dans le plan arrêté avant la commande. Il recherche le premier transfert qui la déplace effectivement vers une case de projection. Il lie la commande à la preuve antérieure de son acquisition. Le déplacement de la pièce, la case dont dépend son transfert et son arrivée prévue sont trois informations distinctes. Le décompte part de la fin du geste actuel, inclut le transfert et exclut les gestes qui ne déplacent que le partenaire. Il décrit le plan courant et ne garantit ni un minimum ni l’exécution complète.

## De l’action actuelle au but

Les coordonnées sont données sous la forme (ligne, colonne) à partir de 1. Les commandes Space réutilisent les observations du premier niveau, A19 dans SS06, A12 dans SS08 et A11 dans SS09. Ces observations attestent le déclencheur. Une arrivée dans une nouvelle disposition reste conditionnelle.

**SS06 L3.** A87, Down mène la pièce orange à (12,3). Le plan prévoit encore 36 déplacements de cette pièce jusqu’à (11,17). La condition utile est de rejoindre (9,4) pour une projection vers (8,5). A103 atteint l’alignement. A104 sélectionne la rouge, puis Space déplace l’orange à A105. Confondre le destinataire de la commande et la pièce déplacée aurait produit un transfert de la rouge sur sa propre case. A116, le déplacement atteint le nouvel alignement (11,3). La projection envisagée vers (8,6) attend d’autres gestes du partenaire. Le mouvement de l’orange est observé à A137.

**SS08 L5.** A284 et A290, Left vise (11,7), position utile à l’échange préparé pour le geste suivant. Le transfert futur va de (6,10) à (14,18). La pièce violette doit encore effectuer six déplacements pour atteindre (14,19). A306 conserve le transfert mais le plan lui assigne une autre destination, (12,18), et compte sept mouvements. A311 confirme le transfert. Le changement de but serait invisible si le Why s’arrêtait à l’alignement.

**SS08 L6–7.** A348–349, l’orange prépare (8,9) pour un transfert vers (14,15) puis un objectif (13,15). Le décompte passe de 11 à 10. A401–404, l’alignement devient (10,5), l’arrivée (14,9) et le but (14,19). La valeur décroît de 17 à 14. Le rappel de la commande conditionnelle reste répétitif lors de ces séries. Ne pas supprimer l’alignement lorsqu’on raccourcira les gestes intermédiaires.

**SS09 L5 et L8.** A335–341, le transfert de (12,14) à (15,17) précède le but (16,16). A638–643 et A682–687, l’orange doit passer de (11,12) à (5,18) avant d’atteindre (6,19). A709–716, le même transfert spatial concerne cette fois la magenta et coïncide avec son but final. La pièce visée compte autant que les coordonnées.

À A716, le premier événement de transfert du groupe se trouve à 14 transitions. Le transfert qui déplace la magenta se trouve à 24 transitions, la dernière des 25 prévues en comptant le geste actuel. Seules 21 transitions après ce geste déplacent cette pièce. Le refus du retour impose un nouveau calcul. Ce nombre décrit le plan de départ et ne s’applique pas automatiquement à A717.

**Verdict éditorial.** Retenir les 55 Why. Dans 47 cas, le but diffère aussi bien de la case d’alignement que de l’arrivée du transfert. Dans les huit autres, la projection sur le but correspond à la dernière transition prévue pour le groupe. Aucun préfixe archivé ne donne de passage anticipé de la pièce par le but. Les 110 renouvellements de Check et d’Observed préservent les 55 contrôles et 54 retours à texte identique. L’amélioration d’A716 relève de la série A.

## Contrôles et observations

Les deux masques mesurés correspondent pour la première fois à la prévision à l’image 3 dans les 55 décisions. La pièce commandée a quitté sa case et la marque de sélection suit son corps. La concordance concerne les deux pièces. À SS09 A716, le refus de la scène subsiste, comme l’explique la [série A](campagne-5-a.md).

- SS06 A87 puis A116. Les deux contrôles demandent aussi de suivre 14 passages. Leurs cases changent à l’image 4. Le sens prévu d’ouverture des colonnes 7 et 13 s’inverse entre ces actions. Le retour sur les deux corps ne suffit pas à qualifier la nature du changement des passages.
- SS09 A340–341, A643 et A687. Le contrôle mentionne également le réflecteur. À A714–715, il distingue le motif. Les neuf pixels de la case initiale apparaissent à l’emplacement prévu à l’image 3 et y restent. L’Observed hérité de la campagne 4 décrit seulement les pièces. Il reste à lui faire rapporter cette mesure supplémentaire.
- SS06 A91, A98–102 et A107. Le même contrôle de déplacement du réflecteur s’applique lors de l’approche. A103 conserve sa justification de l’alignement atteint.

## Reproduction

Exécuter `verify-c5-b.py` sur les trois ZIP natifs reader de SS06, SS08 et SS09. Ajouter `--baseline --extend --rendered` suivi des ZIP vérifiés links, gates et relay de la campagne 4 pour reconstruire l’état de départ. Pour la campagne 5, enlever `--baseline`. Après qualification, ajouter `--published` avec les nouveaux ZIP de rendu. L’option `--out` enregistre les mesures.

Le contrôle confronte les pièces et le geste au préfixe natif, puis le départ du transfert à l’alignement historique et sa commande au reçu antérieur. Il compare aussi la destination au même indice de pièce dans le plan final. Lorsque la commande future dépasse le préfixe d’exécution archivé, le certificat de la décision est la seule preuve disponible de son arrivée projetée. Les images suivantes ne sont jamais utilisées pour choisir le Why.
