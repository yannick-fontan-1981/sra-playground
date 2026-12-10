# Reprendre le chantier de généralisation à partir des explications

**Lot actif 02 · LP85 · prêt à commencer.** 10 décembre 2026. [Lot 01 · LOGI clos](lots/01-logi/BILAN.md) sur les [preuves](lots/01-logi/PREUVES.md) de la branche vérifiée à `7da4e508`.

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

## Travail ouvert · 02 · LP85 A181–185

**Quelle prévision le retour dément-il, et que peut encore utiliser SIC ?** Vérifier d’abord s’il y a bien contradiction. Dans [LOGI](lots/01-logi/BILAN.md), une autre cible devient préférable alors que la précédente demeure accessible. Ce résultat local ne qualifie aucun transfert.

1. Lire la [phase A](README.md) et le [bilan 01](lots/01-logi/BILAN.md), puis extraire uniquement A181–185 de la [revue native LP85 figée sur `1e48ce6c`][lp]. Partir de l’attente d’A181, retour masqué. Réutiliser les preuves avant d’envisager un rejeu.
2. Séparer but, route, geste, prédiction observable et retour. Localiser le premier écart, les faits encore valides, le premier essai qui départage les possibilités et la reprise éventuelle. Dire à quelle condition l’ancienne route reste défendable. Distinguer *Why*, *Check*, *Observed* et toute proposition humaine.
3. **Arrêt** · Consigner dans `lots/02-lp85/BILAN.md` le verdict étayé ou la preuve précise qui manque, avec les références. Signaler les lacunes de formulation. Garder la comparaison interjeux pour 04. Actualiser cette fiche avec la prochaine unité de la feuille de route, pousser et relire les deux documents sur GitHub. Ne modifier ni moteur, ni admissions, ni site. Ne pas commencer l’unité suivante.

## Comment garder chaque conversation courte

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, remplacer le bloc « Travail ouvert » et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Le prompt ci-dessus reste réutilisable.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
