# SEQN — préparation du producteur propre

Source lue : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, parallel-symbol-prefixes.ts blob `aaed102f64648e7a19e613d86733d78836ae20e7`. Les 46 actions F ont été lues dans l'ordre : 4,7,7,9,10,9. Note F 2,2/5 échantillonnée, inchangée.

A1–4 appartiennent au producteur d'exploration commun, laissé intact. Les 42 décisions de préfixes utilisent désormais une description des lignes et symboles réellement lus, avec leurs coordonnées. A22 (L4 action4) part de [0,3,1], projette [1,4,0] pour des longueurs [4,5,3] ; le plan de six commandes inclut ce geste et reste complet même si la troisième ligne recommence. A46 (L6 action9) remplit la première ligne et préserve les deux autres déjà terminées.

Le Check compare le nombre de symboles remplis de chaque ligne. Pour une ligne conflictuelle, il distingue redémarrage et maintien, comme le garde natif ; il ne promet pas un effacement certain avant observation. Le dernier geste vérifie aussi les lignes terminées et le compteur officiel. Le plan continue de provenir du BFS existant, sans nouvelle recherche ni modification d'ordre.

Quatre contre-exemples locaux passent : localisation de la perte possible, contrôles distincts des trois lignes, dernier geste, conservation des faits et refus d'une preuve future. Les positions des exemples de tests sont synthétiques. Les nouveaux textes sont à relire dans le reçu natif, et les Observed communs restent orange tant qu'ils perdent les lignes/animations utiles.

Statut : pas encore rejoué, aucune note ou admission nouvelle. Prochaine action : série SEQN/SK48/SNAR/SS07 depuis L1, vérifier 46 actions et relire les 42 triplets modifiés en réutilisant la revue des quatre explorations.
