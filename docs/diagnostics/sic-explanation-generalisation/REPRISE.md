# Reprendre le chantier de généralisation à partir des explications

**Lot actif 04b · seconde paire candidate · prêt à commencer.** 10 décembre 2026. [Lot 04 · LOGI et LP85 clos](lots/04-logi-lp85/BILAN.md) sur la base `d4ae2958`. **Contraste.** LOGI reclasse des réglages accessibles après un geste confirmé. LP85 suspend un ticket contredit avant de connaître une autre route. Le filtrage des modèles ne suffit pas à établir une stratégie de composition commune. Lot 05 différé.

## Prompt à copier dans une nouvelle conversation

```text
Reprends le chantier Explanation-Based Generalization du SRA dans
yannick-fontan-1981/sra-playground, branche docs/sic-generalisation-composition-20261209.
Vérifie la tête distante, lis AGENTS.md et
docs/diagnostics/sic-explanation-generalisation/REPRISE.md.
Traite uniquement le lot actif indiqué dans ce fichier. Suis sa fiche,
réutilise les preuves enregistrées et garde les gros journaux hors du chat.
Sauvegarde le bilan ou le point d’arrêt, actualise REPRISE.md avec la suite,
pousse sur la branche de travail et vérifie le commit distant.
Termine par le résultat, ses limites et le prompt suivant. Arrête-toi après ce lot.
```

## Travail ouvert · 04b · LP85 et SS05

**À quel moment la mesure permet-elle de construire une route utilisable ?** Une seule paire à examiner, LP85 L8 A184 → A185 et SS05 A139 → A140. SS05 est resté en réserve pendant le lot 04. Aucun rapprochement avec cet épisode n’a encore été évalué.

1. Lire la [phase B](README.md), la conclusion du [bilan 04](lots/04-logi-lp85/BILAN.md), le [bilan LP85](lots/02-lp85/BILAN.md) et le [bilan SS05](lots/03-ss05/BILAN.md). Réutiliser les images et tickets figés de la [revue LP85][lp] et de la [série 17][ss]. Pour LP85, ne reprendre A182–183 que pour situer les connaissances disponibles avant A184.
2. Décrire séparément les deux situations graphiques, les obligations et les dépendances. Distinguer ce que SIC savait avant le geste, ce qu’il pouvait prévoir, ce que le clic change dans l’image et ce que le retour apprend sur l’effet. Retrouver le premier choix qui en dépend. Vérifier si une même relation l’explique, avec ses limites de coût et de preuve. Relire Why, Check et Observed séparément. Ne présupposer aucun principe commun.
3. **Arrêt** · Consigner preuves, limites et verdict motivé dans `lots/04b-lp85-ss05/BILAN.md`. Préparer la fiche 05 seulement si la correspondance est étayée. Sinon, documenter la limite de cette recherche et s’arrêter sans ouvrir de troisième paire. Aucune nouvelle variation de prémisse, aucun jeu à créer. Actualiser `REPRISE.md`, créer le commit et le pousser sur la branche documentaire, vérifier la tête distante et relire les documents poussés. Ne modifier ni moteur, ni admissions, ni site.

## Comment garder chaque conversation courte

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, remplacer le bloc « Travail ouvert » et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Le prompt ci-dessus reste réutilisable.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
[ss]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md
