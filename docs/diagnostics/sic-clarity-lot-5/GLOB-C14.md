# GLOB C14 — quel essai comparer, et à quel moment ?

Relecture hors ligne du [reçu cadbd207](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48575696496), artefact `16420481147`. Les [48 champs et leurs textes intégraux](glob-cadbd207-field-review.json) sont ceux de seize actions. Les essais A74–76 ont [leur propre contrôle](GLOB-RECHECKS.md). Les positions ci-dessous sont données en colonne et ligne à partir de 1.

**Les comptes de 2 et 41 en A79 comparent des types de gestes.** Pendant le niveau, SIC n’a enregistré aucun essai au point concurrent (44,28). L’anglais hérité et le composé actuel peuvent tous deux induire le lecteur en erreur. C’est le premier cas à tester lors du raccord du producteur de séquences.

## Niveau 5

**A13.** Le Why hérité explique la possible sélection de l’une de deux pièces. « The distinctive mark marks the piece » perd la comparaison. Le Check manque. Le retour composé nomme le clic en (3,45), mais omet le doute sur la sélection. Les trois pixels verts sont *sous* le cadre inférieur, hors de sa boîte. Les décalages de `cursor.offsets`, appliqués à chacune des deux origines, donnent les zones à comparer. Une vérification limitée aux deux cadres manquerait le témoin.

| Champ | Proposition à tester |
|---|---|
| Why | A green line sits below the lower of two similar frames on the left. SIC clicks the upper frame at (3, 45) to see whether the line marks the selected frame. |
| Check | Watch columns 3 to 5. Does the line disappear from row 62 and appear on row 50? |
| Observed | The line stayed on row 62. The board looked unchanged. A movement test could still show which piece responds. |

**A19.** Les clics ordinaires et Space n’ont pas changé cette configuration. La nouvelle série de rectangles est examinée ci-dessous. **A31.** Le Why et le Check sont plus précis que l’héritage sur le classement et les commandes. « SIC completed level 5. » perd les deux déplacements. À l’image 32, le carré magenta passe de (29,18) à (32,3) et le cadre blanc de (3,41) à (3,53). Le niveau suivant ne fournit pas ces mesures. La condition de réussite reste inconnue.

## Deux séries de rectangles aux niveaux 5 et 6

[Le producteur](../../../src/sic/public-input-exploration.ts) ouvre ces essais lorsqu'une commande sans point et au moins quatre clics ont laissé la même image et les mêmes commandes dans cet état. Les quatre clics cités ne sont pas nécessairement les quatre gestes précédents. A59 et A69 viennent de modifier le plateau quand SIC retrouve une configuration déjà testée. Le classement de [repeatedInputTargets](../../../src/sic/repeated-input-targets.ts) alterne entre groupes de rectangles, en privilégiant à l’intérieur de chaque groupe les positions proches de son centre. L’alternative du comparateur n’est pas nécessairement un rectangle du groupe suivi.

| Action | Témoins sans changement | Clic et alternative | Autres rectangles de même taille | Retour stabilisé |
|---|---|---|---:|---|
| A19 | A14 puis A15–18 | (29,18) puis (32,16) | 33 | Noir → magenta. Sept régions changent ailleurs. |
| A37 | A32 puis A33–36 | (29,18) puis (32,16) | 33 | Aucun changement. |
| A38 | A32 puis A34–37 | (32,16) puis (35,18) | 4 | Aucun changement. |
| A39 | A32 puis A35–38 | (35,18) puis (29,11) | 33 | Noir → magenta. Douze régions changent ailleurs. |
| A60 | A32 puis A35–38 | (29,11) puis (32,13) | 4 | Aucun changement. |
| A61 | A32 puis A36–38 et A60 | (32,13) puis (29,25) | 33 | Noir → magenta. Douze régions changent ailleurs. |
| A70 | A32 puis A36–38 et A60 | (29,25) puis (23,45) | 4 | Aucun changement. |

Le Why composé conserve les deux commandes. Il perd l’explication héritée du changement de méthode. Le Check distingue un changement local d’un changement distant sans désigner les autres rectangles. Le résultat se réduit à une absence de changement ou à 197 ou 312 pixels. Les boîtes des autres rectangles sont toutes inchangées. La plus grande zone extérieure modifiée, quand elle existe, va de (3,41) à (11,49) et compte 55 pixels. Ces résultats ne disent rien sur la fonction de la zone.

Exemple A39 à confronter aux prochains textes. Le clic en (35,18) et le centre arrondi en (36,19) de l’héritage appartiennent au même carré.

| Champ | Proposition à tester |
|---|---|
| Why | Space and four earlier clicks left this board unchanged. SIC now tests a small square at (35, 18). Neither this click nor the one at (29, 11) has a recorded test in this comparison. The square comes first in the test order, with 29 other inputs to consider. |
| Check | Compare the clicked square with the other 33 squares of the same size. Does the click change just that square, any of the others, or a different part of the board? Check the animation and the available commands too. |
| Observed | The square at (35, 18) turned magenta. The other 33 squares kept their colors. Elsewhere, 55 connected pixels changed between (3, 41) and (11, 49), along with 11 other regions. The same three commands remained available. |

En A70, le critère change. Le clic en (29,25) a zéro essai contre un pour (23,45), attesté en A40. « 0 tests are less than 1 test » omet le lien avec les essais sur le groupe.

## Niveau 6, changements et égalités

**A59.** Le composé mesure 23 pixels verts devenus gris. L’héritage situe une région de 55 pixels. Ces 23 pixels sont *inclus* dans la région de 55. Il reste douze autres régions. La forme sélectionnée se trouve à l’intérieur du cadre dont le bord blanc devient gris foncé.

**A69, A72 et A73.** Le composé « 1 test equals 1 test » omet les propriétaires des comptes. Le Check distingue déjà animation, image finale et commandes. A72 et A73 ont chacune une seule image de retour identique et les mêmes trois commandes, ce que le composé précise. À A69, « 312 pixels changed. » perd la zone de 55 pixels de l’héritage et la disparition du magenta en (35,18).

| Action | Données du choix | Proposition de comparaison |
|---|---|---|
| A69 | A32 et A33 | This comparison records one test of Space and one click at (32, 51). The test order puts Space first. |
| A72 | A33 et A34 | Each click has one recorded test. SIC tries the larger shape at (32, 51) first because it covers 674 pixels, compared with 64 at (32, 38). |
| A73 | A34 et A35 | Each click has one recorded test. The strip at (32, 38) covers 64 pixels, twice as many as the frame at (3, 45), so it comes first. |

## Niveau 6, les trois derniers gestes

**A77 et A78.** L’héritage attribue l’ancienne arrivée au clic actuel. Le composé évite cette erreur mais laisse le geste témoin implicite. [Le sélecteur](../../../src/sic/witnessed-preview-transfer.ts) cherche un témoin compatible et réemploie son rôle de clic. Capturer `experiment.witnessedPreview.gesture.point` avec le témoin au choix. L’arrivée actuelle n’est lisible qu’après le geste. Les positions décimales indiquent les centres des carrés. Les clics sont en pixels entiers.

| Action | Ancien geste et effet | Nouvel essai, formulé avant le geste |
|---|---|---|
| A77 | A63, clic sur le sujet en (35,18). Le carré noir atteint (32.5,13.5). | When SIC clicked the black square at (35, 18), a matching square appeared at the marked position (32.5, 13.5). SIC now clicks the black square at (32, 13) to test the reverse move to (35.5, 18.5). |
| A78 | A77, clic sur l’indicateur en (32,13) du point de vue du carré magenta. Ce dernier atteint (32.5,13.5). | The click at (32, 13) also brought the magenta square to that spot. SIC now clicks the next marker at (23, 6) to see whether the magenta square follows it. |

Le même retour d’A77 autorise deux lectures, car les rôles sujet et indicateur s’inversent. Les Check et Observed composés conservent la bonne arrivée et le vrai périmètre. A77 suit 25 autres carrés noirs. A78 n’a aucun autre carré magenta suivi. L’affirmation héritée sur les autres pièces est donc injustifiée en A78.

**A79.** [chooseSequence](../../../src/sic/test-observed-compositions.ts) compare d’abord les essais exacts dans l’état courant. Les deux entrées ont ici zéro essai. Les six longueurs de suffixe sont calculées sur les types de commandes, sans coordonnées. Dès la première longueur, le départage est acquis. Parmi les 46 transitions A32–78, on trouve 41 clics suivis d’un clic, deux clics suivis de Space et trois Space suivis d’un clic. Les 41 ne désignent jamais le seul point (44,28). Le compte exact de ce point, toutes configurations de L6 confondues, vaut zéro.

| Champ | Comparaison | Proposition à tester |
|---|---|---|
| Why | « After the same preceding command » suggère le même clic exact. « 2 returns are less than 41 returns » ne dit pas ce que SIC compte. | The previous move was a click. So far this level, SIC has followed a click with Space twice and with another click 41 times across all positions. SIC chooses the less tested sequence, pressing Space instead of clicking (44, 28). |
| Check | Aucun composé. L’héritage demande de comparer les pièces et commandes. | Compare the pieces and available commands with what you saw just after the click at (23, 6). Watch for changes during the animation. |
| Observed | « SIC completed level 6. » perd les deux mouvements et l’incertitude sur la cause. | By frame 56, the magenta square has moved from (23, 6) to (29, 18). The white frame has shifted from (3, 41) to (53, 53). The game recorded completion of level 6. The exact winning condition remains unknown. |

Les deux mouvements sont établis sur l’image 56 de l’animation, identique ici au plateau final. Une victoire isolée ne les prouverait pas. L’identification des deux motifs utilise les pixels publics, sans attribuer l’un ou l’autre effet à une commande sur la seule foi du texte.

## Verdicts pour cadbd207

Sur ces seize actions, les Why de A31 et A59 sont admissibles. Les Check de A31, A59, A69, A72, A73, A77 et A78 le sont aussi, ainsi que les Observed de A72, A73, A77 et A78. Les 35 autres champs gardent l’héritage en orange. Les erreurs de l’héritage restent signalées, en particulier les attributions A77–79. Total inchangé pour ce reçu, 63 Why, 68 Check, 53 Observed admissibles. Note provisoire **3,4/5**. Les formulations proposées dans cette note ne sont ni des sorties natives ni des admissions.

Depuis la racine, exécuter `python3 docs/diagnostics/sic-clarity-lot-5/verify-glob-reserves.py artifact-16420481147.zip`. Le [contrôle](verify-glob-reserves.py) relit les empreintes et les localisateurs du ZIP, les champs des seize actions, les pixels et les compteurs. Pour un autre rejeu ayant la même structure, joindre `--source SHA --digest SHA256_DU_ZIP`. Toute différence de texte rapportée demande une revue indépendante.
