# GLOB · lire les décisions dans l’ordre sur 05dd2061

[Source du rejeu](https://github.com/yannick-fontan-1981/sra-playground/commit/05dd20616edcbfe01aa7544df89a5c10cb199839) · [rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48604384614) · [contrôle indépendant des archives](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607527373) · [237 verdicts et 12 retours proposés](glob-05dd2061-field-review.json)

**Le lecteur peut désormais anticiper ce que SIC va chercher sous la deuxième pièce.** Il reste une difficulté au retour sur un plateau déjà vu. Après un Space qui a changé l’image en A69, il faut expliquer pourquoi SIC reparle d’un Space sans effet en A70.

## Niveau 5

**A13.** L’héritage opposait deux pièces sans localiser le signe distinctif. Le composé précédent disait « The distinctive mark marks the piece so the click can test the role of the selection. » Le nouveau Why rattache le trait vert à la pièce du bas et situe l’autre pièce. Le Check absent devient « Check whether the horizontal line of 3 green pixels moves from pixel (3, 62) to pixel (3, 50). » Les trois décalages mesurés sont juste sous la boîte. Le retour montre la ligne au même endroit. Le déplacement prévu n’a pas été établi et une sélection invisible reste possible. Garder le résultat hérité en attendant une phrase qui laisse ouverte la question du mouvement.

**A19.** Space en A14 et les quatre clics d’A15–18 n’ont pas changé ce plateau. Le Why donne ces cinq essais, le carré suivant et l’autre point à égalité. Le Check et le retour posent le même problème que ceux d’A39 ci-dessous. **A31.** Le mouvement du petit carré et celui du cadre sont visibles à l’image 32. La victoire seule ne donne pas leur rôle respectif. Observed reste réservé.

## Niveau 6

**A37–39.** Le lecteur passe d’un clic sur la forme verte à un clic sans effet sur un autre groupe puis au changement décisif en (35,18). Le Check d’A38 donne quatre autres formes noires identiques, le retour les distingue du clic et des commandes. En A39 « 312 pixels changed. » devient notamment « The black shape at pixel (35, 18) became magenta. 33 matching shapes kept their appearance in the final frame. » La première phrase est utile. La seconde perd « same-sized » de l’héritage. Les 33 autres carrés se répartissent sur **six couleurs**. En A19 et A37 on trouve cinq couleurs, en A61 six. Sur ces quatre gestes, garder le Check et l’Observed en réserve jusqu’à ce que le critère soit visible.

**A59–61.** Le retour d’A59 rétablit la configuration de départ du niveau. Le Why d’A60 cite les essais d’A32 et A35–38. Celui d’A61 cite A32, A36–38 et A60. Ils ne restituent pas le retour sur une configuration antérieure. Les nouvelles comparaisons sont exactes, le lien temporel manque. Le retour d’A59 perd toujours l’emplacement de la région distante.

**A69–70.** Le Why d’A69 donne un essai pour Space, un pour le clic en (32,51), puis l’ordre de départage. Le retour distingue les éclats orange de l’état final gris foncé. Après ce changement, SIC retrouve le plateau d’A32. Le compte du clic en (29,25) est zéro contre un pour (23,45), attesté en A40. Le Why d’A70 commence pourtant par « Space and 4 earlier clicks left this settled board unchanged ». Le lecteur peut croire qu’il s’agit d’A69. Garder le Why en réserve. Proposition à tester avec les références déjà acquises, sans l’afficher comme résultat du rejeu.

> Space just brought back a layout SIC has seen before. On an earlier visit, Space left this layout unchanged. Four clicks here also produced no visible change. SIC tries (29, 25) before (23, 45) because it has already tested the second point once in this comparison.

**A72–73.** Les deux comptes valent un pour chaque option. La surface départage 674 et 64 pixels, puis 64 et 32. Les nouveaux Why perdent la question concrète de l’héritage, à savoir si le clic touche seulement la forme ou une autre partie du plateau. Garder les deux Why en réserve malgré l’attribution correcte des comptes.

**A74–79.** Les [dix écarts du palier précédent](glob-ba07891a-review.md) sont conservés à l’identique. Les deux choix sont acquis avant exécution aux séquences 73 et 74. Les [preuves du contrôle](glob-05dd2061-controls.json) confirment les deux comptes à zéro dans chaque duel, le maintien de Space en A75 avec une entrée antérieure, le maintien des trois commandes et l’inversion exacte des 312 pixels en A76. La mesure d’A77 permet le transfert en A78. Le dernier Why distingue le point précis des suites de commandes par type. Le dernier Check omet la configuration juste après le clic. Le dernier Observed omet les deux déplacements de l’image 56. Leur rôle dans le gain reste indéterminé.

## Verdicts sur le texte composé

| Champ | Admissible sur 79 | Réserves |
|---|---:|---|
| Why | 74 | A60–61, A70, A72–73 |
| Check | 74 | A19, A37, A39, A61, A79 |
| Observed actif | 59 | A1–13, A19, A31, A37, A39, A59, A61, A79 |

Sur les 237 champs, 200 conservent leur texte de cadbd207. Le premier palier modifie dix champs et en retient neuf. Le second en modifie 27 et en retient quatorze. Les 12 propositions distinctes du début sont inchangées et exclues de la note. La note des composés passe de 3,4 à 3,7 puis **3,9/5**. Clarté 3,8, fidélité 3,6, continuité du récit 3,5, preuves 3,6 et [couverture structurelle](decisive-coverage-05dd2061.json) 5 pour 30 moments sur 30. Aucune activation sur le site. Les cadrages d’A14 et A32 manquent toujours.

## Vérification

Le [rejeu natif](glob-05dd2061-comparison.json) et [les départs](glob-05dd2061-starts.json) retrouvent les 79 commandes, six préfixes, 759 images et 77 cadrages. Les 202 références étaient disponibles au choix. Les [quatre parcours](shared-05dd2061.json) totalisent 962 commandes et 24 niveaux. Le typage complet et les 117 tests ont réussi. Les effets publics, budgets, nombres de gestes et préfixes concordent avec F sur chaque niveau. Le contrôle image par image sur archive concerne GLOB. REGN passe de deux Why absents à zéro, DC22 reste à zéro, CATR en garde un sur 121, comme sur F. Ces témoins ne reçoivent aucune note du lot 5.

Les fichiers ZIP du run natif sont `16433289562` pour GLOB et `16432474641` pour les témoins. Le [contrôle des archives](../../../.github/workflows/sic-clarity-lot-5-glob-proof.yml) utilise aussi le précédent ZIP `16430843260`. L’artefact `16435591091` conserve les vérifications, les textes modifiés et les emplacements exacts. Le [script](verify-glob-05dd2061.py) relie les 79 lignes à leur empreinte et vérifie les 16 choix modifiés dans la proposition antérieure à l’exécution. Les [contre-épreuves](verify-glob-reserves.py) reconstruisent les autres rectangles par composantes connexes et les commandes par état. La note reste provisoire jusqu’à la comparaison dans Playground sur la future source commune.
