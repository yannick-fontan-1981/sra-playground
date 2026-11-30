# Cycle 30 — Couverture des besoins de SS10 à SS25

Ce cycle porte sur les niveaux officiels et les contre-épreuves correspondant à leurs besoins. Les cartes officielles ont été lues comme des données par le parseur TypeScript. Les rapports, les témoins et les dossiers de conception ont été rapprochés hors ligne. Aucun niveau officiel ni aucune action de témoin officiel n’a été exécuté. La matrice exportée contient des jalons abstraits, sans cartes, coordonnées ni commandes d’auteur.

## Périmètre établi

| Vérification | Résultat |
| --- | ---: |
| Cartes publiées reliées exactement à leur dossier auteur et à leur témoin | 128/128 |
| Victoires auteur rattachées à la carte et au témoin par empreinte dans les rapports disponibles | 119/128 |
| Jalons ordonnés dans les dossiers auteur | 1 087 |
| Jalons dont le nombre concorde avec un rapport de victoire rattaché par empreinte | 1 026 |
| Jalons de SS25 associés à une revue indépendante rattachée au même témoin | 63 |
| Restrictions de règle avec recherche épuisée et empreinte de carte concordante | 7 sur 2 niveaux |
| Niveaux avec graphe exhaustif de nécessités et d’alternatives établi dans ces preuves | 0/128 |

Les huit niveaux de SS11 et SS10 N8 n’ont pas, dans les rapports rapprochés, de victoire auteur avec les deux empreintes concordantes. La matrice conserve leur dossier et marque la preuve de rejeu comme manquante. Les six restrictions concordantes de SS10 N5 portent notamment sur la poussée, la traction, la réflexion, les deux réflecteurs pris séparément et l’accès derrière la porte. SS10 N1 apporte le septième résultat. Un seuil de recherche atteint ou une contre-branche locale ne donne pas un certificat global de nécessité. [Matrice des 128 niveaux](cycle-30-matrice-sources-ss10-ss25.json)

L’audit de topologie ouvre tous les dispositifs, retire les collisions et fixe le terrain et les appuis aux emplacements initiaux. Même avec cette relaxation, **76 niveaux** ont au moins une composante avec davantage de destinations que d’acteurs. Il faut alors qu’au moins un acteur change de composante par transport ou grâce à un nouvel accès. Pour **55 niveaux**, retirer un site conditionnel augmente le déficit de cette relaxation. Le résultat comprend **117 sites de transit** et **7 sites qui portent un but**. Ces résultats imposent des alternatives à examiner. Une coupure n’implique pas à elle seule que le circuit soit la seule manière de franchir la séparation.

## Deux marqueurs supplémentaires attestés avec SIC

Les trois terrains synthétiques partagent l’obligation de faire tenir un accès par un poids. Le banc établit un témoin gagnant et épuise la recherche à 36 gestes lorsqu’il interdit l’ouverture ou retire la seule caisse. La mesure native part des pixels publics, avec 96 opérations et 45 secondes actives. Le reçu vérifie l’ouverture exposée, la caisse sur la commande et la traversée du même acteur entre les deux régions.

| Terrain scellé | SIC | Preuve observée |
| --- | --- | --- |
| Deux acteurs, passage horizontal | Gagné en 21 | Ouverture au geste 4, sortie complète des deux acteurs aux gestes 10 et 20. La caisse tient la pression. |
| Un acteur, passage vertical | Gagné en 15 | Ouverture au geste 4, sortie complète au geste 14. La caisse tient la pression. |
| Un acteur, passage horizontal | Échec au temps actif après 66 | Ouverture au geste 17, aucune traversée attestée. |

Les deux premières victoires, avec des axes différents, permettent de créditer `gate_used_after_opening` (96 présences historiques) et `press:stones` (98). Le registre passe de **9 à 11 types sur 59**, soit **18,64 %**, et de **518 à 712 présences sur 2 905**, soit **24,51 %**. Les 194 présences supplémentaires sont des rapprochements locaux, et un niveau peut compter les deux. Il reste 48 types et 2 193 présences à attester par ce critère. [Reçu SIC](cycle-30-recu-traversee-poids.json) · [Registre actualisé](cycle-30-registre-marqueurs.json)

## Critère de clôture par niveau

Pour créditer un niveau complet, la matrice demande des obligations nommées, les relations entre leurs preuves et des alternatives. Chaque condition déclarée indispensable doit résister à un retrait borné. Une alternative créditée doit disposer de son propre témoin. La chaîne doit ensuite être consommée par SIC sur un terrain tenu à part qui conserve ces dépendances. Un compteur d’effets locaux ne clôture aucune chaîne. La première chaîne à confronter peut s’appuyer sur les six restrictions déjà rattachées à SS10 N5, en particulier la préparation des deux réflecteurs et le maintien de l’accès pendant le transfert.

## Reproduction

```sh
node scripts/audit-sic-reasoning-matrix.mjs marqueurs.json docs/diagnostics/sic-plan-arbitration/cycle-30-recu-traversee-poids.json
node scripts/audit-sic-requirement-ledger.mjs registre.json marqueurs.json
node scripts/audit-sic-official-obligations.mjs matrice.json registre.json
node scripts/measure-sic-gated-crossing-witness.mjs replay releve.json docs/diagnostics/sic-plan-arbitration/cycle-30-scellement-traversee-poids.json relay-two-travellers
```
