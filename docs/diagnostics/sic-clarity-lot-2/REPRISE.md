# SIC · Lot 2 · Campagne 9 en cours

Série 4. [Quinze Why relus](campaign-9/approche.md). Projection C9 sur 71 gestes, 36 ajouts et 15 reformulations. Qualification du registre et de Chromium en cours.
Série 3. [SK48 et SS07](campaign-9/contact.md) relus. Comparer maintenant les longues raisons avant admission.
Série 2. [CWSE et BP35](campaign-9/motion.md) relus, huit retours proposés. Prochaine lecture SK48 L4 A93–94.
Série 1. [RE86](campaign-9/selection.md) relu, candidats sans signature. Prochain contrôle CWSE L5 A113–114.
Départ c668ec4c361eaa78e4fcd849f319b288cde4e9dc. [Lecture ciblée des grilles](campaign-9/inspect.mjs) à partir de RE86 L1 A8, puis CWSE, BP35, SK48 et SS07. Aucun changement des admissions à cette étape. Référence qualifiée ci-dessous.

# SIC · Lot 2 · Campagne 8 vérifiée

Branche codex/sic-clarity-lot-2. Vérifier la tête documentaire distante, puis main et les autres lots. Dernier code et registre qualifiés `adb559af3c176092e2fef0861d8f1d1a743052b0`. Main incorporé `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, sans retard. Aucun envoi vers main ni publication indépendante.

[Notes et contrôles](campaign-8/BILAN.md) · [Intégration et conflits](campaign-8/INTEGRATION.md) · [Qualification](campaign-8/checks/qualification.json) · [C7](campaign-7/BILAN.md).

22 jeux, 143 niveaux, 3 888 gestes. 10 098 blancs sur 11 664 (86,57 %), 1 566 orange, 2 598 gestes entièrement blancs. Why 3 373 et 515, Check 3 719 et 169, Observed 3 006 et 882. Les 1 120 moments décisifs ont trois candidats. Relecture partielle de 98 actions, 77 nouveaux Observed, quatre Why et deux Check reformulés. Moyennes sur 5, qualité 4,37 et clarté 3,85. Les quinze notes non réévaluées gardent leur version.

## Première action de campagne 9

Ouvrir **RE86 L1 A8**, reçu 16461315000 de bdb3c184. Comparer les trois champs et les grilles. Après Space, le point blanc passe de (19, 25) à (37, 46). Un troisième pixel change en (60, 64), de 15 à 1. [Mesures](campaign-8/checks/selector.json) et [script](campaign-8/checks/selector.py). Comparer à A5, A20, A31, A34 et A37. Vérifier si le troisième changement est indépendant à partir des preuves disponibles. Ne pas ignorer systématiquement la dernière ligne. Préserver A1–7, A263–265, A269–274 et le refus à A356. [Lecteur](../../../src/sic/observed-highlight.ts) et [bilan](campaign-8/highlight.md).

Ensuite, CWSE L5 A113–114, BP35 L1 A5–6, SK48 L4 A93–94. Respecter les [lectures de C8](campaign-8/readings.json), y compris les refus, et les [83 avis](campaign-8/verdicts.json). Conserver les 127 avis C6, les 101 avis C7, les 11 336 certificats externes, les douze Why SPOR et les 219 Check SS07, dont les 23 historiques. Les 26 renouvellements à texte identique du lot 5 lui sont propres. Aucune approbation automatique.

Réutiliser les [dix archives](campaign-4/sources.json), [Chromium et reviews-c8.json.gz](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774523/artifacts/16485065492), les [témoins interlots](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774523/artifacts/16482903335) et la [conservation historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774536/artifacts/16483842744). Campagne 48705774523 et contrôle 48705774536. Pour la projection commune, [withEighthCampaign](campaign-8/import-reviews.mjs) appelle withSeventhCampaign. Inverser d'abord les changements de C9, puis C8, C7 et C6 pour les tests historiques. Restaurer les longueurs des listes creuses. Si les sources changent, contrôler les empreintes réversibles et régénérer l'index par build-sic-choice-rationale-registry.mjs. Toute modification des faits natifs impose le rejeu concerné depuis L1 avec les budgets d'origine et un worker par jeu.

Garder les gros journaux hors du chat. Pousser les progrès régulièrement. Qualifier sur un SHA unique puis synchroniser depuis main, contrôler les conflits, les signatures, le rendu et le retard distant. Terminer par un tableau comparatif unique des 22 jeux et un prompt autonome actualisé.
