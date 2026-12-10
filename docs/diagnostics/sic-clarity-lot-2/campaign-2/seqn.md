# SEQN · Quelle ligne perd son avance ?

**42 avis favorables sur les Observed A5–46, tous confirmés sur le rejeu depuis L1.** Les [comparaisons](seqn-fields.json) montrent l’hérité, les variantes antérieures, le texte proposé et les positions avant, prédites et lues sur le retour. Les Why et Check blancs restent inchangés.

| 46 actions | Why blanc / orange | Check blanc / orange | Observed blanc / orange |
|---|---:|---:|---:|
| v382 | 42 / 4 | 42 / 4 | 0 / 46 |
| Simulation du registre avec les 42 signatures | 42 / 4 | 42 / 4 | 42 / 4 |

La [note initiale de 3,9/5](../seqn-review.md) porte sur `dd6b4115`. Estimation éditoriale de **4,4/5** après correction. Le lecteur peut désormais suivre chaque ligne entre le risque pris et la prochaine commande. Les quatre essais initiaux restent moins explicites. La note ne dépend pas du nombre d’admissions et ne vaut pas contrôle du site.

## Lecture chronologique

- **A1–4.** L’apprentissage des symboles n’a pas encore de mesure par ligne. A3, Down est inédit et Up a déjà servi. Right est également inédit et différé. Le fait `deferred` n’explique pas la cause de ce report. Garder les douze champs orange.
- **A5 et A8.** A5, « 110 pixels changed. » ne localise pas le symbole. « The row at pixel (14, 16) remained unchanged. Up filled the first symbol in the row at pixel (14, 32). » A8, une seule commande Left ouvre la première ligne et termine la seconde. A9 peut alors avancer sur la première tout en vérifiant que la seconde reste complète. Même distinction pour les deux lignes du niveau 3.
- **A21–23.** Les rangs se lisent de haut en bas. A21 mène à [0, 3, 1]. Avant A22, le symbole de Right convient aux lignes 1 et 2. La recherche prévoit six commandes pour tout finir même si la troisième perd son unique symbole rempli. Le contrôle autorise aussi sa conservation. L’hérité « The matching rows advanced and one other row restarted. » ne désigne pas les lignes. « 316 pixels changed. » perd même la remise à zéro. Le nouveau résultat est « Right filled the first symbol in the row at pixel (10, 8). The row at pixel (10, 24) advanced from 3 filled symbols to 4 filled symbols. The row at pixel (10, 40) reset, so it lost 1 filled symbol. » Les rangs lus [1, 4, 0] permettent à A23 de repartir de cette position avec Left vers [2, 5, 0].
- **A29–31.** A29 mène à [1, 0, 2]. À A30, la route de huit commandes supporte la perte de la première ligne. « The row at pixel (10, 8) reset, so it lost 1 filled symbol. Left filled the first symbol in the row at pixel (10, 24). The row at pixel (10, 40) advanced from 2 filled symbols to 3 filled symbols. » La commande A31 part de [0, 1, 3] et conduit à [0, 2, 4]. La remise à zéro porte ici sur une autre ligne qu’à A22.
- **A42 et A46.** À A42, Right agit sur trois lignes. Il ouvre la première, termine la deuxième et porte le compte de la troisième de un à deux. À A46, un symbole manque en haut. Le composé antérieur disait « SIC completed level 6. » Le nouveau texte précise « Frame 1 showed all 3 rows complete. Left filled the last symbol in the row at pixel (10, 8). The row at pixel (10, 24) remained complete. The row at pixel (10, 40) remained complete. SIC completed level 6. » Les fins A11, A18, A27, A37 et A46 montrent le remplissage sur la première image conservée de l’animation. La première image du plateau suivant ne sert jamais de substitut.

Les 42 cas donnent **39 formulations distinctes**. A19/A38 et A20/A39 ont les mêmes positions, le même gain et les mêmes lignes immobiles. A36/A45, la première passe de trois à quatre symboles et les deux autres restent complètes malgré leurs longueurs inversées. Ces coïncidences n’accordent aucune signature à une autre action.

## Mesure et limites

Le code de `11e9a7be13ab3a55491920873054c519ef4bf556` relit les glyphes et les rangs avec la géométrie et la palette acquises. Le chemin d’explication compare les mesures au choix déjà capturé et aux deux références du reçu. Si une ligne que le modèle prévoyait de perdre conserve son avancée, le résultat marque l’écart et la révision. Si l’avancée attendue échoue sur une image encore lisible, le résultat situe les lignes puis signale l’arrêt du plan. Si les motifs ou les images manquent, aucune progression n’est inventée. La recherche, son verdict et son budget restent inchangés.

Les [trois tests synthétiques](common-integration/seqn.test.mjs) couvrent ces variantes ainsi que le rejet d’un autre symbole, d’une commande ou d’une référence étrangère, d’un rang falsifié et d’une image terminale manquante. Le premier essai reconstitue les mesures sur les images de la [campagne commune, archive 03](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16418232746) de `fb3ba515`.

## Vérification du rejeu officiel

Le [run 48603060246](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603060246) de `11e9a7be13ab3a55491920873054c519ef4bf556` fournit directement les faits de `SEQN/native.jsonl.audit.jsonl.gz` d’empreinte SHA-256 `93deed2a8ed22612470032e45115ffd5a2802cb686d1822c6db90b6c73372528`. Son rapport marque les six niveaux vérifiés, en 4, 7, 7, 9, 10 et 9 commandes. Les plafonds restent à 80 actions et 90 000 ms par niveau. Le maximum mesuré est de 2 692 ms. Aucune récupération par remise à zéro ou annulation. Les positions des lignes peuvent, elles, revenir à zéro pendant le jeu.

Les 46 commandes et les 46 paires complètes de retours publics avant et après sont identiques à la campagne de référence, animations comprises. Les préfixes et la trace F `01c45fc26789501146653109c428564964299ce525dbf0e0e36c9f68eedf838e` concordent. Les 42 textes, leurs références, leurs rangs et leurs indices éventuels de trame correspondent aux propositions locales. Les 42 signatures individuelles diffèrent entre elles. Le [comparateur](compare.mjs) confirme les 84 blancs v382 sans changement de signature et aucun champ à rétablir. Cette vérification n’installe pas le registre et ne mesure pas l’affichage dans Playground.
