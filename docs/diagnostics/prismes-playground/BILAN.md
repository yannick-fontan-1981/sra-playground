# Prismes · Résultat publié et décision pour G03

**SIC termine un seul niveau distinct sur six.** [Ouvrir PRSM au L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM#playground) · [PR #326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) · [Source et contrôles](REPRISE.md).

## Mesure du 11 décembre sur la version 385

| Parcours SIC depuis L1 | L1 | L2 | Total | Fin |
| --- | ---: | ---: | ---: | --- |
| [Historique, voyants actifs](trace.json) | 34 + 34 | 36 | 104 | Retour en L1 puis second passage au L2, sans crédit supplémentaire |
| [Site 385, voyants passifs](site-sic.json) | 34 | 460 | **494** | Plafond de temps actif du L2 |
| [Chromium CI, arbre publié](ui-agent-integration.json) | 34 | 555 | 589 | Même limite |
| [Natif CI, arbre publié](sic-integration.json) | 34 | 521 | 555 | Même limite |
| [Chromium CI, avant intégration du lot 1](ui-agent.json) | 34 | 562 | 596 | Même limite |
| [Natif CI, avant intégration du lot 1](sic.json) | 34 | 529 | 563 | Même limite |

Chaque ligne crédite uniquement le L1. Les nombres d’actions varient selon le temps de raisonnement disponible sur chaque machine. Le [protocole](../../../experiments/sic-g03-r04/README.md) garde un moteur, une seule session au fil des niveaux, 600 gestes et 360 secondes actives au plus par niveau. Les temps d’animation et de lecture de l’interface ne sont pas des mesures du temps actif. Les tests au vert attestent la bonne exécution du protocole. Le critère de réussite du jeu exige WIN et six crédits.

**Contrôle manuel en ligne, hors score.** Experimental → PRSM — Prismes sélectionné depuis l’URL de départ. Gauche, droite, réponse de droite puis réponse de gauche. L’action 4 porte le retour Boundary et le jeu passe au L2. Les six clics suivants, dont le premier sur l’ancien point de navigation A70, laissent le jeu au L2, chacun avec zéro pixel modifié. [Relevé manuel](site-manuel.json). Le [parcours manuel complet en CI](ui-manual-integration.json) valide les six tableaux en 4, 4, 4, 4, 5 et 5 clics.

**Solve All sur le site.** Un premier processus de rendu Chrome a cessé de répondre au L1. Son essai incomplet est exclu. Après fermeture du manuel et rechargement intégral de l’onglet distinct de SIC, L1 affiché, trois compteurs à zéro, planification SIC ordinaire, une activation de Solve All. Aucun geste humain entre le départ et l’arrêt. Le compteur affiche un crédit à A45 et toujours un crédit en L2 à A71. À l’arrêt, 494 actions, 494 plans, 0 reprise dans le résumé. L1 terminé, L2 arrêté, 46 prédictions contredites sur L2. Le message exact est `level_active_time_budget`.

## Ce qui départage les hypothèses sur le site

Les 494 lignes du résumé ordinaire ont été lues en mode Full timeline. Les [données du site](site-sic.json) conservent les compteurs, les empreintes des champs affichés, les points visibles des plans et les extraits déterminants. La relecture ne donne pas un journal interne complet. Parmi les 494 lignes, 254 plans indiquent un pixel, 41 lignes n’ont pas de justification structurée disponible. Un point de plan peut désigner une cible ultérieure. Les comptages d’ouvertures ci-après utilisent les **clics exécutés natifs**, séparément.

1. **Réemploi observable.** Les 25 premiers couples Plan et Why de chaque niveau ont la même empreinte, tout comme les coordonnées des plans. Même la justification de A25 est reprise en A59. Le seul renvoi explicite au L1 relevé dans les 460 lignes du L2 est celui de A35 vers A34, à la frontière des tableaux. En A31 et A34, le résumé attribue les deux bons choix du L1 à la taille des formes. La règle de victoire reste ouverte. Le succès du L1 ne démontre donc aucun apprentissage causal de la répétition.
2. **Première décision à examiner, A59.** Le plateau de décision montre un repère blanc sur le lecteur de gauche. Le lecteur droit est choisi par départage dans l’ordre des tests. Le candidat cité à égalité est une autre commande en (5,52), pas le lecteur gauche. Le test de l’entrée visuellement accentuée est marqué *Skipped*. La trace appuie d’abord un diagnostic sur le choix de l’expérience. Elle ne prouve pas que la signification du repère a été comprise puis oubliée.
3. **Consommation après A123.** Le résumé cite A56 et distingue deux effets de la même commande selon sa préparation. La grille affichée pour A124 montre bien les deux réponses. SIC préfère le premier de deux contrôles ex æquo, la vitesse devant un voyant. Le clic A131 vise la remise à zéro. La dernière explication A494 cite encore A56. Il y a des retours conservés et des comparaisons. La disponibilité du fait « quel côté est déjà connu » demeure indéterminée. Le texte *Prewritten explanation* est un rendu des décisions enregistrées, sans accès à toute la mémoire de travail.

## Recoupement avec les traces natives

Sur le code intégré, les 555 gestes et retours du [reçu natif](sic-integration.json) sont exactement le préfixe du premier reçu à voyants passifs, empreintes d’images comprises. **18 ouvertures, 41 gestes pendant ces ouvertures, aucune réponse sélectionnée** sur L2. Les 39 clics aux emplacements des réponses arrivent tous à l’état fermé. On dénombre 65 clics dans la zone de reprise, sans commande reset du protocole. Le détail des 19 ouvertures ci-dessous concerne la trace plus longue de 563 actions.

## Ce que le retrait de la navigation permet d’observer

Les 69 premiers retours coïncident dans les deux traces natives sur les colonnes conservées (niveau, geste, nombre d’images, variation de pixels, crédit). En A70, le clic en (12, 3) modifiait 237 pixels et ramenait au L1. À présent il compte comme une action, conserve l’image et laisse le L2 en place. L’ancienne commande Solve All avait commencé sa deuxième séquence au L2 avec un crédit et l’avait terminée au même niveau, avec le même crédit après une seconde résolution de L1. Cela explique la fin à 104 actions. La correction permet de poursuivre L2. Elle intervient après l’occasion de décision A59.

## Vérifier la décision de lecture sans modifier SIC

Les numéros d’action commencent à un. Les coordonnées du diagnostic commencent à zéro. L’interface ajoute un à chaque coordonnée. A1–A21 et A35–A55 laissent l’image intacte. Le [contrôle hors agent](replay.mjs) ne change qu’un clic après chaque préfixe payé.

| Décision | Première lecture | Répéter à gauche | Changer à droite | Choix de SIC |
| --- | --- | --- | --- | --- |
| L1, A25 | Gauche lit le côté gauche à A22 | Réponses fermées | Ouverture | Droite |
| L2, A59 | Gauche lit le côté droit à A56 | Ouverture | Réponses fermées | Droite |

Aucun crédit ajouté pour ces essais. Les lectures de gauche A112 et A123 ouvrent enfin les réponses en L2. Deux tentatives A113 et A118 visaient une réponse encore fermée. Entre A124 et A130, les gestes natifs visent vitesse, voyant, aide et relecture. A131 efface la possibilité de répondre. Sur le parcours de 563 actions, on compte 19 ouvertures, 42 gestes dans ces fenêtres et zéro réponse active sélectionnée. Les 19 fermetures suivent un clic dans la zone de reprise. Il y a 66 clics dans cette zone en tout. Ces chiffres ne sont pas extrapolés aux 494 actions en ligne.

## Un seul essai pour G03

Conserver [R04 au degré 0](https://github.com/yannick-fontan-1981/sra-playground/blob/306768839bb5ee96c50e92729299c2e76e177173/docs/diagnostics/sic-generalisation/G03/README.md). PRSM est une édition humaine publique avec indices et lectures libres. Elle ne fait pas partie de la réserve. Aucun programme EBG n’a été ajouté ni retiré.

**Une paire à géométrie constante.** Depuis L1, à coût égal, permuter seulement la relation révélée par un étalonnage visuel antérieur. Un lecteur redonne la mesure connue, l’autre révèle celle qui manque. Au choix, imposer le même paquet public, les mêmes fils, le même côté connu et aucun indice distinctif. Prédire avant essai « répéter » dans un cas et « changer » dans l’autre. Un témoin qui suit uniquement le fil donne la même réponse aux deux. Observer, sans alimenter le décideur, le fait encodé au retour d’étalonnage, sa disponibilité avant décision, le premier geste et l’usage de la réponse.

Une absence d’encodage observable oriente vers la lecture si la mesure est complète. Un fait acquis puis indisponible oriente vers la conservation ou le rappel. S’il reste disponible dans les deux histoires et que le choix reste identique, examiner la priorité dans le choix de l’expérience. **Je réviserais ce dernier diagnostic si le choix s’inversait dans le bon sens et ouvrait les deux réponses dans les deux histoires, suivies de la même absence de sélection.** Il faudrait alors examiner d’abord comment l’ouverture déclenche une réponse. Sans visibilité sur le fait acquis, conserver l’incertitude.

[Diagnostic G03 et second comptage indépendant](https://github.com/yannick-fontan-1981/sra-playground/blob/306768839bb5ee96c50e92729299c2e76e177173/docs/diagnostics/sic-generalisation/G03/PRSM.md). Pour vérifier les relevés avec Node 24, lancer `node docs/diagnostics/prismes-playground/verifier-site.mjs` puis `node docs/diagnostics/prismes-playground/replay-passif.mjs` depuis la racine de la branche de suivi. Le second script importe uniquement le jeu et le contrôle historique. Il vérifie notamment les 563 empreintes d’image finale tronquées, le crédit et les changements de pixels. Le [manuel Chromium](ui-manual.json) et le [résumé Chromium](ui-agent.json) proviennent du run 48864740993.
