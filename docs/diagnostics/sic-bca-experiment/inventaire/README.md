# Ce que les choix de SIC montrent déjà

Le signal le plus proche de Prismes est **DICO A35**. SIC compare un test qui peut encore éliminer la moitié de 360 réponses. **DICO A71** montre la limite de cette politique dans la même partie. Sans test de groupe vérifié qui partage les candidats restants, le choix revient au premier candidat dans l’ordre. Dans **MIND A70**, le pire reste prévu tombe à 155 parmi 7 776 réponses pour l’essai choisi parmi 52. Le geste inscrit seulement la première tuile de cet essai. Il faut distinguer le choix du test, son exécution complète et l’utilisation de son retour.

Ces cas documentent un calcul local de gain. **Aucun des trois ne démontre que SIC sache rouvrir la question de la provenance d’une lecture quand la liaison d’une commande change.** Dans TRCP A143, le cyan prédit pour le mélange cyan et gris apparaît. Le cyan seul aurait aussi expliqué cette couleur. Rattacher une observation à sa source et compter les valeurs différentes sont deux opérations distinctes.

## Comment retrouver une preuve

Le [catalogue des 119 automatismes](AUTOMATISMES.md) détaille pour chaque famille sélectionnée dans F un chemin de code de la base de référence, le signal qui le déclenche, la relation testée, le traitement du retour et une limite. La [table filtrable](automatismes.csv) reprend ces lectures. Pour consulter les entrées qui concernent un jeu, exécuter `python3 -B catalogue.py --jeu DICO`. Pour une famille de cohérence, essayer `python3 -B catalogue.py --piste C13`. Ces filtres se combinent. Un jeu associé à une famille n’atteste pas que toutes les branches de cette famille y ont servi.

La commande `python3 -B catalogue.py` relie chaque ligne à la famille, aux jeux et aux nombres de gestes de F, contrôle la présence de l’identifiant et les bornes dans le fichier source du checkout, puis compare le catalogue Markdown à la table. L’option `--ecrire` régénère le Markdown. Une relecture humaine reste nécessaire pour juger l’interprétation et la correspondance entre versions.

- [Jeux](jeux.csv) donne les 109 parcours F, les familles et critères par jeu avec leurs nombres de gestes, les récupérations séparées et les lectures retenues.
- [Familles](familles.csv) recense 119 familles de décision et 211 couples jeu–famille. [Critères](criteres.csv) recense les 609 identifiants de choix, leur distribution et un exemple projeté par identifiant. Le script privilégie une lecture commentée, puis un extrait du run, puis la première occurrence en ordre de jeu et d’action. Les deux tables décrivent les mêmes gestes. Une famille qui intervient dans un jeu ne peut pas être attribuée à un geste sur cette seule base.
- [Lectures](lectures.csv) contient **113 analyses rétrospectives de traces** sur 109 jeux. Ce sont les annotations d’entrée. [Preuves](preuves.csv) les relie aux champs de faits, à la raison, à l’attente et au retour de l’extrait disponible, puis aux textes projetés et aux empreintes. Les colonnes « projection » sont des explications dérivées. Elles ne certifient ni une anticipation émise avant le geste ni une influence causale. Les repères renvoient au niveau avant commande et au numéro global du geste dans le jeu.
- Les [14 pistes initiales](https://github.com/yannick-fontan-1981/sra-playground/blob/0c2634a4804f5fb460378167a07a6fa9df6dd436/docs/diagnostics/sic-coherences-attendues/familles.csv) servent à classer la relation examinée. Le rapprochement avec une famille C reste une interprétation. La piste supplémentaire « consensus » reste ouverte.

## Ce qu’il reste à couvrir

Les formulations dans la colonne de droite sont des exigences de preuve encore ouvertes pour les cas cités. Une lacune de l’extrait ne démontre aucune absence dans toutes les branches de SIC.

| Piste | Témoin local et limite | Généralisation à établir |
| --- | --- | --- |
| C01 Correspondance | HOLE A52 associe deux poches et un pigment à un exemple. | Réviser le seul attribut contredit si la forme et la couleur divergent. |
| C02 Complétude | CONN A66 et TICT A58 repèrent une case qui manque à une ligne. | S’abstenir si le vide est un séparateur compatible avec les régularités observées. |
| C03 Symétrie | AR25 A255 comporte des axes et des copies réfléchies. Les témoins rectangulaires de SYME A59 permettent plusieurs lectures. | Distinguer une réflexion d’une translation sur une cellule où elles divergent. |
| C04 Conservation | GIGO A57 transporte aussi sept pièces intérieures. | Déterminer quand l’invariant cesse et quelles liaisons restent valides. |
| C05 Continuité | PIPE A2 raccorde deux ouvertures. G50T A6 approche seulement le contact. | Relier une connexion visible à l’effet distant effectivement vérifié. |
| C06 Exclusivité | CASC A74 prévoit qu’une occupation retarde une arrivée concurrente. Le curseur se déplace. | Séparer une interdiction de partage d’un simple retard. |
| C07 Complémentarité | TRCP A143, SP80 A76 et TEQU A106 concernent une composition physique. | Distinguer deux sources malgré des valeurs égales et repérer celle qui manque pour répondre. |
| C08 Dépendance | M0R0 A210 et SS05 A356 motivent le maintien d’une commande. | Identifier quand relâcher et ce qui disparaît effectivement à la levée de l’appui. |
| C09 Utilité fonctionnelle | SIGN A4 teste une marque atteinte. WA30 A3 teste une attache suggérée par une bordure. | Reconnaître qu’un élément devenu accessible offre maintenant une action utile puis l’exécuter. |
| C10 Progression | SEQN A38 préserve les autres préfixes. SS08 A335 évoque les appuis mais modifie la sélection. | Conserver les acquis indépendants du geste en cours après une révision locale. |
| C11 Causalité | ZIPP A24 couvre la marque, WA30 A548 la manque, RECR A90 perd le suivi. | Réviser la prédiction exacte sans effacer le mouvement observé ni conclure après perte de suivi. |
| C12 Temporalité | EVAS A64 observe une exposition possible. FITE A58 réduit le risque immédiat. | Séparer mouvement, phase et délai quand la position observée est identique. |
| C13 Information | DICO A35 et MIND A70 calculent une réduction possible. UPST A1 départage deux essais par taille. | Distinguer la nouveauté d’une commande et celle de l’information que sa liaison actuelle fournira. |
| C14 But | SB26 A124 soumet une séquence déjà complète. REWI A31 essaie l’unique fenêtre compatible. | Séparer la satisfaction visuelle d’une condition et sa validation par une action. |
| Consensus | CATL A1, DNOI A48 et MEMO A44 rapprochent plusieurs modèles donnant la même réponse. | Décider malgré l’incertitude si tous les modèles donnent la même réponse, puis rouvrir le choix dès qu’ils divergent. |

## Portée exacte

La [campagne F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648) utilise le moteur `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Elle couvre 708 niveaux, 19 768 gestes et cinq réinitialisations. PRSM reste externe à F. La présence de 19 768 textes d’attente projetés ne signifie pas que SIC a formulé 19 768 prédictions. Pour 636 gestes, l’index ne fournit ni identifiant de critère, ni empreinte de choix, ni preuve citée reconnue.

Les 492 extraits de gestes du run couvrent 247 identifiants de critères. Parmi eux, 461 renseignent les faits et une raison, 73 une attente distincte. Les 314 extraits locaux d’ESCT, FT09 et SPOR restent exclus de ces comptes. Les lignes de projection F de ces trois jeux sont conservées. Les 113 lectures ciblées, dont au moins une par jeu, concernent 102 critères distincts renseignés. Elles ne constituent ni une revue de chaque geste ni une mesure de réussite.

| Statut des 113 lectures | Nombre | Interprétation |
| --- | ---: | --- |
| citée | 89 | Les faits ou le motif du choix mentionnent la relation locale. Une préparation ne prouve pas l’exécution du test annoncé. |
| implicite | 11 | Le rapprochement demande une inférence supplémentaire de l’analyste. |
| non couverte | 5 | Le critère invoqué à cet instant ne teste pas la relation examinée. Un autre moment du même jeu peut la mobiliser. |
| inconnue | 8 | Cinq gestes sans faits de choix dans l’extrait et trois exemples sans extrait de la même session. |

## Reproduire

Depuis ce dossier, avec Python 3.10+ et Git, exécuter `python3 -B inventaire.py`. Le mode normal vérifie les quatre tables dérivées sans les réécrire. L’option `--ecrire` les reconstruit après modification volontaire des annotations. L’option `--racine` indique un autre checkout contenant les objets Git figés.

Les [trois archives F](https://github.com/yannick-fontan-1981/sra-playground/tree/e11361eafc109901e2beeaf1a0eb017d51dd500e/docs/diagnostics/sic-choice-rationale-109) sont `candidate-f-official-report.json.gz`, `candidate-f-projection-exact-proof.json.gz` et `candidate-f-explainability-corpus.json.gz`. Le lecteur contrôle leurs identifiants Git, les jeux, les séquences et niveaux, les emplacements des extraits, la séparation des sessions et les deux empreintes des agrégats [G01](https://github.com/yannick-fontan-1981/sra-playground/tree/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-generalisation/G01). Il ne réextrait pas les journaux bruts des runners et ne juge pas automatiquement les interprétations. Aucune qualification nouvelle.
