# TEQU et TR87 — gel propre avant rejeu

La référence reste F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Les notes historiques, reçus F et paires déjà conservées ont été lus avant cette correction. Aucune note n'est relevée avant la relecture du nouveau reçu natif. Ce document accompagne le gel, sans annoncer un résultat encore absent.

## TEQU

`staged-marks` conserve les positions et couleurs réellement sélectionnées, les contacts de la portée projetée, puis les nouvelles marques, leur relation à la source et la consommation du stock. Les phrases de retour sont construites depuis des faits typés, avec les deux références d'observation. Le retour officiel de fin reste distinct d'un placement effectivement mesuré dans une frame du plateau terminé.

Exemples de lacunes F : A1 parlait de333 pixels sans rattacher la marque bleue à sa source ; A106 doit montrer la portée de largeur3 à la ligne8/colonne47, les deux appuis et le stock1→0. Le nouvel anglais proposé nomme ces objets et décrit la question que le retour tranche. Les coordonnées sont affichées en base1. Les fixtures unitaires synthétiques ne sont pas des preuves de rejeu.

## TR87

`glyph-editing` distingue la cible de l'édition suivante et l'emplacement où la commande courante amène la sélection. Les symboles et exemples à préserver sont comparés avant/après. Une édition observée ailleurs n'est citée que si le motif courant correspond. La fin officielle seule ne certifie ni le motif final ni la préservation des exemples.

Exemple F A197 : le choix doit relier la future édition, les3 commandes de la route retenue parmi4 routes et la sélection intermédiaire. La ligne/colonne de la règle est conservée ; le vocabulaire ordinal «rule input/output, slot» exige une extension commune de la grammaire. Les phrases qui perdent cette distinction restent orange. Le producteur partagé `framed-contact`, utilisé au début de TR87, n'est pas modifié.

## Vérification et suite exacte

11 tests propres réussissent (6 TEQU,5 TR87) ; typage ciblé strict des quatre modules réussi. Le typage complet local a été interrompu par le système (137), sans diagnostic TypeScript ; le gate complet CI reste obligatoire. Le workflow de ce gel rejoue TEQU,TR87,TRCP depuisL1 avec un seul worker, conserve les journaux, vérifie les commandes/retours publics/préfixes/budgets par rapport àF et exporte Why/Check/Observed séparément.

Prochaine action : lire le résultat et l'artefact du SHA de ce gel, vérifier leur empreinte, puis relire les décisions dans l'ordre. Les retours typés sont des candidats à l'intégration commune, pas un raccord du renderer ni une admission automatique en blanc.
