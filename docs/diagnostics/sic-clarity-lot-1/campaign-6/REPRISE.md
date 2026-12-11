# Lot 1 · Reprise après la sixième campagne

Dépôt `yannick-fontan-1981/sra-playground`, branche `codex/sic-clarity-lot-1`. Vérifier la tête de cette branche et de `main` puis lire `AGENTS.md`. Cette fiche, le [bilan](BILAN-21.md), les [contrôles](CONTROLES.md) et la [mesure du résumé ordinaire](../../sic-clarity-integration/lot-1-campaign-6.md) permettent de repartir sans charger les journaux. Les gros fichiers se consultent par extraction ciblée.

## Sources conservées

| Étape | Source |
|---|---|
| Dernier état C5 | `aab4d03b3e2ffc13b71572700e2915f439262063` |
| Capture de la comparaison directionnelle | `c6df899ce9bd9deaae1aee851dd2b9644029526e` · [run 48697500425](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425) · [archive 16479318014](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425/artifacts/16479318014) |
| Lecture des trajectoires enregistrées | `0dcb5c15be720399d56f487ef9d0d76d4dc12736` |
| Raccord des deux preuves | `e1ef763b0429c0e48bcba5d8357a1f5e6c72831b` |
| Arrêts, tractions, contacts et occultations | `a50e9e494897095f81e4c97ea31fe58ee5205cfb` |
| Décisions successives et témoins | `922da645d0fa5e59a4234c9d5076a877c59b6852` |
| Code C6 contrôlé | `ebb7990d9a434558da051afc0319f4d99c31ac41` · [run 48700033343](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343) · [audit 16479879927](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16479879927) |
| Bilan des 21 jeux et comparatif C1–C6 | `8976604dd92df7fbb117ddcbcd2fb9355c24356b` |
| Main déjà intégré | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` |

Le commit contenant cette fiche clôt la campagne documentaire. Relever son SHA sur GitHub. Les seules modifications depuis le gel technique concernent les documents et les relevés. Aucun envoi du lot vers main, aucune livraison du site.

## Résultats C6

21 jeux, 136 niveaux, 3 886 commandes et un reset SS04 après A130. La revue atteint 3 887 Why, autant de Check et d’Observed, 11 661 blancs, zéro orange, 3 887 triplets. Les 11 230 admissions C5 sont maintenues, avec 168 révisions de blancs. Les 431 nouveaux champs se répartissent en 126 Why, 46 Check et 259 Observed. La moyenne éditoriale est de 4,63/5 sur les notes publiées. Les seuils de 4,5, 4,6, 4,7 et 4,8 concernent respectivement 21, 16, 10 et 1 jeux.

- **4,8/5** · G50T
- **4,7/5** · CD82, DC22, ETAG, FUIT, REGN, SP80, SS03, SS04, TU93
- **4,6/5** · EVAS, FITE, GORI, KLOT, SB26, SWCH
- **4,5/5** · GIGO, HOLE, ISOS, KEYD, THER

Le résumé ordinaire reste à 1 146 compositions dont trois sur le reset, 10 515 textes préécrits, aucun conflit et aucune absence. Parmi les blancs propres à la revue, 2 774 formulations correspondent déjà à une clause avec une empreinte calculable, 7 741 appellent un rapprochement. Protéger les 1 143 signatures des commandes et les 217 revalidations. Les 13 correspondances potentielles perdues concernent SS03 A69 Why et THER A11–16 et A20–25 Check. La perte porte sur une égalité textuelle sans qualification commune.

## Premier travail de C7

Ouvrir `/sic-lot-1-review.html?campaign=6&game=THER&action=11&view=reading`. Commencer par THER A10–13, puis reprendre A14–25. Le commentaire répète encore que le plateau a changé. Vérifier que le lecteur peut identifier la forme désormais comparée, l’alternative, la priorité de taille ou le départage par ordre, et le changement qui mérite d’être surveillé. Ne pas attribuer de motif nouveau à la seule succession des clics.

Poursuivre avec GIGO A27–28 et A52, HOLE A31 et A78, ISOS A27–28, KEYD A43–44. Étudier ensuite les plus longues explications de G50T A32, A138 et A213, puis SS03 A483. Conserver les [81 champs protégés](temoins.json), les deux captures de REGN A83–84 et le moment décisif supplémentaire. Revenir sur les 21 chronologies, en contrôlant les décisions de poursuite ou de révision. La couverture intégrale permet de concentrer l’effort sur la compréhension.

## Contrat de vérification

- Charger les preuves depuis `public/sic-lot-1-review/campaign-2/`, les correctifs `sixth/`, les sceaux `src/sic-lot-1-sixth-seals.json` et les comparaisons `sixth/` de l’archive d’audit. Garder le choix de C5 lorsqu’il existait et la jointure contrôlée de REGN sur les deux commandes antérieurement sans certificat.
- Les producteurs C6 se trouvent dans `src/sic/{recording,movement,evidence,visibility,sequence}-reading.ts`. Le raccord se trouve dans `scripts/sic-lot1-recheck.mjs`. La composition et le contrôle sont séparés. Interdire les conditions propres à un jeu, un niveau, une action, un trajet, une couleur ou une coordonnée fixe. Les décisions éditoriales restent rattachées à leurs identifiants exacts.
- Comparer les trois champs indépendamment au texte C6 affiché. Reprendre `verifier-decisions.mjs`, `verifier-notes.mjs` et `resume-ordinaire.mjs`. Garder les comparaisons complètes dans les artefacts, les décisions et les motifs de rejet dans le dépôt. Une phrase de revue ne peut pas autoriser seule une migration du panneau.
- Figer les modifications cohérentes, ajouter des tests synthétiques, contrôler le catalogue, les signatures et les régressions. Campagne complète sur GitHub Actions. Rejouer depuis L1 sous les budgets d’origine quand la capture ou le moteur change. Lancer `npm run test:sic-continuity` sur le contrat protégé. C6 a passé 424 tests et huit jobs. Chromium a vérifié les deux modes sur les parcours entiers et le panneau à 413 ancrages plus le reset, soit 108 compositions sur 1 242 champs.
- Créer `campaign-7/`, actualiser le suivi après chaque série, sauvegarder régulièrement sur la branche du lot. Réévaluer les cinq axes, conserver les compteurs C1–C7 et fournir des exemples anglais. Après la campagne, synchroniser main vers la branche du lot et vérifier directement l’absence de retard. Ne jamais fusionner vers main ni publier le site. Conclure avec les 21 notes et un prompt autonome C8.
