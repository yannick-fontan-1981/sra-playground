# RE86 — rapprochement et exclusion avant classement

Source déjà relue : `3c2eb27fe0d14d11e3a36ac82033c3293d8f9257`, 561 actions, note **4,1/5**. Cette note, les 50 réserves Why et toutes les réserves Observed sont celles du reçu 3c. Le présent correctif ne bénéficie d’aucun nouveau crédit avant rejeu.

## A33 : pourquoi Right et pas Left ?

Le reçu 3c ne conserve que les candidats retenus après filtrage : Right (rang 0), Up et Down (rang 2), avec une mesure antérieure verticale. La phrase « The selected test compares horizontal movement with the earlier measurement of vertical movement » explique l’axe, mais pas l’absence de Left.

Le producteur propre conserve dorénavant le premier motif d’exclusion réellement rencontré, dans l’ordre du filtre : commande indisponible, déjà essayée depuis ce point, arrivée hors plateau, position déjà occupée par une pièce mesurée. Seul le déplacement opposé à la commande retenue peut être raconté, et seulement si ce candidat a bien été exclu. Aucun obstacle ni risque n’est inféré de l’absence d’un candidat. La projection de secours partagée ne demande pas ces faits.

Les contre-épreuves de composition sont différentielles : le même ensemble de candidats sans raison d’exclusion reste muet ; un point occupé donne le repère ; un essai antérieur cite cet essai et non l’occupation ; une candidature finalement retenue empêche toute mention d’exclusion périmée.

## A155–163, A180–186, A201–214, A235–238 et A258–262

Les 39 Why de déplacement matériel sans nouveau contact gardent le champ orange sur 3c : « The projected move prepares the assigned placement » demande au lecteur de calculer lui-même le rapprochement. Les faits déjà retenus donnent `from`, `next`, `placement.pose` et le nombre de commandes du parcours choisi.

Le correctif distingue l’arrivée, la réduction effective de la distance et le détour. Il n’attribue pas au moteur une règle gloutonne : le planificateur garde sa recherche de parcours, sa cible et son ordre. Le constat géométrique décrit ce que le geste choisi fait à la pièce. À A155, les poses internes [33,21]→[33,24] et la destination [15,30] donnent un écart de Manhattan 27→24. La portée « shortest route within the model » reste conservée. Une contre-épreuve de déplacement qui s’éloigne interdit d’affirmer que toute commande rapproche.

## Limites et prochaine action

Deux nouveaux tests de composition ont réussi localement avec la vraie grammaire et des cas dérivés des reçus ; le typage complet, les tests de famille et le parcours natif restent à vérifier en CI. Les dix détours de forme A411/412/448/449/451/452/494/495/496/533 restent séparés : sans sous-but causal supplémentaire, la seule réussite du chemin ne prouve pas la nécessité de la déformation.

Rejouer RE86 depuis L1 avec SK48 et SNAR, exiger les 8 préfixes 26/47/61/52/76/46/98/155 et la trace F. Comparer les nouveaux Why à l’hérité et au reçu 3c ; vérifier séparément l’identité des Check, Observed et images. Ne pas créditer d’avance une nouvelle note.
