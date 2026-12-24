# HID-13 · Vague 8 · Reconnaître les axes depuis l’image

**30 jeux terminés sur 137, 259 niveaux sur 923, aucun recul par rapport à HID-12.** Les dix nouveaux succès et les deux progrès partiels de la [vague 7](../README.md) se reproduisent sur image native. Pour ces douze jeux, les neuf transformations donnent chacune les mêmes scores par jeu, soit 78 niveaux sur 87 et dix jeux terminés. SS05 atteint le niveau 3 et HDL3 le niveau 6 sans les franchir.

[Campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51468399907) · [Version testée](https://github.com/yannick-fontan-1981/sra-playground/commit/4a10b2cde147998c718e4b6de706be74647e6d90) · [Par jeu](results.json) · [Par vue](views.json) · [Huit vagues](waves.json)

**[Contrôle d’autonomie sur les 137 jeux](restricted/README.md)** · Un second protocole réduit les entrées du pilote à l’image, aux commandes possibles, au budget courant et au signal de passage de niveau. Les dix nouvelles victoires reproduisent les mêmes 3 448 commandes et retours.

## Ce qui a changé

Une disposition peut définir son propre haut et sa propre droite. Le [lecteur de repères](../../../../src/gsa/visual-axes.mjs) recherche des marques de progression régulières en bordure, une jauge associée à un anneau, ou une séparation entre deux zones. Une extrémité qui change entre niveaux peut lever une ambiguïté. Les modèles concernés expriment leur calcul dans ce repère et reconvertissent les directions, clics et prévisions dans l’image présentée. Le [modèle des contacts](../../../../src/gsa/contact-lab.mjs) reconnaît les marques partielles sur les côtés et dans les angles.

Le [dispositif d’essai](../../../../scripts/hid/strategy-views.mjs) transforme le raster public et les commandes légales, puis reconvertit la commande émise avant de la transmettre au jeu. Le pilote ignore la transformation appliquée. Chaque vue commence au niveau 1 avec les mêmes budgets, dans un processus neuf. Une réussite vient du retour du jeu. Aucun oracle, pilote SIC ou choix de Codex n’intervient dans la partie.

## Mesure du transfert visuel

Les valeurs centrales comptent les niveaux franchis sur les douze jeux. La dernière colonne compte les jeux dont toute la suite des gestes, une fois reconvertie, correspond à la suite native de la vague 8. Les tirets signalent une vue absente en vague 7.

| Vue | Témoin | Vague 7 | Vague 8 | Gain sur témoin | Gestes identiques |
| --- | ---: | ---: | ---: | ---: | ---: |
| Native | 14 | 78 | 78 | +64 | 12 |
| Palette permutée | 14 | 78 | 78 | +64 | 11 |
| Miroir gauche-droite | 13 | 53 | 78 | +65 | 7 |
| Axes échangés | 12 | 45 | 78 | +66 | 5 |
| Miroir haut-bas | 9 | — | 78 | +69 | 5 |
| Demi-tour | 9 | — | 78 | +69 | 5 |
| Quart de tour à droite | 7 | — | 78 | +71 | 5 |
| Quart de tour à gauche | 11 | — | 78 | +67 | 5 |
| Autre diagonale | 7 | — | 78 | +71 | 5 |
| Quart de tour à droite et autre palette | 7 | — | 78 | +71 | 5 |

Le pilote retrouve les 25 niveaux qui manquaient en miroir et les 33 qui manquaient après échange des axes. Sur 108 parcours transformés, 53 reproduisent toutes les commandes de la partie native. G50T, HDL2, HDLE, KEYD et MIND le font dans les neuf vues. Les 55 autres parcours diffèrent par au moins un geste ou par leur longueur. Les marques de progression fournissent parfois une orientation privilégiée, ce qui limite la portée de ce test sur des plateaux sans légende.

Les trois premières transformations ont guidé le diagnostic. Les six suivantes ont été évaluées après avoir figé le pilote. Les douze jeux ont servi au développement et ont été choisis pour leurs progrès natifs. Cette mesure porte sur la robustesse visuelle dans ces jeux. La généralisation à de nouvelles règles ou à des jeux inédits reste à mesurer.

## Contrôles et périmètre

1. SS03, SS04 et SS05 donnent 8, 8 et 2 niveaux. Les 75 autres jeux initialement bloqués en donnent 25, dont trois succès complets.
2. Sur 137 jeux, le témoin reproduit les 9 423 gestes de HID-12. Les six configurations et les 78 répétitions prioritaires donnent les mêmes commandes, retours publics et prévisions HID-13 que la vague 7. La version complète émet 3 423 prévisions pour 12 058 gestes. Les chiffres détaillés de [la vague 7](../README.md) restent valables.
3. La campagne ajoute 216 essais visuels, avec et sans les modèles HID-13. Le moteur a rejoué les 45 829 commandes de ces essais. Un second rejeu local a aussi enregistré les 35 499 transitions du pilote complet et les 30 873 prévisions associées.

Le workflow termine ses 195 tâches en 17 min 47 s avec un maximum de 20 lots simultanés. Le temps de jeu cumulé est de 5 119,034 s pour les 900 essais natifs et 1 748,394 s pour les 216 essais transformés. Ces durées additionnent les temps mesurés dans les niveaux. Elles excluent le second passage du vérificateur.

[Reçus et contrôles](runs.tar.gz) · [Images natives](frames.json.gz) · [Images transformées](projections.tar.gz)

## Vérifications distinctes du score

TypeScript, 105 tests GSA et 54 tests HID passent. La reconstruction depuis une archive Git vérifie les traces des deux dernières vagues, les 108 parties transformées du pilote et les 137 paires du contrôle d’autonomie. Le lecteur et le CSV sont reproductibles avec des fins de ligne Windows ou Unix.

Un [contrôle SIC séparé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51470636055) reste en échec global. Les 35 lots de continuité ont réussi. La vérification locale des 35 manifestes et des reçus correspondants sur le même commit couvre 36 jeux, 226 niveaux et 11 553 gestes. DIMS termine ses sept niveaux sur GitHub. Les deux essais locaux de DIMS ont atteint le plafond de temps au niveau 6 après 323 puis 295 gestes sur ce niveau.

La campagne complémentaire de SIC pour SS09 s’arrête au quatrième niveau après 141 gestes sur ce niveau, soit 358 au total. Le résultat et l’empreinte de la trace sont identiques dans [l’essai du 21 décembre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50716906517/job/156500358528) et [celui du 24 décembre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51470636055/job/159059323176). Cet échec entraîne celui de la réconciliation GitHub. Les données de ces contrôles restent extérieures aux décisions et aux mesures de GSA.

## Vérifier et revoir

Depuis la racine du dépôt, avec Node 24 et tar, les commandes suivantes reconstruisent les mesures des deux vagues depuis les reçus, vérifient les empreintes des retours, puis créent le lecteur autonome et le CSV. Ouvrir `outputs/HID-13.html`. Le suffixe `#SS03/7/1/combined` montre le premier geste du niveau 7 après rotation et changement de couleurs.

```sh
node scripts/hid/revision-verify.mjs
node scripts/hid/revision-view.mjs outputs
```

Pour refaire indépendamment les deux captures sur une copie complète dotée des dépendances et des ressources Python du jeu, exécuter les commandes suivantes avec le moteur de la version évaluée. Comparer les enregistrements JSON après décompression. Les conteneurs tar incluent les dates locales.

```sh
mkdir audit-axes audit-native audit-views
tar -xzf docs/hid/HID-13/axes/runs.tar.gz -C audit-axes
node scripts/hid/revision-replay.mjs audit-axes audit-native full
node scripts/hid/revision-replay.mjs audit-native audit-native pack
node scripts/hid/revision-replay.mjs audit-axes audit-views projections
```
