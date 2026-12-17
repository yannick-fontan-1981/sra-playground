# Reprendre GSA après B133

Sur [feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models), base vérifiée [B130](B130.md) à `bba7c216e5e97b12d205b8139ca04633d69e4d13`. Le commit de documentation et du [reçu](frontieres-resultats.json) suit ceux-ci. Toujours vérifier la dernière tête distante.

| Chantier | SHA du code | Résultat |
|---|---|---|
| G02 | `6029a47071cfa5b565dd4bbffb0c3f4601df42e5` | Codes 0 à 31, nom de colonne isolé validé. 6 811 cas du juge et 6 732 + 9 cas E07. Les appels supplémentaires ne sont pas comptés comme cas. |
| [B131](B131.md) | `e7a26663da98a40dd6ffccac21c2a96ded362beb` | Q02, 689 matrices, 362 reliquats bloqués. Cas vides séparés, B73 intact. |
| [B132](B132.md) | `2a7c4c4c71e317b9ac5a8c4e3326a906bcaaf95b` | L03, preuve paramétrique sur Horn défini puis 2 711 contrôles sémantiques. |
| [B133](B133.md) | `fddd4be19b14ef4b1a360b0bf1853c9724221699` | GI03, vingt projections insuffisantes explicitement délimitées. Projection commune du préfixe comparée à SIC. |

## Bilan strict

443 capacités, 47 traductions historiques, 396 contrats intégraux ouverts, 31 groupes, 69 profils. Aucune promotion. Les 46 GI01 et les 20 GI03 restent ouvertes. Les six fragments conditionnels de B130 sont conservés. Q02 est étendu sur son domaine binaire. L03 ajoute un septième fragment de domaine GI01. La projection partagée A05/D01 constitue un résultat séparé sur GI03.

Le zéro de promotion traduit la politique de preuve. Il ne mesure ni les tests réussis ni une distance à la minimalité. Aucune nécessité absolue de E07 n’est démontrée. [La matrice](gi01-matrice.json) distingue les comptes historiques et les compléments. Les empreintes de `domaine-resultats.json` sont celles du code à B130. Le libellé des cas G02 a été rectifié. Pour les contrôles courants, voir le [reçu B133](frontieres-resultats.json) et le [sommaire](README.md).

Les contraintes conjointes de Q02 restent ouvertes. L03 n’établit ni la vérité des hypothèses ni la croissance de l’abduction avec interdictions. X07 reste hors GI01-MIN. Un budget interrompu ne prouve aucune impossibilité. Aucun changement du joueur, de main ou du site dans ces lots.

## Estimation et prompt autonome à copier

Trois lots sont proposés pour décider jusqu’où la même construction de complétude se réutilise. Réévaluer après chaque preuve. Les bancs ne donnent pas d’échéance fiable pour les 396 contrats.

```text
Reprends réellement yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie git ls-remote, les AGENTS.md applicables, la dernière tête et les numéros libres.
Préserve les modifications étrangères. Dernier code B133 connu avant le bilan
fddd4be19b14ef4b1a360b0bf1853c9724221699. Lis le commit documentaire suivant.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, B133.md, prefixe.mjs, controle-gi03.mjs et frontieres-resultats.json.
Priorité à la base génératrice minimale des 443 capacités. 47 traductions historiques,
396 contrats ouverts, 31 groupes, 69 profils. Aucune promotion B131 à B133.
Réutilise strates.mjs, le filtre de préfixe et les lecteurs SIC comme juges.

B134. Formalise puis construis en E07 un certificat de complétude de fenêtre pour I02.
Distingue présence, absence certifiée et inconnu. Sépare date du fait et disponibilité.
Couvre trous, doublons, retour illisible, fenêtre vide et changement de futur.
B135. Essaie la même construction sur E16-10 avec sources déclarées, marqueurs de clôture,
séquences, réception tardive et désordre. Prouve quand un marqueur ne suffit pas.
B136. Teste sa réutilisation pour les facteurs manquants de D03. Précise ce qui permet
de comparer deux traces et ce que la seule complétude temporelle ne garantit pas.
Si les numéros sont occupés, adapte-les. Fais le bilan et ajuste après chaque lot.
Pour chaque fragment, entrées, sorties, construction, générateurs, preuve générale,
terminaison, coûts, contre-exemple, juge indépendant et limites. Aucun verdict caché
dans le prétraitement ou le décodeur. Aucune impossibilité déduite d’une interruption.
Ne pas envoyer X07 ou une abduction non monotone à GI01-MIN.
Aucun changement du joueur, campagne de jeux, fusion sur main ou déploiement.
Commits ciblés et poussée sur feat/gsa-world-models, SHA distants vérifiés.
Si bloqué, fournis un patch applicable. Termine par compteurs stricts, liens permanents,
estimation révisée et prompt autonome. Économise les tokens.
```
