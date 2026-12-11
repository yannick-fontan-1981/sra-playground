# SIC · Lot 2 · Campagne 9

Branche codex/sic-clarity-lot-2. Vérifier la tête distante, puis main et les autres lots. Dernier code entièrement testé `ed26a001489fe6e70c69c6dd5435d7292d3516bc`. Main de référence `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Aucune fusion du lot vers main et aucune publication indépendante du site.

[Bilan et 22 notes](campaign-9/BILAN.md) · [Intégration](campaign-9/INTEGRATION.md) · [C8](campaign-8/BILAN.md)

## Résultat de la projection

22 jeux, 143 niveaux, 3 888 gestes. 10 134 blancs sur 11 664 (86,88 %), 1 530 orange, 2 630 gestes entièrement blancs. Why 3 376 blancs et 512 orange, Check 3 721 et 167, Observed 3 037 et 851. Les 1 120 moments décisifs restent complets. Sur 71 gestes relus, 36 nouveaux blancs et quinze Why remplacés après lecture, sans renouvellement à texte identique. Moyenne de qualité 4,39/5 et clarté 3,88/5. Les 17 notes non réévaluées conservent la version d’origine.

Les quatre séries sont documentées dans [sélection et placement](campaign-9/selection.md), [CWSE et BP35](campaign-9/motion.md), [contact et passage](campaign-9/contact.md) et [les quinze raisons](campaign-9/approche.md). Les tableaux et journaux volumineux restent dans les artefacts.

## Preuves à réutiliser

Campagne et Playground 48711693641, artefact 16486034598. Conservation 48711693671, artefact 16486093996. Témoins interlots 16486546946. reviews-c9.json.gz porte l’empreinte 924d378a6bad66c06ddc407e73572605c764670e07ff4a42c8050c78101ccf13. Le [reçu](campaign-9/checks/qualification.json) confirme 566 tests, 18 contrôles historiques, 27 jeux de continuité, 11 664 champs, 11 656 images et huit canevas de passage supplémentaires. R11L gagne en 97 gestes sur six niveaux. Main est entièrement inclus, sans retard. Les premières tentatives locales ont subi des interruptions, la qualification complète est celle de GitHub.

## Première action de campagne 10

Ouvrir **RE86 L1 A25**, reçu 16461315000 de bdb3c184. Comparer les trois champs, les grilles et A24 avant de consulter A26. Up prévoit le point de (19, 13) à (19, 10). Un support visible rejoint la marque en (25, 10), deux projections sortent du champ, colonne 19, lignes théoriques −1 et 0. L’[analyse](campaign-9/checks/edge.json) ne signe aucun champ. L’[outil](campaign-9/checks/edge.py) prend le chemin du native.jsonl.audit.jsonl.gz. Séparer le support visible de l’hypothèse sur le contour complet. L’animation de victoire A26 ne justifie jamais A25.

Comparer A15 et A17, puis A78 et A139 où Space est encore un essai, A164 où le blanc n’est pas suffisamment localisé, et A356 avec une extrémité de croix masquée. Préserver les vingt constats C9, les 37 de C8, A263–265 et A269–274. Les noms de jeux, niveaux, gestes, couleurs absolues et emplacements fixes ne doivent décider d’aucune règle de production.

Ensuite, SK48 A93–97, l’arrivée sur la marque ne change pas le niveau et A96–97 ne donnent plus de changement visible. M0R0 garde 82 constats orange. BP35 A5–6, A28 et A47 sont mesurés, mais la position d’écran reste distincte de la position native et du coin de la fenêtre. CGWL A76–77 et A93–94 gardent leur prudence. CWSE A51–52 et A113–114 ont un constat localisé, mais leurs Check restent longs. SS07 garde ses trois contrôles visuels, sans loi durable à A368.

## Conservation et qualification

Préserver les 10 134 admissions du lot et les 11 336 signatures externes, les 127, 101, 83 et 51 avis de C6–C9, les douze Why SPOR, les 219 Check partagés SS07 et leurs 23 cas historiques, les 46 champs LOGI A8–30, les 26 constats COLM C8 et les deux Why CWSE C8. Les 26 renouvellements du lot 5 appartiennent à cette branche. Relire avant toute nouvelle signature blanche.

withNinthCampaign appelle withEighthCampaign. Pour C10, inverser sa propre modification avant de reconstruire C9 avec eighthRegistry puis C8 avec seventhRegistry. Conserver les tailles initiales des listes creuses, toutes les empreintes d’échantillons et les absences de candidats optionnels. Avant d’évoluer les producteurs, extraire ces absences depuis reviews-c9.json.gz. La liste C8 est déjà enregistrée, celle de C7 reste inchangée.

Les producteurs natifs n’ont pas changé pendant C9. Réutiliser les dix archives du [manifeste C4](campaign-4/sources.json). Tout changement de faits natifs imposera le rejeu des jeux concernés depuis L1, budgets d’origine et un worker par jeu. Exécuter les tests, les imports historiques, npm run test:sic-continuity, la construction, TypeScript et Chromium. Régénérer les deux index avec node scripts/build-sic-choice-rationale-registry.mjs. Les empreintes de resolution-summary.ts sont réversibles dans le contrôle historique.

Commiter et pousser régulièrement. Après la campagne 10, synchroniser la branche depuis main courant, contrôler le code combiné et vérifier zéro retard. Donner un seul tableau comparatif des 22 notes et un prompt autonome pour C11. Limiter la longueur du chat aux extractions ciblées et conserver les détails sur GitHub.
