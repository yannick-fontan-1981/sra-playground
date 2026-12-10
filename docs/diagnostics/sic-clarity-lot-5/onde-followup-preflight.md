# ONDE — deux causes de perte du retour mesuré

Source relue : `02450a0b3317f906996c48ea1f7df912b9d814ac`, run48474123801,6 niveaux/44 actions exactsF,15 tests et typage réussis. L'artefact16368011069 a été vérifié : SHA256`11f1ebefad35b89da1dee397b5c56e4287db2cfc3fbc33af425b4f0f11cc8613`. Les44 actions ont été lues dans l'ordre, Why/Check/Observed comparés séparément à l'héritage.

## Défauts propres corrigés dans le prochain gel

La mesure explicative rejetait des jauges pourtant présentes. Deux causes indépendantes :

1. La comparaison JSON des layouts dépendait de l'ordre des propriétés. Après sérialisation canonique de l'état, une géométrie identique était rejetée. La comparaison porte maintenant explicitement sur sélecteurs, boutons, couleurs, géométrie des jauges et bornes de la bande.
2. Une jauge vide présente un pied plus étroit. Une redécouverte générale pouvait l'omettre. Le retour vérifie maintenant ses marques de cible et son pied sur le raster, conserve la géométrie déjà observée, puis remesure les hauteurs. Une marque supprimée invalide le retour ; les valeurs projetées ne remplacent jamais cette mesure.

Les21 records propres024 sont réexécutés localement dans un test conservant propositions, rasters publics, frames et locateurs SHA. A24 retrouve0/2 et5/3 ; A41 retrouve3/7,1/2,10/3, et garde l'inversion future non confirmée ; A43 confirme l'inversion après son test ; A44 mesure7/7,2/2,3/3 dans une frame du plateau terminé.7 tests réussis, dont ce parcours des21 records et un contre-exemple de cible altérée. Un nouveau rejeu complet depuisL1 reste requis.

La rédaction distingue aussi le premier effet partagé mesuré d'une prédiction déjà acquise. Elle répond explicitement au Check sur la sélection conservée et, après un changement de sélection, sur les hauteurs inchangées.

## Intégration commune à traiter séparément

Les23 premières actions passent par l'exploration commune. A1/A2/A8/A9 perdent le déplacement d'un profil et les nouvelles hauteurs dans «91/114 pixels changed». A10–17 perdent la comparaison avec les7 marques similaires. A7/A23 perdent la réaction gagnante mesurée et l'incertitude sur sa condition exacte dans «SIC completed level». Ces cas doivent être raccordés aux faits déjà présents ; aucun changement de ce producteur commun ici.

Prochaine action exacte : rejouer ONDE avec les corrections GRAV/KATA, vérifier les44 actions et préfixesF, relire les21 nouveaux retours et leurs images, puis sauvegarder le ledger lié au nouveauSHA. La couverture structurelle024 vaut29/29 ; elle ne vaut pas validation sémantique. Aucun de ces retours n'est encore branché sur le renderer commun.
