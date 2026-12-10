# Reprendre le chantier de généralisation à partir des explications

**Lot actif 01 · LOGI · prêt à commencer.** Mise à jour du 10 décembre 2026. Le travail de préparation est poussé au [commit d3fb0cc7](https://github.com/yannick-fontan-1981/sra-playground/commit/d3fb0cc737a67ec330ffb5e8294b4629e8f6dd59). Le bilan comparatif reste à écrire.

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

## Travail ouvert · 01

**Pourquoi SIC continue-t-il vers 22 au niveau 4, puis change-t-il de cible en cours de plan au niveau 5 ?** Ouvrir [la fiche du lot 01](lots/01-logi/LOT.md), puis [ses preuves](lots/01-logi/PREUVES.md). La [feuille de route](README.md) sert à choisir la suite. Les anciens rapports restent disponibles pour une question précise.

- **Périmètre** · LOGI A14–16 et A20–21. Lire en premier les cinq extraits de `donnees.json` indiqués par `selection`. Comparer ce que l’agent savait avant le geste et ce qu’il apprend après.
- **Déjà vérifié** · cinq choix de L5 reproduits. À A21, huit combinaisons de filtrage, mêmes 27 options. Le premier filtre peut dégrader l’ancienne cible et les deux autres peuvent améliorer la nouvelle. La preuve est locale. Aucun transfert qualifié.
- **À produire** · `lots/01-logi/BILAN.md` avec les deux séquences, les conditions de la décision, deux lectures anglaises et une prédiction réfutable. Conserver les inconnues. Laisser inchangés moteur, admissions et site.
- **Suite envisagée** · 02, [LP85 A181–185][lp]. Tester la différence entre une route encore possible mais moins intéressante et une route dont une prévision est contredite. Aucune paire n’est acquise.

## Comment garder chaque conversation courte

1. **Une seule unité.** Relever le SHA distant et les sources du lot. Lire la fiche active et les extraits utiles. Ne réouvrir un ancien run que pour une preuve manquante. Les sources figées restent la référence du test si main avance.
2. **Sauvegarder dès le premier résultat utile.** Pousser le travail cohérent sur la branche concernée. Les dossiers documentaires restent sur `docs/sic-generalisation-composition-20261209`. Pour un futur changement de moteur ou de jeu, partir du main vérifié dans une branche dédiée et en inscrire la référence ici.
3. **Si l’étape grandit**, garder le même numéro avec un suffixe a, b ou c. Avant de changer de jeu, d’hypothèse ou de campagne, enregistrer ce qui est établi, le dernier point vérifié et la première question restante. Un résultat négatif documenté peut clore l’étape.
4. **À la remise**, remplacer le bloc « Travail ouvert » et le statut en tête de ce fichier par une seule fiche de reprise courte. Conserver dans le dossier du lot le bilan, les versions et les liens vers les preuves. Si une campagne continue, inscrire le run, le SHA et le contrôle restant. Préciser la prochaine action, les fichiers à lire et le critère d’arrêt. Le prompt ci-dessus reste réutilisable.
5. **Relire sur GitHub** la tête distante, le bilan et la reprise après le push. En cas de nouvelle tête, préserver les contributions existantes. Rapporter le SHA vérifié et les limites. Ne pas lancer le lot suivant dans la même conversation.

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
