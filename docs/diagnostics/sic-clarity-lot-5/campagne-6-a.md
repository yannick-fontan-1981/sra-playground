# Série A · Ce que recouvre la pièce

Source de la mesure initiale [48700193413](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193413), `817d3b1b`. Le rendu de départ est celui de [48704951002](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704951002), extrait dans `campagne-5-positions.json`. Les coordonnées sont données en ligne, colonne à partir de 1.

## Mesure chronologique

Les trois décisions annoncent deux positions et le maintien de tous les groupes. Sur chacune des trois images publiques, **seules les cases de départ et d’arrivée changent**. Les nombres du tableau comptent les pixels différents de l’image avant le geste, image par image. Dès l’image 1, un seul pixel de la case d’arrivée change. À l’image 3, cinq pixels de cette case sont remplacés par le corps de la pièce et sa marque de sélection. Ces cinq pixels coïncident exactement avec le masque. Les quatre coins gardent leur couleur. L’autre pièce et les objets secondaires restent visuellement stables pendant toute l’animation.

| Décision | Pièce et arrivée | Pixels différents aux images 1, 2 et 3 | Éléments inchangés hors du déplacement |
| --- | --- | --- | --- |
| SS06 L4 A188 | Rouge (10,15) | 9, 13, 10 | Orange (11,6), charge (11,13), réflecteur (11,14), appuis (10,12–13) |
| SS06 L7 A315 | Orange (11,13) | 7, 9, 10 | Rouge (7,14), charge (5,12), réflecteur (12,12), appui (7,10), passages (10,11) et (14,16) |
| SS08 L4 A160 | Orange (8,7) | 7, 9, 10 | Violette (5,4), charges (10,10) et (14,17), réflecteur (14,11) |

Aucun contrôle individuel n’est attaché aux deux passages. Les deux autres prévisions ne désignent aucun passage. La marque reste sur la pièce commandée. À SS06 A188, la case de départ laisse apparaître une empreinte différente de celle de l’appui d’arrivée. À A315, le départ montre le même dessin que l’arrivée avant le geste. Ces comparaisons d’aspect n’établissent aucune modification physique du sol.

**Quel fait est réfuté ?** Le retour natif refuse la configuration globale et clôt la séquence. Les deux positions prévues sont vérifiées. Aucune des trois preuves ne contient de relevé indépendant `reading`. Dans `record`, le relevé détaillé est joint lorsqu’une pose est lisible et diffère de la pose attendue. Son absence laisse ouvertes plusieurs possibilités, dont une pose indisponible ou un refus lors d’un autre contrôle. La première différence de pixels à l’image 1 ne réfute aucune condition du plan. L’image 3 ne permet plus de lire directement le motif complet de l’appui. Rien ne prouve sa disparition, une perte de reconnaissance de ce rôle par SIC ni un lien causal entre le recouvrement et le refus. Pour distinguer les causes, la prochaine mesure utile est le premier contrôle qui échoue dans `after`, avant le traitement différé de la séquence.

## Décisions éditoriales

**Why.** À SS06 A188, le trajet prévoit dix autres mouvements de la rouge vers (9,8). A189 repart de (10,15), descend en (11,15) et annonce neuf mouvements. À A315 puis A316, la cible d’alignement (7,11) reste pertinente pour le transfert futur. A316 descend en (12,13). À SS08 A160, l’essai reste prévu en (8,9). A161 conduit l’orange en (8,8) pour préparer ce test. Les nouvelles décisions confirment la reprise depuis les positions mesurées. Elles ne servent jamais de preuve au retour précédent.

**Check.** Les trois contrôles composés confrontent le mouvement et le maintien de l’autre pièce. Ils restent appropriés. Le relevé incomplet ne justifie aucune promesse de reconnaître ce qui sera recouvert.

**Observed.** La version héritée décrit le mouvement et l’immobilité du partenaire. Le rendu blanc de campagne 5 date le mouvement, précise le refus global et situe le départ du prochain calcul. La nouvelle composition conserve ces acquis et indique où le lecteur ne peut plus voir l’empreinte initiale. Pour SS08 A160, elle ajoute « The orange piece covers the pattern of the expected foothold at row 8, column 7. » Il s’agit de trois améliorations candidates de textes blancs. Aucun changement de couleur n’est demandé.

Le producteur exige un appui prévu avant et après, aucune autre affectation prévue sur cette case, un motif initial non uniforme et exactement le masque recouvert à l’arrivée finale. Un relevé indépendant de groupes garde la priorité. Les cas de SS08 A381 et A390–392 conservent ainsi leur distinction entre motif, appui non reconnu et reprise. SS09 A716–717 conserve la première translation du motif unique à l’image 1 puis l’absence de copie à l’image 3.

## Reproduction

Exécuter `python verify-c6-a.py SS06.zip SS08.zip SS09.zip --browser DOSSIER --out mesures.json` depuis ce dossier avec les ZIP natifs et le répertoire des clichés Chromium admis. On peut aussi lire directement les ZIP Chromium avec `python verify-c6-a.py --rendered verified-links-1.zip verified-gates-1.zip verified-relay-1.zip`. Ajouter `--baseline` uniquement pour la campagne 5. Le contrôle reprend les 13 décisions sur 5 niveaux et les 16 témoins de `verify-c5-a.py`, dont SS08 A218 et A337–338 et SS09 A303, A313 et A466–476. Les trois comparaisons de masques complètent ces contrôles. Le bilan de campagne fait foi pour les validations exécutées et le nombre de changements publiés sur la branche.

**Contrôles locaux.** Le mode `--baseline --rendered` de campagne 5 valide les 13 décisions et 16 témoins. Les deux tests de `tests/sic-relay-mismatch.test.ts` passent sous Node. Sur les sept retours négatifs archivés, l’appel direct du nouveau producteur avec les choix, reçus et images de campagne 5 localise uniquement les trois recouvrements du tableau. Cette projection locale ne contrôle ni les couleurs ni les liens du nouveau rendu.
