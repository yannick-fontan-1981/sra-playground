# HID-13 · Contrôle de l’autonomie du pilote

**Les dix nouvelles victoires se reproduisent avec les mêmes 3 448 gestes et les mêmes retours publics.** Le pilote restreint est reparti de la première image de chacun des 137 jeux. Ces parties sont des essais locaux complémentaires à la [campagne principale](../README.md).

[Résultats et empreintes des modules](results.json) · [274 reçus](runs.tar.gz) · [Observateur](../../../../../scripts/hid/revision-observer.mjs) · [Exécution](../../../../../scripts/hid/revision-isolation.mjs) · [Contrôle](../../../../../scripts/hid/revision-restricted.mjs)

## Ce que le pilote reçoit

Le processus parent charge un jeu de niveau 1, impose son budget et applique ses commandes. Un nouveau processus GSA reçoit, à chaque tour, quatre informations.

- Les pixels visibles.
- Les identifiants des commandes actuellement disponibles.
- Le nombre de gestes encore possibles dans le niveau en cours.
- Un booléen indiquant si la dernière action a franchi un niveau.

Le pilote ignore le nom du jeu, la graine, la collection, le numéro du niveau, les plafonds suivants et la longueur du jeu. Il conserve sa mémoire de la partie et peut donc compter les passages de niveau ou observer des indices visibles. Le parent ne lui transmet aucun parcours de référence. Une absence de proposition entraîne l’arrêt immédiat. L’évaluateur compare les traces après la partie.

Le contrôle conserve l’ontologie et les modèles génériques de GSA. Il désactive à l’import les propositions des distillations HID-08 et HID-09, le pilote de secours, les analogies avec des donneurs, plusieurs autres familles de modèles et un bonus de score. Dans le dossier SIC, le seul module chargé fournit la clé de comparaison des commandes. Les codes de décision SIC, le moteur de jeu, les oracles et les références de parties restent hors du graphe d’import du pilote. Les deux variantes partagent ces restrictions. Le témoin désactive en plus les neuf modèles HID-13 et le lecteur de repères, comme dans la campagne principale.

## Résultats appariés

| Variante | Jeux terminés | Niveaux | Gestes | Arrêts par abstention | Dont dès l’ouverture |
| --- | ---: | ---: | ---: | ---: | ---: |
| Témoin restreint | 2 | 29 | 705 | 134 | 110 |
| HID-13 restreint | 12 | 95 | 4 098 | 124 | 104 |

Les deux succès communs sont CAVA en 83 gestes et FT09. Les dix nouveaux succès sont G50T, HDL2, HDLE, KEYD, KLOT, M0R0, MIND, SS02, SS03 et SS04. Les deux autres progrès sont SS05 avec deux niveaux et HDL3 avec cinq. Le pilote restreint joue les 84 premiers gestes de SS05 et les 264 premiers de HDL3 exactement comme le pilote complet puis s’abstient. Les 125 autres jeux conservent les mêmes traces entre les deux variantes restreintes.

Le gain restreint atteint 66 niveaux. Les deux niveaux d’écart avec le gain principal de 64 viennent de HDL2, où le témoin complet franchit deux niveaux et le témoin restreint aucun. Le retrait simultané de plusieurs fonctions ne permet pas d’attribuer ce décalage à une seule. Les 104 abstentions d’entrée montrent les limites de cette variante. La mesure porte sur la suffisance des mécanismes conservés pour les dix succès sur des jeux connus. Le résultat du pilote complet reste de 30 jeux sur 137 et de 259 niveaux sur 923.

## Reproduction

Les 38 fichiers de production chargés par le pilote correspondent aux contenus du [commit testé](https://github.com/yannick-fontan-1981/sra-playground/commit/4a10b2cde147998c718e4b6de706be74647e6d90) après normalisation des fins de ligne. Le manifeste conserve aussi les empreintes des deux scripts de mesure. Node 24.22.3 a joué les deux séries en parallèle, un jeu à la fois dans chaque série. Les durées murales sont de 67,253 s pour le témoin et 103,406 s pour la variante avec HID-13. Le moteur a ensuite rejoué les 274 parties et vérifié les 4 803 commandes et retours.

Depuis la racine du dépôt, `node scripts/hid/revision-verify.mjs` vérifie les archives et `node scripts/hid/revision-view.mjs outputs` reconstruit le lecteur. Pour rejouer les commandes enregistrées avec le moteur, partir d’une copie complète dotée des dépendances et des ressources Python correspondantes.

```sh
mkdir native-series restricted-pair
tar -xzf docs/hid/HID-13/axes/runs.tar.gz -C native-series
tar -xzf docs/hid/HID-13/axes/restricted/runs.tar.gz -C restricted-pair
node scripts/hid/revision-restricted.mjs restricted-pair native-series checked.json live
```

Pour obtenir de nouvelles décisions, préparer une simple liste de noms et de plafonds, puis relancer les deux variantes. Le verdict se compare par jeu. Les horodatages varient.

```sh
node scripts/hid/revision-isolation.mjs prepare panel.json
node scripts/hid/revision-isolation.mjs panel.json trial/base base
node scripts/hid/revision-isolation.mjs panel.json trial/full full
node scripts/hid/revision-restricted.mjs trial native-series trial.json live
```
