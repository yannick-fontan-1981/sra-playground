# Contrôles du lot 1 · C9

## Validation locale avant gel

- L’audit C8 `16485954246` est identique par SHA-256 ; ses dix registres concordent et les 21 comparaisons `eighth/` ont été reproduites octet par octet (`reutilisation-c8.json`).
- 28 tests synthétiques nouveaux passent. Les trois contrôles de projection C9 passent : témoins complets, captures REGN conservées et correctifs altérés refusés.
- La compilation TypeScript complète réussit après restauration des fichiers omis du checkout partiel. Aucun changement des dépendances.
- Construction puis reconstruction des 21 projections C9 : mêmes sceaux et mêmes comparaisons. 11 661 champs préservés, 11 633 enregistrements identiques et 28 révisions. 1 306 moments couverts.
- `resume-ordinaire.mjs` et `concordances.mjs` conservent les comptes et empreintes C8 ; zéro conflit. Les 13 reproductions et 30 correspondances de circuit restent exactes : 42 textes distincts.
- `npm run test:sic-continuity` réussit sur les 26 fichiers du contrat des 27 jeux. La preuve protégée conserve 175 niveaux, 8 551 commandes, 4 945 prolongements et un maximum de 16 commandes. Les séries physiques restent inchangées.
- Un premier essai Chromium local n’a pas démarré : le checkout partiel omettait le dossier `architecture/` lu par Vite. Restauration en cours ; aucun résultat visuel n’est encore qualifié.

## Qualification Actions

En préparation. Le gel, les huit jobs, les archives, les 602 ancrages et la vérification finale des branches seront consignés ici. Aucun rejeu nouveau du solveur : seuls les lecteurs changent et les preuves préexistantes sont réutilisées. Aucune publication du site.
