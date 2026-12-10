# ISOS — Quelle face choisir pour poursuivre la construction ?

Le [reçu de 33 commandes](../native-73aa8ed0/ISOS-receipt.json) provient du [run 48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121), source `73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817`. Les [six préfixes et la trace](../native-73aa8ed0/ISOS-route-comparison.json) concordent avec F. Aucune récupération.

Le [catalogue](ISOS-editorial-73aa8ed0.json) relie chaque comparaison à la [preuve native](../native-73aa8ed0/ISOS-source-proof.json.gz). **6 champs admis et 93 orange.** Les 33 Observed restent orange. Les coordonnées du texte sont comptées à partir de 1, colonne puis ligne.

| Niveau | Actions | Why admis | Check admis | Décision à suivre |
| --- | --- | --- | --- | --- |
| 1 | A1–3 | Aucun | A1 | A1 teste la première forme. A2 mesure la montée. A3 réemploie les six pixels mesurés. |
| 2 | A4–7 | A7 | Aucun | A5 élève le sommet. A6 teste le côté vert. A7 prolonge cette branche une dernière fois. |
| 3 | A8–12 | Aucun | Aucun | Après la montée d’A9 et la branche rouge d’A10, A11 reprend la montée et A12 reprend la branche. |
| 4 | A13–17 | Aucun | Aucun | A14 teste le vert. A15 élève la nouvelle pièce. A16 réemploie le vert d’A14, puis A17 le bleu d’A15. |
| 5 | A18–24 | A20, A22 | Aucun | SIC élève deux fois le sommet, prolonge deux fois la branche rouge puis ajoute une couche devant une autre. |
| 6 | A25–33 | A28, A32 | Aucun | SIC agrandit le côté vert puis élève la pile de droite. Après les deux ajouts rouges d’A31 et A32, A33 élève celle de gauche. |

## Trois liens que le lecteur doit pouvoir suivre

**A1–3.** Le Check admis relie le point cliqué (34, 24) au cadre blanc de l’exemple qui commence en (3, 46). Le sommet bleu apparu au clic a le même contour de 26 pixels. Les deux côtés comptent 25 pixels chacun. À A2, le candidat résume le retour ainsi.

> 89 pixels changed. The return supported the prediction after Click.

L’hérité conserve la mesure nécessaire pour choisir A3.

> The top rose by 6 pixels. The sides extended upward by the same amount and kept their widths and bases.

Le sommet passe des lignes 22–26 à 16–20. Les côtés rouge et vert gardent chacun leur largeur de cinq pixels et leurs bases aux lignes 32 et 31. A3 reprend donc le clic sur le sommet déplacé en (34, 18). Dans la première image du retour, le sommet occupe les lignes 10–14 et les deux bases restent fixes. Les Why d’A2 et A3 comparent les côtés à la hauteur de toute la référence. L’hérité conserve la comparaison entre côtés correspondants. Le Check d’A3 a bien la valeur attendue, mais ses trois propositions rendent les invariants difficiles à retrouver.

**A6–7 et A10–12.** À A7 le Why donne le précédent A6, la face verte en (38, 22) et le dernier ajout nécessaire. Le Check invite à regarder en (24, 7), à l’extérieur des faces, tandis que les changements colorés se situent entre (36, 19) et (46, 29). Le premier champ passe, le second reste orange. À A12 la face rouge pertinente a été essayée à A10. A11 a utilisé le bleu. « The earlier return » ne suffit plus à désigner l’essai. Le même problème se retrouve à A33, où la preuve de la montée bleue remonte à A30.

**A21–24.** Le quatrième et le septième placements partagent la position projetée `[-6, -9]`. A24 utilise le côté vert encore visible en (26, 16). L’ajout se fait devant la couche posée à A21. « Before the earlier layer » suggère un ordre temporel et « prepare the next placement » laisse attendre un autre geste. La première image du retour montre déjà les 299 pixels colorés attendus, dont 51 ont changé de couleur ou de présence par rapport à l’état précédent.

## Vérifications et note

Les 66 empreintes publiques, les 32 raccords, les 99 empreintes des textes composés et les 33 recompositions depuis les faits capturés concordent. Les six formes initiales ont les mêmes pixels colorés que l’exemple après translation. Les masques bleus d’A2 et A3 se décalent de six lignes. Les côtés gardent leurs bornes horizontales et leurs bases. Pour les 30 décisions de L2 à L6, les couleurs et positions capturées dans `expectedColoredPixels` correspondent exactement aux pixels colorés de l’espace de travail dans la première image du retour. Le coin obtenu par les deux minima de ce masque est à chaque fois en dehors des pixels de la forme. Les cinq références explicites à une action antérieure correspondent au retour du même type de face.

**2,8/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2,5** pour les faces identifiables malgré les répétitions et les coins vides. Fidélité **2,5** pour les mesures et les précédents, avec une ambiguïté sur la superposition et la hauteur comparée. Enchaînement **1,5** pour la perte de la mesure et des effets obtenus. Preuves **2,5** pour les bons points de clic qui contrastent avec les renvois imprécis aux changements attendus. Couverture candidate **5** sur 17/17 moments mécaniques (11 variantes de Why et bornes), puis 29/29 en ajoutant tous les choix latéraux et ceux qui ont une référence de face antérieure. La note F de 2,0/5 portait sur trois échantillons.

**Suite exacte** — Prendre un point appartenant à la face qui doit changer, conserver le déplacement mesuré à A2 et désigner le dernier témoin de la même face, y compris après un autre clic. Distinguer à A24 la superposition de l’ordre des gestes.
