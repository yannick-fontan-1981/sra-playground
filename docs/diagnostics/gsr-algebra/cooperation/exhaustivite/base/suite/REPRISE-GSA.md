# Reprendre GSA après B136

Sur [feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models), base des nouveaux lots à `4bb8de71314bb58d3f46ead672223cceb7c2b823`. Le commit de documentation et du [reçu B136](couverture-resultats.json) suit ceux-ci. Toujours vérifier la dernière tête distante.

| Chantier | SHA du code | Résultat |
|---|---|---|
| G02 | `6029a47071cfa5b565dd4bbffb0c3f4601df42e5` | Codes 0 à 31, nom de colonne isolé validé. 6 811 cas du juge et 6 732 + 9 cas E07. Les appels supplémentaires ne sont pas comptés comme cas. |
| [B131](B131.md) | `e7a26663da98a40dd6ffccac21c2a96ded362beb` | Q02, 689 matrices, 362 reliquats bloqués. Cas vides séparés, B73 intact. |
| [B132](B132.md) | `2a7c4c4c71e317b9ac5a8c4e3326a906bcaaf95b` | L03, preuve paramétrique sur Horn défini puis 2 711 contrôles sémantiques. |
| [B133](B133.md) | `fddd4be19b14ef4b1a360b0bf1853c9724221699` | GI03, vingt projections insuffisantes explicitement délimitées. Projection commune du préfixe comparée à SIC. |
| [B134](B134.md) | `62e7102bb3a100a03238c8fb31220a4086c7ce6c` | I02, présence, absence et inconnu. 3 840 fenêtres. |
| [B135](B135.md) | `b808d482d4b44b4e0c21ca4f1aedc43a91a9adb6` | E16-10, deux plis imbriqués. 1 030 configurations. |
| [B136](B136.md) | `15346362e62282a8517c986afc49ebbf60671493` | D03, schéma de facteurs et résultat séparé. 729 paires. |

## Bilan strict

443 capacités, 47 traductions historiques, 396 contrats intégraux ouverts, 31 groupes, 69 profils. Aucune promotion. Les 46 GI01 et les 20 GI03 restent ouvertes. Les six fragments conditionnels de B130 sont conservés. Q02 est étendu sur son domaine binaire. L03 ajoute un septième fragment de domaine GI01. La projection partagée A05/D01 constitue un résultat séparé sur GI03.

Le zéro de promotion traduit la politique de preuve. Il ne mesure ni les tests réussis ni une distance à la minimalité. Aucune nécessité absolue de E07 n’est démontrée. [La matrice](gi01-matrice.json) distingue les comptes historiques et les compléments. Les empreintes de `domaine-resultats.json` sont celles du code à B130. Le libellé des cas G02 a été rectifié. Pour les contrôles, voir les reçus [B133](frontieres-resultats.json), [B136](couverture-resultats.json) et le [sommaire](README.md).

Les contraintes conjointes de Q02 restent ouvertes. L03 n’établit ni la vérité des hypothèses ni la croissance de l’abduction avec interdictions. X07 reste hors GI01-MIN. Un budget interrompu ne prouve aucune impossibilité. Aucun changement du joueur, de main ou du site dans ces lots.

## Priorité et transmission

Les trois nouveaux fragments réutilisent [le même pli](couverture.mjs). Pour des faits épars et des positions fournies, E07 suffit aux preuves positives, à la réfutation et à la couverture. Produire en plus le fait Unknown lorsque les deux verdicts manquent exige une opération non monotone dans la convention B103. C suffit sur la photographie close des preuves. Cela ne rend pas C nécessaire pour tout encodage. Le compilateur, la fourniture des positions et les limites d’observation font partie du bilan.

[Estimation et méthode de calibration](ETA.md). Trois prompts de calibration proposés, le premier ci-dessous. Depuis B130, deux demandes de chantier suivies et zéro promotion intégrale. Les 5 599 cas des trois nouveaux bancs ne représentent pas des contrats fermés.

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md, préserve les travaux étrangers.
Dernier code B136 avant bilan 15346362e62282a8517c986afc49ebbf60671493.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md et B134.md à B136.md.
Priorité aux preuves générales et à un ETA mesurable en prompts pour les 443.
443 capacités, 47 traductions historiques, 396 contrats ouverts, 31 groupes, 69 profils.
B137 à B139 si libres. Premier prompt de calibration.
B137. Fixe le vocabulaire de comparaison et les obligations intégrales de I02, E16-10
et D03 depuis les textes sources, sans réduire la cible aux programmes déjà écrits.
B138. Cherche une preuve uniforme de couverture intégrale. Traite notamment le choix
de la fenêtre, la validité des marqueurs et la recherche de paires au-delà du test
d’une paire fournie. Réutilise les programmes, confronte les sorties à des juges indépendants.
B139. Audite nécessité et suffisance à représentation constante. Ferme seulement
les contrats intégralement justifiés. Documente le premier obstacle de chaque autre fiche.
Actualise suivi-prompts.json une seule fois pour cette demande même si zéro promotion.
Lance node eta.mjs, consolide les résultats, distingue scénarios et ETA réel.
Prépare ensuite la calibration GI02 puis GA01. Pas de joueur, campagne de jeux,
fusion sur main ou site. Commits ciblés, poussée sur feat/gsa-world-models et SHA
distants vérifiés. Si bloqué, fournis un patch applicable. Termine par bilan strict,
liens permanents, estimation et prompt autonome. Économise les tokens.
```
