# Reprendre le chantier de généralisation à partir des explications

**Lot actif 03 · SS05 · prêt à commencer.** 10 décembre 2026. [Lot 02 · LP85 clos](lots/02-lp85/BILAN.md) sur les [preuves natives figées][lp], branche vérifiée au départ à `d50660a1`. [Bilan 01 · LOGI](lots/01-logi/BILAN.md).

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

## Travail ouvert · 03 · SS05 A139–140

**Que savait SIC de l’effet avant le contact, et que peut-il calculer seulement après le retour ?** Dans [LP85](lots/02-lp85/BILAN.md), une prévision réfutée conduit à mesurer d’autres commandes. La nécessité d’un contact dont l’effet est encore inconnu reste à établir. Garder le lot 03 pour traiter cette question. Réserver la comparaison interjeux au lot 04.

1. Lire la [phase A](README.md) et la partie SS05 de la [série 17 figée sur `1e48ce6c`][ss]. Extraire uniquement A139–140 et leurs preuves associées. Commencer par la décision d’A139, retour masqué. Réutiliser les reçus et paquets avant d’envisager un rejeu.
2. Séparer but, état antérieur, accès au contact, effet attendu ou inconnu, retour et première route calculable. Repérer le fait réellement utilisé à A140. Chercher ce qui permettrait de conclure que le contact était nécessaire ou de laisser cette nécessité ouverte. Relire *Why*, *Check* et *Observed* séparément et identifier toute proposition humaine.
3. **Arrêt** · Consigner dans `lots/03-ss05/BILAN.md` le verdict, ses références, les lacunes d’anglais et la preuve précise qui manque le cas échéant. Actualiser cette fiche pour l’unité suivante. Créer le commit, pousser sur la branche de travail, vérifier la tête distante et relire les deux documents poussés. Ne modifier ni moteur, ni admissions, ni site. Ne pas commencer le lot 04.

## Comment garder chaque conversation courte

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, remplacer le bloc « Travail ouvert » et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Le prompt ci-dessus reste réutilisable.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
[ss]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md
