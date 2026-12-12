# Série 3 · Où le résultat change le plan

Douze propositions individuelles de **Observed** sur les [reçus C4](../campaign-4/sources.json). Les Why et Check gardent leur décision. Les trois lecteurs n'interviennent qu'après la commande, avec le choix capturé et le retour de ce geste. Les actions voisines servent à vérifier la lecture chronologique. Les coordonnées publiques sont données dans l'ordre colonne, ligne et commencent à 1.

## SS07 L7 · A347, A367 et relâchement A368

Reçu 16461656309, source `bfd83733`. Le [lecteur des commandes au sol](../../../../src/sic/observed-control-test.ts) exige les valeurs **avant et après** de chaque passage annoncé. Le moteur les fournit dans `readRelayPair` seulement si les deux motifs sont lisibles. La couleur commune motive l'essai. La garde de placement et la couleur ne suffisent pas à conclure à une ouverture.

- **A347.** Après la poussée A346, le Why hérité annonce un maintien. La composition dit plus prudemment que Space pourrait transférer la charge de (16, 6) au contrôle (13, 3) de même couleur que trois passages. Le Check conservé ajoute au contrôle hérité les positions d'origine et d'arrivée et le maintien de l'orange en (16, 5). Le premier candidat comptait 24 pixels. Le constat de concordance avec un aperçu visible ne suffisait pas non plus à prouver un transfert. Le texte hérité laissait la destination de l'objet incertaine. La grille mesurée sur les deux pièces et les passages est unique. Les motifs aux deux extrémités changent, mais le motif source ne se retrouve pas à l'identique. Le nouveau retour maintient cette incertitude. Les deux pièces gardent leur position, les passages (9, 6), (15, 10) et (12, 16) s'ouvrent, celui en (13, 16) reste fermé. A348 sélectionne la verte avant son déplacement.
- **A367.** A366 place la verte en (16, 11). Le Why conservé précise le passage de même couleur visé par l'essai de maintien, le Check compare ce pas et les accès. L'anglais hérité ne donnait que les deux positions. L'ancien candidat comptait 56 pixels. Le nouveau retour localise l'arrivée de la verte sur (16, 10) et l'immobilité de l'orange. Le passage (13, 16) s'ouvre et trois autres restent ouverts.
- **A368.** Le Why et le Check composés distinguent le relâchement du maintien évoqué par le Why hérité. La verte passe en (16, 9). Trois passages visibles, dont (13, 16), restent ouverts, celui en (10, 13) reste fermé. Le groupe visible diffère de celui d'A367. Cette comparaison immédiate ne prouve aucune règle permanente. Le retour C7 reste inchangé. A369 rend la main à l'orange.

Les preuves d'ouverture éclairent directement l'essai. L'énumération des sites à A347 et le classement peu explicite des options à A367 restent difficiles pour une première lecture.

## BP35 L1 · A3–4, origine de route et centre du pas

Reçu 16460795533, source `bdb3c184`. Le [lecteur latéral](../../../../src/sic/observed-motion.ts) conserve les conditions d'A1–2. La suite après A2 a pour origine native (27, 39) pour **toute** la route. Aux indices 1 et 2, le dernier retour doit confirmer la continuation du couloir. Le pas issu de l'indice et de la cible vaut six pixels et doit être compatible avec les tuiles adjacentes. La vignette entière n'apparaît qu'une fois dans chaque image.

- **Why et Check.** Les textes hérités annonçaient la progression vers l'ouverture native (45, 39). Les Why conservés rappellent le retour précédent et le rôle du couloir vers (46, 40) en pixels publics. Les Check visent successivement (40, 40) et (46, 40).
- **Observed A3.** La formulation héritée confirme la colonne native (39, 39). L'ancien candidat suit le coin public du motif de (32, 38) à (38, 38). L'origine des vignettes natives est (31, 37) puis (37, 37). Le nouveau texte suit le centre public de (34, 40) à (40, 40) sur cinq images. Les abscisses après commande sont 36, 37, 39, 39 et 40.
- **Observed A4.** Le texte hérité donne l'arrivée native (45, 39). Le candidat comptait 1 141 pixels. Aucune translation native n'est isolée. Le lecteur suit la fenêtre intérieure de la tuile, de coin natif (37, 37) puis (43, 37). Le centre public passe de (40, 40) à (46, 40) en cinq images. Dans l'animation de 25 images, le motif atteint (46, 22) à l'image 14 puis revient en (46, 40) à l'image 23. C'est une position à l'écran. Aucun déplacement vertical durable ni retrait d'obstacle ne découle de cette animation. A5 essaie le retrait de la tuile en (46, 34).

Les deux retours emploient désormais le même point de référence que le Check. Le Why conserve une répétition sur le rôle de l'ouverture. L'animation ne permet pas de distinguer à elle seule l'impact d'un défilement.

## SK48 L2 · A52, une arrivée exacte dans une disposition fausse

Source `bdb3c184`. A51 confirme le retrait du support. A52 change de modèle de travail et tente une approche avant poussée. La lecture de la pièce bleue comme élément contrôlé appartient à cette hypothèse locale.

- **Why.** Le candidat parle d'une position requise derrière une pièce mobile. L'anglais hérité, conservé en orange, précise l'approche en deux pas, la poussée de (3, 4) vers (3, 3) et la cible ultérieure (5, 3).
- **Check.** Les deux formulations attendent l'arrivée du bleu en (4, 5) et l'immobilité des autres pièces. La composition blanche précise que l'orange en (3, 4) est l'une des pièces qui doivent rester en place.
- **Observed.** L'hérité annonçait l'abandon du trajet. L'ancien candidat comptait 192 pixels. La garde `joint_occupation_contradicted` peut aussi signaler une scène illisible. Le [nouveau lecteur](../../../../src/sic/observed-joint-contradiction.ts) vérifie la projection, les boîtes capturées et les deux copies uniques des motifs complets sur les grilles. Le bleu quitte (4, 4) pour (4, 5), comme prévu. L'orange passe en (3, 5) au lieu de rester en (3, 4). Il occupe donc précisément la position préparatoire nécessaire au bleu. Le moteur [écarte cette route depuis cette configuration](../../../../src/sic/transport-contact.ts). A53 reprend le modèle du support et le déplace vers le haut. Cette décision suivante ne sert pas à expliquer A52.

> The blue piece reached the projected position at row 5, column 4. SIC expected that the orange piece would stay at row 4, column 3. It moved to row 5, column 3. SIC cancelled the planned route because the next push required the blue piece at row 5, column 3.

Les [contre-épreuves](motion.test.mjs) varient le sens, les couleurs, la taille et les positions. Une continuation périmée, un doublon, une animation interrompue, un passage sans double mesure, un transfert indémontrable ou une projection incohérente ne doivent jamais produire un tel constat par analogie.

### Autres continuations relues sur BP35

Sept constats supplémentaires en cinq images. Les Why s'appuient sur le retour précédent. Les Check donnent le centre attendu. En L1 A7 et A13 le centre rejoint respectivement la colonne 34 depuis 40 et depuis 28. En L2 A37–38 vont de 22 à 28 puis 34, A42 de 28 à 22 et A61–62 de 46 à 40 puis 34. La ligne publique vaut 40. Chaque ancienne observation héritée retranchait une unité aux coordonnées publiques. Le candidat de déplacement du motif situait le coin deux pixels plus haut et à gauche. Le lecteur mesure le centre à chaque image et rend les mêmes coordonnées que le Check. Aucun aller-retour vertical dans ces sept cas.
