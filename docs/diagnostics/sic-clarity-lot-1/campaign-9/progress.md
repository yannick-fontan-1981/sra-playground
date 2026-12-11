# Lot 1 · C9 · Suivi

## Ouverture

- Base distante vérifiée : `599d440013c2493fa43a7ce2388c7b08261c877c`.
- Main : `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, zéro retard au départ. Intégration commune inchangée.
- Audit C8 `16485954246` récupéré : les comparaisons `eighth/` servent de référence indépendante. ZIP et dix registres vérifiés ; les 21 fichiers de comparaison reconstruits sont identiques octet par octet à Actions.
- Les deltas des autres lots ne touchent aucun des 21 jeux du lot 1. Les 219 désaccords SS07 restent séparés. Détails : `synchronisation-ouverture.json`.
- Série 1 : KEYD A43–44, A51, A54, A57–66, puis SP80, TU93 et SB26. Les observations distinguent place unique, dépôt local et reprise du cyan.
- Séries 2 et 3 : relecture parallèle des 17 autres jeux, sur les observations natives conservées.
- L'environnement s'est déconnecté pendant l'ouverture. La revue a continué via GitHub, puis le checkout a été restauré sans modification perdue.

## Contrat

Conserver 11 661 champs, 3 887 triplets, 81 champs témoins, 1 306 moments couverts et les signatures. Aucun changement du solveur, des budgets ou de la physique. Les notes C8 restent la référence tant que la réévaluation C9 n'est pas qualifiée. Validation complète Actions puis synchronisation main vers lot 1 et vérification directe du retard nul. Aucune fusion du lot dans main, aucune publication.

## Série 1 · prise, dépôt et reprise

Les 592 commandes de KEYD, SP80, TU93 et SB26 ont été rapprochées du lecteur C8. Le producteur de chaîne d’inventaire propose 16 Why dans KEYD. Il distingue le dépôt, la place unique, la traversée qui vide le slot et la reprise du même objet. A8, A43–44, A51, A57, A99, A105 et A118 restent inchangés. Dix tests synthétiques passent, dont deux transferts et un dépôt postérieur à une ancienne traversée. Les notes proposées attendent le filtrage des signatures. SP80, TU93 et SB26 conservent leurs textes et leurs limites : `series-1.json`.

## Série 2 · portée des observations

Onze propositions retenues après filtrage : neuf Observed de THER comparent les positions relatives et les couleurs avant/après, sans attribuer une cause ; EVAS A50 conserve les expositions déjà observées lorsque le décompte reprend ; FITE A18 ne répète pas les huit sites après les premiers essais des quatre directions. GIGO, HOLE, REGN et GORI restent inchangés après revue. Les résultats GORI A14/A16/A17 sont des concordances potentielles à préserver. Huit tests synthétiques passent.

## Série 3 · repères et ordre des gestes

Les dix jeux sont relus sur 308 ancrages. Les 77 variantes CD82 et les trois variantes KLOT sont refusées pour conserver 76 signatures et quatre concordances potentielles. Leurs axes C8 restent la référence. SS04 A239 regroupe les quatre passages sur une ligne commune, sans supprimer de colonne. Les 81 champs témoins, G50T A280, SS03 A167/A169 et le reset sont préservés. Dix tests synthétiques passent.

## Arbitrage commun

108 propositions examinées, 28 révisions retenues, 80 refus. Les 28 changements comprennent 17 Why, deux Check et neuf Observed. Les 16 Why de KEYD sont tous retenus. Aucune nouvelle admission. Construction des projections C9 et contrôles indépendants en cours.

## Gel et vérifications indépendantes

Le gel `245e73aa0567f86fd004b92bc68e7d5eeeff0eb7` est poussé ; le run `48719996677` exécute les huit jobs. Les 21 comparaisons C8 ont été reproduites depuis l’archive historique puis comparées à la reconstruction indépendante. Les 21 C9 construits et reconstruits concordent ; les dix registres, les 81 témoins et les 42 textes expérimentaux sont conservés. Les 28 tests de lecteurs, les trois tests de projection, TypeScript et le contrat de continuité passent localement. Le complément Chromium local vérifie dix ancrages et le reset.

Les notes finales locales passent KEYD et THER à 4,8 (moyenne d’axes 4,76 pour chacun). CD82 et KLOT ne gagnent aucun axe après refus de leurs variantes. Cinq jeux atteignent 4,8 ; la moyenne des notes publiées vaut 4,7238. Les notes ne seront qualifiées définitivement qu’après vérification des archives Actions et de la synchronisation.

## Qualification complète et clôture

Le run `48719996677` réussit sur le gel `245e73aa0567f86fd004b92bc68e7d5eeeff0eb7` : huit jobs, 499 tests, zéro échec et zéro ignoré. Les huit ZIP sont vérifiés par taille et SHA-256 ; 42 comparaisons et dix registres sont identiques aux reconstructions. Les sept groupes Chromium couvrent 602 ancrages, 1 809 champs, 1 206 images et 106 liens. Les deux modes conservent leurs parcours complets. Les notes locales sont qualifiées sans modification supplémentaire.

Le relevé distant après succès CI confirme main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` déjà ancêtre du gel, +106 / −0 directement GitHub. Aucun delta de catalogue voisin ne touche le lot 1 ; 219 positions SS07 divergent encore entre lots 2 et 5. Les lecteurs communs nouveaux du lot 2 restent hors main. Le dernier mouvement du lot 3 ne change que la documentation, les notes et les reçus de continuité. Les reçus et les limites sont conservés dans `synchronisation-finale.json`.

Le checkout partiel est synchronisé avant le push documentaire de clôture. Aucun changement du code de production après le gel, aucune fusion du lot 1 dans main et aucune publication. Le rapport et la reprise C10 réutilisent ce même code qualifié.
