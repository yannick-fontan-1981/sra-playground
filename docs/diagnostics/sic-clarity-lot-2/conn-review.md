# CONN — préparation et revue de la référence

Source lue : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, column-alignment.ts blob `40d9c29db7c2737edfa02a9b370512be5d57b8fa`. Reçu F relu avant modification : 66 actions, six niveaux (29,5,10,4,9,9). Les 66 actions ont été lues dans l'ordre, avec leurs Why/Check/Observed hérités. Note F 2,9/5 échantillonnée, inchangée.

La première partie contient29 explorations communes et5 essais de configurations partagées ; ces producteurs restent inchangés. A13/15/22/24/26 réfutent des combinaisons supposées indépendantes : ne pas remplacer leur retour précis par « prediction not supported ». A29/A34 sont des fins observées avant acquisition de la règle de ligne.

Le producteur propre traite les32 placements A35–66. Il conserve le choix de recherche existant et ajoute un Check de la case d'arrivée et de la couleur contrôlée, puis demande de repérer la réponse adverse sans inventer sa case. Les victoires directes et blocages citent toutes les pièces déjà sur la ligne ; A42 bloque une case précise, sans annoncer que toute menace est éliminée. A44 conserve les autres complétions et l'ordre commençant vers le milieu. A66 vise ligne verticale, cellule row3,column6 puis vérifie les quatre pièces et le compteur officiel.

Trois contre-exemples locaux passent : victoire immédiate située, blocage avec une autre menace restante, préparation sans réponse adverse inventée. Les couleurs jaune/rouge dans ces tests sont synthétiques jusqu'au reçu natif.

Limite commune à transmettre : la branche préparation conserve profondeur, score et bornes des alternatives mais pas la continuation qui a produit l'évaluation. Le texte ne doit pas inventer une future ligne concrète à partir du seul score100/100001. Les Why correspondants restent à juger face à l'hérité ; les Observed génériques ne remplacent pas les deux arrivées ni le témoin de victoire.

Statut : producteurs préparés, aucune nouvelle note ou admission. Prochaine action : série CGWL/COLM/COMB/CONN depuisL1 ; comparer les66 commandes àF, puis relire les32 triplets modifiés et reprendre les34 décisions communes seulement si leurs empreintes sont identiques.
