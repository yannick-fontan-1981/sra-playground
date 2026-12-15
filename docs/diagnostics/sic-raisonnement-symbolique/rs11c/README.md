# RS-11C · Distinguer deux circuits sous des poignées

[Parcours natif](HDL2.json) · [Images et tickets](HDL2.observations.gz) · [Prévisions et retours](verification.json) · [Retraits](impact.json) · [Variantes](transfers.json) · [SS15](outside.json) · [Diagnostic L5](next.json)

GSR termine HDL2 L1 à L4 en **48 + 41 + 8 + 50 = 147 gestes**, sans annulation ni remise à zéro. Les trois premiers niveaux conservent l’empreinte exacte des 97 gestes de RS-11B. On compte 22, 18, 8 puis 27 décisions natives. Un seul travailleur et les plafonds d’origine, 80 gestes et 90 secondes actives par niveau. Le lecteur local a affiché les quatre crédits dans la même session.

## Ce que voit le moteur

Sur la première image du L4, le lecteur de base reconnaît trois caisses et deux cibles. La troisième cible et les deux boutons partagent des pixels avec des poignées. La décision de prise manque dès le départ.

- La forme déjà visible sur une autre face de la même caisse propose le masque de la poignée. Le reste du cadre doit coïncider avec une cible observée. Une poignée contre un mur ne rend pas ce mur franchissable.
- Le contour bicolore d’une ouverture entre deux murs fournit une forme de référence. Une autre ouverture peut avoir les mêmes alternances, avec une palette différente. Les couleurs encore visibles sur chaque bouton doivent identifier un seul contour. Avec deux signatures indiscernables, le lecteur s’abstient.
- C01 et C08 proposent deux associations. C13 prévoit avant la commande que le premier passage changera, que le second changera ou que rien ne changera. L’occupation seule ne prouve aucune ouverture. C11 vérifie le changement entre la couleur de mur et celle du sol sous le même contour. C21 et C25 relient le passage à son appui.
- Aux gestes **4, 10 et 49**, chacun des quatre pixels de la prise tenue reste jaune au-dessus du bouton. Le contrôle porte sur les images natives. Le rendu du jeu conserve la priorité déjà mise en place. Le moteur de décision ignore les pixels couverts pour comparer les couches inférieures.

## Répartition et relève

P18 énumère les affectations de caisses compatibles avec les cibles sans utiliser deux fois la même caisse. Une recherche bornée classe les propositions par coût et distance de poussée, en autorisant une liaison entre stations. Ces distances ignorent temporairement les obstacles mobiles. Chaque mouvement candidat doit ensuite respecter les murs, les positions des autres corps, les contacts et les conditions des portes. Ce classement ne prouve pas le trajet minimal.

| Geste du L4 | Observation et décision |
| --- | --- |
| 2 | La poussée réutilise le profil appris en amont, sans nouveau sondage. |
| 4 à 6 | L’acteur ouvre la première porte, quitte l’appui pour placer une caisse puis revient. La deuxième porte ne change pas. |
| 9 à 11 | Une caisse ouvre la seconde porte. L’acteur la remplace sur le bouton au geste 10. Le passage reste ouvert pendant la relève, puis se ferme au départ de l’acteur. |
| 15, 25 et 26 | Le premier passage est occupé avec une preuve d’ouverture. |
| 28 à 32 | Une caisse maintient la seconde porte pendant le franchissement. |
| 34 et 42 | La station transporte une caisse avec son porteur, puis ramène le porteur seul. Le geste réutilise les retours du L1, gestes 23 et 41. Le contour, la commande et les deux preuves sont exigés. |
| 44, 49 et 50 | Le porteur refranchit la porte. Il prend le relais de la caisse au geste 49, puis termine la livraison. La dernière commande est attestée par la frontière officielle. |

La décision engage au plus seize commandes. Chaque expérience engage sa propre observation. Le plan restant est conservé tant que les gardes et les retours le permettent. Le L4 contient une série de sept gestes. Les traversées échouent au contrôle si on retire leur preuve.

## Ce que change la réfutation

P26 compare des propositions datées avec le résultat du même essai. Il existe ici trois usages contrôlés, les conditions de pression du L2, les mouvements simultanés du L3 et les changements de porte ou transferts du L4. Retirer P26 change **6 + 3 + 12 = 21 retours** sur la trace native. Sur le L4, on dénombre dix observations de circuit et deux transferts. Ce sont des interruptions de la validation locale, sans preuve de 21 trajets différents.

Sur une copie du retour des gestes 4 et 11, le passage conserve artificiellement son état. La prévision du circuit testé est réfutée et le plan est retiré. Au geste 11, la preuve de l’autre passage subsiste. Les connaissances de déplacement et de transport survivent dans les deux cas. Un passage illisible suspend la décision sans réfuter la proposition. Un transfert immobile n’élimine que le couple position et commande. Une source, une commande ou un sujet différents ne valident pas l’essai. La reprise autonome après une association erronée reste à développer.

### Retraits sur le parcours

Les 28 cohérences sont suivies. Pour chaque phase on retire séparément les cohérences effectivement produites et quatre principes instrumentés. La comparaison porte sur les commandes proposées ou sur l’autorisation de poursuivre, à état initial identique. Elle ne rejoue aucun jeu.

| L4 | Phases modifiées par retrait |
| --- | --- |
| C01, C08 | 9 chacune |
| C11, C13 | 8 et 23 |
| C19, C21 | 4 et 5 |
| C24, C25 | 2 et 12 |
| P18, P26 | 1 et 12 |

C19 intervient sur les deux relèves, à la préparation puis au retour. Sans P18, la première commande du L4 disparaît. Les retraits au L4 bloquent une proposition ou une validation. Ils ne sélectionnent aucune autre commande. Sur les quatre niveaux, 13 cohérences modifient au moins une phase et quatre changent de commande au L2. Ce test ne mesure ni les 32 principes dans leur totalité ni la supériorité sur une règle directe. La campagne de catalogue de RS-10T reste une mesure antérieure.

## Transfert et limites

Deux variantes terminent en **50 et 53 gestes**. La pièce, la palette et la géométrie changent. La seconde variante déplace aussi un acteur et la cible finale. Les premières poussées au geste 2 deviennent ACTION2 puis ACTION3, au lieu de ACTION4. Les preuves du transport sont réutilisées aux gestes 34 et 35. Les commandes de direction gardent leur signification.

Dans une troisième variante, la cible touche la station. Après 40 gestes, la poignée tenue recouvre deux pixels du contour. Le contrôle refuse le retour du porteur au geste 41. Le risque est celui d’accepter un motif incompatible en effaçant trop de pixels. La suite devra vérifier aussi bien le recouvrement prévisible que les changements inexpliqués.

Sur **SS15 L5**, le lecteur commun de pression retrouve les huit ensembles d’hypothèses attendus sur deux portes aux gestes 2, 3, 4 et 6. Après le geste 4, seule la condition conjointe subsiste sur chaque porte. L’inversion de la réponse ne conserve que les modèles prévoyant la réponse inverse. Sans P26, le lecteur ne valide plus ces retours. La preuve porte sur des décisions archivées. Les cinq niveaux archivés de HDLE restent lisibles en 404 gestes.

L’analyse de l’image initiale de HDL2 L5 retrouve trois acteurs, deux caisses, six prises, deux boutons identiques et trois cellules de porte. Le lecteur admet un bouton face à une ou trois cellules, et deux boutons face à une cellule. Avec deux boutons et trois cellules il ne propose aucun circuit. Ces quatre cas sont contrôlés sur copies d’image sans action de jeu.

## Reproduction

Avec Node 24, depuis ce répertoire, `node verify.mjs`, `node impact.mjs` et `node outside.mjs` relisent les observations. `node next.mjs` inspecte seulement la première image du niveau suivant. `node transfer.mjs` est le seul de ces programmes qui joue, uniquement sur les trois variantes. Le contrôle des préfixes précédents est également disponible dans `../rs11a/verify.mjs`, `../rs11b/verify.mjs` et `../rs10y/verify.mjs`.

La trace native provient de `4638ced2f`. La seule modification avant la campagne sur `ad68b34ec` précise un type TypeScript dans le garde. Le module Vite reste `index-DNlH9CWc.js`. Le contrôle TypeScript est passé.

## Contrôles de développement

La [campagne initiale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49604275891) a fourni 33 parties conformes sur 35. SNAR s’est arrêté au plafond du L6 à 162 gestes sur GitHub, puis 161 en contrôle local. Les cinq premiers niveaux ont les mêmes empreintes. WA30 a terminé ses neuf niveaux mais son relevé a été refusé pour dépassement de temps. Aucun de ces essais hors délai ne compte comme résultat valide.

La [reprise ciblée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49607312077) a conservé les 33 résultats. Seuls les fichiers de preuves diffèrent entre les deux révisions. SNAR termine en 163 gestes avec 15 449 ms sur 17 000 au L6. WA30 termine en 613 gestes avec 39 791 ms sur 51 000 au L9. Les seuils sont inchangés. Le temps dépend de la machine et ces deux jeux restent sensibles aux dépassements.

Les 34 jeux protégés et PRSM gardent leurs 35 empreintes, 244 niveaux et 11 162 gestes. SS10 et SS11 gardent huit crédits en 562 et 325 gestes. PRSM garde six crédits en 26 gestes. Le contrôle local de continuité réutilise 31 parties avec zéro démarrage. Cette comparaison ne couvre pas le catalogue entier.

Les 20 lots initiaux ont pris 11 min 38 s du premier départ à la dernière fin avec 20 lots simultanés au maximum, 89 min 05 s cumulées, installation comprise. Le premier contrôle final a porté la durée à 15 min 07 s. Les deux lots de reprise ont pris 4 min 52 s avec un pic de deux et 7 min 24 s cumulées. Le cumul des 22 lots GitHub vaut 96 min 29 s, hors contrôle local.
