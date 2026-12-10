# CGWL — borne visible du carré protecteur

La revue de la source `a988df137c8d010bb5db96f8a6dd5ba161234eb3` conserve les501textes, faits et commandes de98. A128 montre maintenant trois objets et le carré ; A105/A113/A129/A147/A155 retombent pourtant sur un crop7×7 « Controlled body ». Les planches du run d’export48486786372 montrent cette perte.

La cause est dans le producteur propre : il transmet un carré géométrique hors image, par exemple [-4,4,36,44] àA129 ou[28,12,68,52] àA105. `observedTrackedRegions` refuse une région que le tableau64×64 ne couvre pas, puis le résumé retient le crop de secours du personnage. Le rayon décisionnel reste correct ; il faut borner uniquement la région montrable.

Le helper reçoit maintenant le tableau réellement observé et coupe le carré à ses bords. Les positions et le rayon des faits restent inchangés. Deux contre-exemples reproduisent le refus des anciennes bornes puis exigent un témoin natif qui comprend les partenaires immobiles, sans muter le modèle. Le chemin de victoire guarded conserve son index de trame déjà vérifié et élargit seulement le crop avec le carré et les trois objets ; les autres branches de transport restent intactes.

Aucune réussite de test locale n’est revendiquée : runtime offline. CI complète et rejeuCGWL L1 demandés. Contrôler après reçu A105(L5/a41), A113(L5/a49), A125(L5/a61), A128–129(L6/a3–4), A147(L6/a22), A155(L6/a30), A167(L6/a42), avec les corps, partenaires et bordures visibles. Garder les avis Why correspondants orange jusqu’à cette inspection.
