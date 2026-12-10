# SK48 — le geste au prochain contact, 24cb2043

**4,0/5 sur les compositions natives de `24cb204382dd0c488c9b8b882632b2e168dcea8f`.** Rejeu depuis le niveau 1 : 8 niveaux, 348 actions, trace et 27 préfixes strictement identiques à F. Typage et 295 tests réussis. [Reçu de la série 14](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389/job/149012998133) · [Manifeste et huit fichiers de niveau](sk48-actions-review-24cb2043.json) · [Revue précédente](sk48-review-65c45cd3.md) · [Barème](../sic-choice-rationale-109/explainability-rubric.md).

## Les gestes à ouvrir dans Playground

**L6 A172 Down, puis A173–174.** Pourquoi la pointe vise-t-elle deux fois (38, 41) ? L’hérité disait « The route will withdraw the vertical support to row 41, column 38 ». À 65c, « The endpoint of the vertical support at pixel (38, 5) should reach pixel (38, 41) at the next contact. » perdait le retrait. À 24cb : « Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41) at the next contact. » Dès la décision A172, le chemin retenu projette Down jusqu’à la ligne 41, une extension jusqu’à 47 puis Up vers 41. La pièce visée est en (38, 41) au contact, deux commandes après le geste courant. Le Check de A172 reste limité à ce geste.

**Preuve avant retour :** dans l’événement exécuté de A172, `availableDecision.proposal.crossed.path`, pas courant 5, futur contact 7, base verticale sur la ligne interne 5, portée 7→6 entre les pas 6 et 7. La commande du pas 7 est ACTION1. Origine (5, 2), pas de grille 6, axe 1. Le champ `display.later.motion.before` décrit la pose juste avant ce futur contact ; `display.later.support` et `landing` donnent sa cible et la première arrivée. La preuve figurant au dossier est le plan disponible avant la commande, jamais l’état effectivement obtenu plus tard.

- **L4 A102 Left, puis A105 Up** : « Check that the measured arrangement stays in place » était remplacé par quatre positions précises mais sans invariant explicite. « Check whether the pieces stay in place. » revient avant les quatre contrôles de couleur et position. Les quatre boîtes projetées restent égales à A102 tandis que la pointe recule. À A105, la bleue monte en (26, 15) : aucune affirmation d’immobilité. Vérifier aussi A112 et A124 pour les deux ordres de guides.
- **L6 A159 Right** : le geste actuel étend l’horizontale ; six commandes plus tard, Down prépare l’extension verticale (38, 23)→(38, 29), avec une pièce projetée en (38, 35). Les deux horizons restent distincts.
- **L7 A249 Down et A261 Up → A262 clic** : un bilan apparent d’allongement cacherait le retrait du dernier pas. À A261 la future rétraction horizontale (50, 23)→(44, 23) est seulement envisagée. Le [retour contraire](sk48-65c45cd3-visuals/SK48-A161-261.png) montre la pointe verticale remontée sans les cubes. A262 cite cette limite : la suite envisagée à A261 n’a pas à être présentée comme réalisée.
- **L8 A310–313** : « Left should shift the vertical support from pixel (38, 5) to pixel (32, 5) at the next contact. » Le départ intermédiaire explique pourquoi un support actuellement en colonne 32 doit y revenir. [A311 et A312](sk48-65c45cd3-visuals/SK48-A311-337.png) distinguent le déplacement de la base et l’allongement de la pointe. A322 ne prouve pas une nouvelle transformation de rail.
- **L8 A343, A347–348** : à A343 le retrait horizontal part de (50, 29) vers (44, 29), après une extension. À A347, le retrait courant prépare Up. La [fin](sk48-65c45cd3-visuals/SK48-A345-348.png) montre les trois arrivées physiques ; la victoire officielle ne suffit pas à nommer les deux ordres.

## Vérification et décisions

Les 137 Why changés sont relus en ordre, comparés au même geste hérité et au texte 65c. Cinquante extensions, 39 retraits et 48 translations reprennent désormais l’opération, le support, la commande, la position de départ, l’arrivée et l’horizon. Pour les 48 translations, la base change et la pointe reste identifiée séparément. Pour les 89 autres, c’est la pointe qui change de portée. Contrôle dans chacun des 137 événements de décision : pas non sélectif du premier contact projeté déplaçant des pièces, pose immédiatement antérieure, géométrie, commande et première arrivée. Les 13 Checks d’immobilité ont pour témoins les quatre boîtes inchangées du trajet sélectionné ; les 14 contrôles mobiles conservent leurs quatre cibles sans assertion d’immobilité. Le JSON par niveau conserve ces 164 extraits de preuve, index de chemin et empreinte du bon événement.

Aucun autre champ de texte n’a changé. Les 894 formulations identiques gardent les verdicts précédents, dont les 348 Observed et chacune de leurs 1 025 alternatives exclusives. Les images publiques, animations, preuves retenues et résultats sont identiques action par action : reprise des 39 comparaisons visuelles et 86 frames déjà inspectées, sans nouvelle lecture revendiquée. Le seul Observed favorable demeure A92.

| Verdict éditorial | Why | Check | Observed |
|---|---:|---:|---:|
| Proposition de blanc | 332 | 338 | 1 |
| Conserver l’hérité en orange | 16 | 10 | 347 |

Aucun triplet favorable. Aucun changement du registre commun. Les Why orange sont A14–19 (ancien retour non numéroté), A52–53 (transport et reprise), A68 (pièce relâchée), A92–98 (essais et passage aux guides). Les Check orange sont A1–4 (syntaxe), A52 et A93–97 (attente absente).

## Note circonscrite et reprise

Clarté **3,5** : geste préparé et immobilité deviennent explicites, mais les suites de coordonnées restent longues. Fidélité **4,5** : poses, commandes et quatre boîtes reliées aux projections préalables, limites résiduelles des familles communes. Continuité **3** : les chaînages de contact sont explicites, mais les résultats génériques et les transitions A53/A98 laissent parfois le lecteur reconstruire la cause. Preuves **4** : cadres corrigés conservés et plans vérifiables ; A52 reste étroit, A97 sans paire. Couverture **4,9** : 171/173 moments mécaniques pour 165 variantes, plus 9/11 humains sans doublons, soit 180/184. Présence, pas qualification. F et les notes des sources précédentes ne sont pas recalculés.

**Prochaine action commune :** reprendre A12→13 et A261→262 en premier. Tester que le résultat distingue l’effet physique acquis de la contradiction de l’attente, puis que le choix suivant cite ce même témoin. Refuser un simple compte de pixels ou un verdict générique. Conserver les contrôles de A52–53, A92–98, A322 et A348 du [dossier précédent](sk48-review-65c45cd3.md). Aucun changement de grammaire commune, de stratégie, d’admission ou de publication ici.
