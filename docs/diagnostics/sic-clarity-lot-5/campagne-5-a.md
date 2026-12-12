# Campagne 5 · Série A · Que faut-il recalculer ?

Sept verdicts négatifs portent sur la scène. Dans les sept cas, les deux pièces arrivent aux positions prévues sur la troisième et dernière image. La marque de sélection reste sur la pièce commandée. Vérifier ensemble les deux corps, le départ libéré, la marque et le plateau final permet de conserver ces positions lors du calcul suivant. Un changement dès la première image peut encore être transitoire. Seul le retour final permet de tester une prévision d’arrivée.

## Lecture des retours et des gestes suivants

Les coordonnées ci-dessous se lisent **ligne, colonne** à partir de 1. La comparaison porte sur 13 décisions de 5 niveaux, dont 7 retours refusés, et 16 témoins. Les textes et couleurs de campagne 4 proviennent des clichés Chromium après admission. Le bandeau des lecteurs antérieurs à l’admission ne fait pas foi pour la couleur finale.

**SS09 L8 A716–717.** Le Why doit situer l’alignement futur en (11,12). Le Check compare les deux pièces. À A716 la magenta passe de (8,12) à (7,12), l’orange reste en (5,18). Aucun pixel du passage (8,7) ni du contrôle (14,5) ne change pendant les trois images. Le réflecteur en (5,12) change temporairement de pixels, puis retrouve son aspect initial. Celui en (8,6) reste identique.

L’écart mesurable concerne le motif prévu immobile en (9,10). Une recherche exhaustive du carré de neuf pixels dans chaque image trouve une seule occurrence avant le geste, puis une seule dans chacune des deux premières images. Son coin supérieur gauche passe du pixel (30,27) au pixel (30,26), puis (30,25) en coordonnées x,y à partir de 1. **L’image 1 donne le premier décalage. L’image 3 ne contient plus aucune copie exacte du motif** et réfute son maintien visible. On ignore si la forme sous-jacente se déplace, change d’aspect ou devient masquée. Le nouvel Observed rend les deux moments distincts et conserve la mesure des pièces. À A717, Down ramène effectivement la magenta en (8,12) sur la nouvelle approche de (11,12). Le retour vers l’ancienne case ne démontre aucune inversion des commandes.

**SS08 L4 A160–161.** L’orange avance de (8,6) à (8,7), la violette reste en (5,4). La case d’arrivée couverte fait partie des appuis prévus. Le Check doit garder l’autre pièce. Le calcul suivant conserve le contrôle à éprouver en (8,9) et prépare l’orange en (8,8).

**SS08 L7 A381–382.** Le Why garde les 18 déplacements restants de la violette. Le Check situe aussi l’échange de motif. La violette quitte (10,5) et arrive en (10,13), l’orange reste en (12,3). La case du contrôle (10,5) change pendant l’échange et les passages (13,12) et (15,17) restent visuellement identiques sur les trois images. Un contrôle marqué ne suffit pas à établir quel rôle le lecteur reconnaît sous la nouvelle empreinte. A382 déplace la marque de sélection sur l’orange, sans déplacer les deux pièces. Écarter l’explication qui attribue le refus à l’arrivée de la violette.

**SS08 L7 A390–392.** Les Why associent Down, Down, Right aux arrivées successives en (13,13), (14,13) et (14,14). L’orange reste en (14,4). Les Check conservent les deux positions. Le contrôle (10,5) et les deux passages restent identiques pendant A390 et A391. La violette recouvre le motif en (13,13) puis le découvre exactement. La prévision d’A390 conserve cet appui. Celle d’A391 l’omet et celle d’A392 le retrouve. Ces deux prévisions ultérieures servent à relire la séquence, sans alimenter l’Observed antérieur. La lecture native du retour est nécessaire pour distinguer une absence de reconnaissance d’une disparition physique.

**SS06 L4 A188–189.** Le Why garde le nombre de déplacements de la rouge vers sa destination. Le Check prévoit la rouge en (10,15) et l’orange en (11,6), sans passage à comparer. Les deux positions sont confirmées, puis Down conduit la rouge en (11,15).

**SS06 L7 A315–316.** La cible intermédiaire (7,11) explique l’approche pour la réflexion future. L’orange atteint (11,13), la rouge reste en (7,14). Les passages (10,11) et (14,16) ne changent dans aucune image. Down fait ensuite avancer l’orange en (12,13). Rester prudent sur les appuis sous les pièces.

## Conditions de composition

La capture du retour lit les groupes avant tout nouvel apprentissage. Si la lecture s’écarte de la prévision, on compare les listes de charges, réflecteurs, motifs et appuis. Pour localiser un seul écart, il faut les mêmes deux pièces, une seule différence d’appartenance, des pixels effectivement changés et la concordance du plateau final avec l’image d’arrivée. « SIC did not confirm » exprime une limite de reconnaissance. Une absence de preuve ne justifie aucune disparition. La branche du motif unique exige en plus une translation exacte à chaque image intermédiaire et l’absence de toute occurrence au retour. Aucun choix de commande, de garde ou de modèle n’est modifié.

SS08 A337–338 reste la référence pour distinguer les images des pièces et celles des ouvertures. Témoins supplémentaires sur SS08 A218 et SS09 A303, A313 et A466–476. Les tests dans `tests/sic-relay-mismatch.test.ts` couvrent une lecture manquante, une région inchangée, plusieurs écarts, l’ordre des acteurs, la duplication d’un motif et son retour final.

## Reproduction

Lancer `python verify-c5-a.py ss06.zip ss08.zip ss09.zip --browser dossier --out audit.json` avec les ZIP reader et le répertoire des clichés Chromium admis. Pour la campagne 4 ajouter `--baseline`. Sans `--browser` le script vérifie le premier affichage et les candidats disponibles avant admission. L’audit externe juxtapose les formulations héritées, composées et affichées pour chaque champ, les mesures par image, les groupes et le geste suivant. Les données machine utilisent des couples x,y à partir de zéro.
