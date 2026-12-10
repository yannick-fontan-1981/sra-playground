# Reprendre le chantier de généralisation à partir des explications

**Lot actif 04 · première paire candidate · prêt à commencer.** 10 décembre 2026. [Lot 03 · SS05 clos](lots/03-ss05/BILAN.md) sur les [preuves figées de la série 17][ss], tête de départ `4e4e4ed0`. [Bilan 01 · LOGI](lots/01-logi/BILAN.md) · [Bilan 02 · LP85](lots/02-lp85/BILAN.md).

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

## Travail ouvert · 04 · Une paire candidate, LOGI et LP85

**Les deux décisions dépendent-elles de la même relation observable ?** La phase A est close. Pour SS05, le premier itinéraire calculé après le contact dépend de la disposition relue. La nécessité du contact est établie seulement dans le modèle local étudié. Garder ce résultat en réserve. Aucune comparaison interjeux n’a été engagée au lot 03.

1. Lire la [phase B](README.md), le [bilan LOGI](lots/01-logi/BILAN.md) et le [bilan LP85](lots/02-lp85/BILAN.md). Retenir une seule paire d’épisodes dans les fenêtres de ces deux bilans. Réutiliser les images, tickets et références qu’ils citent, dont la [revue LP85][lp]. Garder les sources figées.
2. Comparer les deux images et les dépendances qui justifient les décisions. Pour chaque épisode, distinguer ce qui était connu avant le geste, l’obligation du plan restant, la mesure, le moment où elle devient disponible et son effet sur le premier choix suivant. Vérifier la différence graphique et relever les différences qui changent le raisonnement. Ne supposer aucun principe commun.
3. **Arrêt** · Consigner dans `lots/04-logi-lp85/BILAN.md` les preuves, les limites et un verdict motivé de correspondance, contraste ou rejet. Si une relation est suffisamment étayée, préparer la fiche 05. Sinon, conserver le contraste ou le rejet et préparer au plus une autre paire pour 04b. Ne traiter ni cette nouvelle paire ni la variation de prémisse dans la même conversation. Actualiser `REPRISE.md`, créer le commit et le pousser sur la branche de travail, vérifier la tête distante et relire les deux documents poussés. Ne modifier ni moteur, ni admissions, ni site.

## Comment garder chaque conversation courte

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, remplacer le bloc « Travail ouvert » et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Le prompt ci-dessus reste réutilisable.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
[ss]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md
