# RS-08S · Transmettre une possibilité créée pendant l’exploration

[Protocole préalable](PROTOCOLE.md) · [Opération P06](../../../../src/sic/inner-voice-created-access.ts) · [Retraits et tickets](contrastes.json) · [Mesures par niveau](resultat.json)

**P06 est le huitième calcul partagé sur 32.** Après une commande, le moteur compare les rôles disponibles et conserve un rôle nouvellement utilisable si la différence est unique. Le lecteur suivant doit retrouver ce rôle, les deux observations et l’action préparatoire. C09 demande quelle interaction peut devenir utile, C24 vérifie la présence des deux sources. Une cause physique exclusive reste à démontrer.

## UPST · Une rencontre devient envisageable

| Geste du L1 | Observation | Relecture en retirant uniquement la mesure du geste |
|---|---|---|
| 15 | Le changement rend lisibles la consommation et le compteur. | Le lecteur ne propose plus le clic 18. |
| 16 | Le clic a un effet local. L’image qui suit sert de point de comparaison au geste 17. | Le clic 18 reste proposé quand on conserve l’entrée du 17. |
| 17 | Un participant comparable à la référence apparaît dans une autre région. | Le lecteur ne propose plus le clic 18. |
| 18 | Une seule fermeture compatible relie les deux régions disjointes. Le moteur clique en (52,31) et obtient le crédit. | Retirer C09, C24 ou C26 séparément fait taire ce lecteur. |

Retirer l’enregistrement d’une transition tout en conservant les observations suivantes ne simule pas une partie où le joueur saute un geste. En particulier, la commande 16 intervient dans le choix de la 17 en [08R](../rs08r/README.md).

La sélection locale du passage a été remplacée par un contrôle des liens entre deux régions, avec une question de déblocage C26. Le ticket exécuté au geste 18 cite les retours des gestes 15, 16 et 17. Le lecteur antérieur fait le même choix avec deux références. Les six niveaux depuis L1 conservent les mêmes commandes et empreintes de retour qu’en 06M, en 18, 4, 11, 7, 14 et 17 gestes. Le coût reste de 71 gestes.

## SS15 · Utiliser le contrôle de l’acteur sélectionné

La charge projetée au geste 46 occupe un appui. La porte reste fermée. Au 47, le changement de contrôle rend une mesure disponible avec l’autre acteur. Au 48, la première divergence remplace le retour immédiat à l’acteur précédent par une vérification de direction. Le lecteur reprend ensuite la même opération aux gestes 50, 52 et 54. Les quatre retours changent l’image. Trois déplacent l’acteur, celui du 52 laisse sa position inchangée.

Le retrait d’une observation, du producteur, du rôle, de C09 ou de C24 rétablit la réponse locale du lecteur antérieur. Sur les trois premières scènes il sélectionne un autre acteur et sur la quatrième il ne propose rien. Seule la première divergence est comparée au parcours autonome antérieur sur la même image. Le témoin direct disposant du même changement de contrôle choisit les quatre mêmes commandes que le moteur commun.

| Mesure au L4 | 08R | 08S |
|---|---:|---:|
| Gestes avant arrêt sans crédit | 240 | 240 |
| Gestes en continuation | 40 | 41 |
| Répétitions du couple image et commande | 44 | 43 |
| Vérifications de contrôle pour la couverture | 71 | 71 |
| Paires consécutives de ces vérifications qui rétablissent l’image initiale | 36 | 33 |

Les paires peuvent se recouvrir. Le rétablissement de l’image ne garantit pas que toute la mémoire soit identique. Les trois premiers niveaux conservent les mêmes tickets et les mêmes retours en 45, 31 et 68 gestes. Aucun crédit supplémentaire.

### Suite à mesurer

Le lecteur de couverture recherche entre autres deux pièces au même motif annulaire. Sur les 70 images disponibles à la décision suivante, 58 n’offrent aucune paire de ce type, dont 54 après acquisition des quatre directions. Ce relevé après sélection ne mesure pas le nombre de clics évitables. Vérifier la condition sur l’image **avant** le choix et distinguer une sélection utile à une autre stratégie d’une tentative d’apprentissage sans issue.

## Vérifications et limites

Le panel conserve neuf crédits en 455 gestes. La mutualisation réduit la duplication du raisonnement sur l’usage d’un nouveau rôle. Les lecteurs spécialisés mesurent toujours les sujets, les pièces et les conditions physiques. Aucun avantage sur une règle directe aussi informée n’est établi.

Les parcours natifs ont été exécutés à 0992723b avec un travailleur par jeu. Deux tests de reprise entre lecteurs sur 167 ont révélé une exigence excessive d’identité des observations. Le correctif accepte une nouvelle lecture si le participant est retrouvé sans ambiguïté et si la source de l’effet concorde. Les deux variantes natives de laboratoire et les autres contrôles de compartiments ont été rejoués avec les trois tests ajoutés, soit 42 réussites sur 42. Les 170 tests distincts sont ainsi couverts. Les comparaisons locales finales reprennent les tickets des deux parcours immédiats. Le cas différé corrigé ne s’y présente pas. Typage réussi et contrôle de continuité sur les archives de 182 niveaux de 28 jeux. Aucune campagne globale relancée.

### Reproduction

Depuis la racine, reprendre [l’observateur](observe.mjs) avec le banc chronologique SIC actif pour les six niveaux d’UPST et le banc de 08R pour les quatre niveaux de SS15. Conserver les reçus dans `.sic-iv08/08S/start` avec `RS_PROGRESS` égal au chemin de UPST.jsonl ou SS15.actions. [contrast.mjs](contrast.mjs) puis [verify.mjs](verify.mjs) prennent `.sic-iv08` comme argument. Ils relisent les observations locales, le lecteur antérieur dans Git à 02ade8a3 et les témoins historiques 06M et 08R. Les mesures condensées sont versionnées.
