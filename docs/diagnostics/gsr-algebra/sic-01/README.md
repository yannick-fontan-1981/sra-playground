# SIC et GSA sur les jeux incomplets

## Résultat du 15 décembre 2026

**0 niveau gagné.** Le score est identique sur les 17 jeux, avec 29 niveaux crédités sur 136 dans chaque série. Les parcours des niveaux déjà réussis sont identiques. Les [121 gestes de GSA](interventions.csv) sont vérifiés dans les tickets natifs de 15 jeux. Pour SS15, SIC termine avant toute intervention. Pour SS19, aucune cible lisible ne déclenche de geste GSA.

| Jeu | Titre | SIC | SIC avec GSA | Gestes GSA |
|---|---|---:|---:|---:|
| HDL2 | Handle Labyrinth | 7/8 | 7/8 | 2 |
| HDL3 | Handle Interlock | 3/8 | 3/8 | 13 |
| HDLE | Handle | 5/8 | 5/8 | 24 |
| SS12 | La Colonne en Marche | 0/8 | 0/8 | 10 |
| SS13 | L’Ancre Verte | 5/8 | 5/8 | 5 |
| SS14 | La Traction Harmonique | 1/8 | 1/8 | 5 |
| SS15 | Les Accords Transposés | 8/8 | 8/8 | 0 |
| SS16 | Les Ponts Engloutis | 0/8 | 0/8 | 4 |
| SS17 | La Forteresse Rose | 0/8 | 0/8 | 4 |
| SS18 | La Galerie Résonante | 0/8 | 0/8 | 30 |
| SS19 | Les Gardiens Noirs | 0/8 | 0/8 | 0 |
| SS20 | Le Relais des Îles | 0/8 | 0/8 | 4 |
| SS21 | Les Quatre Destinations | 0/8 | 0/8 | 4 |
| SS22 | Les Cortèges Mécaniques | 0/8 | 0/8 | 4 |
| SS23 | Les Chambres de Résonance | 0/8 | 0/8 | 4 |
| SS24 | Les Voies de Traverse | 0/8 | 0/8 | 4 |
| SS25 | Les Derniers Équilibres | 0/8 | 0/8 | 4 |

SS15 a aussi été rejoué dans le lecteur local au niveau 1, onglet Agent, mode SIC, bouton Solve All. L'[écran final](SS15.png) affiche WIN, 8 niveaux et 661 gestes. Les traces natives donnent 45, 31, 68, 155, 53, 58, 122 et 129 gestes par niveau. Le code du lecteur et du moteur est identique à celui de `35b193ad9`. La variante diagnostique n'est pas intégrée au site.

### Lecture des échecs

- Sur 121 gestes, 67 servent à mesurer les commandes. Sur les autres, 46 retours confirment la prévision locale, 7 la contredisent et 1 reste indéterminé. Seuls HDL3, HDLE et SS18 vont au-delà des mesures initiales. Sur onze jeux le planificateur ne trouve aucun chemin après les mesures. Sur HDL2 le lecteur perd la scène au deuxième geste.
- Sur SS18 au niveau 1, les gestes 7 à 11 confirment cinq poussées. Au geste 12 la position de l'acteur est juste mais la condition sur l'objet échoue. Un repère est atteint au geste 16. Une autre pièce est sélectionnée au geste 17. La dernière série alterne entre deux cases. Le jeu ne crédite aucun niveau.
- La prochaine expérience utile sur SS18 serait de comparer les effets d'un même contact selon la pièce et de suivre distinctement l'objet et sa destination. Une nouvelle prévision ne doit compter comme progrès que si le jeu confirme le franchissement du niveau.

### Durée et contrôles

Les 34 parcours retenus totalisent 10 946 gestes, 33 min 32 s entre le premier départ et le dernier arrêt, 2 h 44 min 38 s cumulées et un pic de 7 parties natives simultanées. Le contrôle complémentaire de HDL3 s'est terminé environ 17 s après le dernier arrêt. Les essais interrompus, le contrôle complémentaire et le navigateur sont hors de ces totaux.

HDL2 atteint la limite de temps au niveau 8 après 66 et 75 gestes. SS21 atteint cette limite après 212 gestes en A et le plafond de 240 gestes en B. Sur HDL3, B s'arrête au bout de 51 gestes au niveau 4 contre 80 en A. Une seconde mesure de B, avec moins de charge, utilise les 80 gestes et confirme 3/8 avec les mêmes 13 interventions et le même préfixe jusqu'au niveau 3. Empreinte complète de ce contrôle `5f24854b6357f934e3f4fe3907f9be4581400d2bc77e0de9c44cb2c897e101d9`.

Deux démarrages de B sur SS12 et HDL3 ont été exclus après une erreur de sérialisation corrigée dans le banc. Un essai HDL2 interrompu avant activation a été exclu. Les trois parties ont été reprises depuis le niveau 1.

La compilation TypeScript, les 224 tests ciblés et les 3 tests du banc passent. Le contrôle général `test:sic-continuity` avec `SIC_REUSE_ONLY=1` s'arrête faute de preuve compatible pour WA30. Ces résultats ne certifient pas la continuité de tout le catalogue.

## Périmètre

Version du moteur [35b193ad9](https://github.com/yannick-fontan-1981/sra-playground/commit/35b193ad9efae49ad2121de7f3195868f2561194). Le [catalogue](../../../../src/games/playground-catalog.ts) compte 131 jeux jouables. Pour 111, le nombre de niveaux franchis dans [RS-10T](../../sic-raisonnement-symbolique/rs10t/jeux.csv) atteint le total du catalogue. [RS-11H](../../sic-raisonnement-symbolique/rs11h/compare.json) couvre aussi PRSM, SS10 et SS11. On retient les 17 autres, y compris ceux dont une campagne antérieure s'était arrêtée volontairement. L'inventaire dépend des preuves trouvées sur cette version.

## Protocole

Chaque partie commence au niveau 1 dans le moteur SIC natif. On conserve la chronologie et on s'arrête au premier blocage. Un niveau compte uniquement si le jeu le crédite. Les niveaux après un blocage ne sont donc pas essayés séparément.

- **A** utilise SIC seul.
- **B** rejoue le début avec SIC. À partir du premier niveau bloqué en A, le banc autorise une intervention expérimentale de GSA. Seul le nombre de niveaux franchis en A détermine ce seuil. Les gestes et les images de A restent hors du modèle. Sur une partie déjà terminée en A, B vérifie la reproductibilité.
- Les deux essais utilisent les plafonds historiques de 80 gestes et 90 s par niveau pour HDL2 et HDL3, 240 gestes et 426 s pour les autres. Les coûts de calcul et la concurrence peuvent raccourcir un essai. Les nombres de commandes par niveau, les motifs d'arrêt, les empreintes et les durées sont dans [results.json](results.json).
- [audit.mjs](audit.mjs) vérifie les crédits, l'autorité SIC, la séquence des actions et des images avant activation et les références des interventions dans les tickets exécutés. L'arrêt forcé sur temps peut laisser un dernier geste sans retour enregistré. Seuls les retours complets sont utilisés pour vérifier les prévisions.

## Ce que mesure le test

Le banc raccorde temporairement [une politique de déplacement](policy.mjs) aux propositions natives, avant émission des tickets. Il réutilise les lecteurs de grille de SIC, [investigate et infer](../../../../src/sic/algebra/discovery.ts), [predict](../../../../src/sic/algebra/conditions.ts) et la [recherche de chemin](../../../../src/sic/shortest-continuation.ts). Aucune modification du moteur livré.

Le banc mesure des déplacements unitaires sur les commandes directionnelles, réutilise le dernier déplacement libre mesuré par commande et essaie de rejoindre un repère visible. Une poussée est une hypothèse fournie au planificateur. Le déplacement de l'objet doit être observé à chaque étape. Une contradiction exclut la transition locale. La fenêtre expérimentale est limitée à 64 gestes, avec arrêt anticipé en cas de répétition, perte de lecture ou absence de trajet. SIC reprend la main. Les faits GSA ne sont pas transférés entre niveaux.

Cette expérience porte sur cette politique de grille. Elle ne mesure ni le transfert de toutes les lois possibles ni le potentiel de l'ensemble des lots de l'algèbre.

## Reproduction

Dans un répertoire de résultats neuf, avec Node 24.22.3, depuis la racine du dépôt. Attendre la fin de A avant B. `GSA_JOBS` limite le nombre de jeux simultanés. Chaque partie utilise un seul worker.

```sh
node --test docs/diagnostics/gsr-algebra/sic-01/policy.test.mjs
node docs/diagnostics/gsr-algebra/sic-01/run.mjs /chemin/essai A
node docs/diagnostics/gsr-algebra/sic-01/run.mjs /chemin/essai B
node docs/diagnostics/gsr-algebra/sic-01/audit.mjs /chemin/essai
```
