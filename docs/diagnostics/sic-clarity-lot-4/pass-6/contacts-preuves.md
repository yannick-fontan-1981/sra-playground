# Contact, changement de cible et résultat

Base de comparaison fa8709a3. [GABA](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243130/job/149615103675) et [SC25](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243130/job/149615103557) sont relus avec les trois champs anglais sur chaque geste. Les propositions ci-dessous dépendent des mesures du nouveau gel.

## GABA

À A346, le retour laisse la pièce en (55, 14). La marque centrée en (55, 9) ne prédit aucune arrivée nouvelle. Le Why d'A347 distingue un indicateur de cinq pixels de large et un autre d'un pixel au même centre. Conserver cette distinction et le lien avec le témoin antérieur. Aucune variation de largeur d'une image à l'autre n'est établie.

Les appariements de même largeur peuvent désormais s'appuyer sur deux couleurs que le texte sait réellement nommer différemment ou sur le nombre de pixels des deux masques visibles. Ce nombre appartient à la forme utilisée pour reconnaître le rôle. Il est invariant par rotation et réflexion. Chaque rôle doit être présent une seule fois au centre annoncé. Si deux silhouettes ont même largeur, même nombre de pixels et même nom de couleur, aucune comparaison visuelle supplémentaire n'est proposée. Garder l'orange en cas d'ambiguïté.

A357. A356 n'a coloré qu'une des quatre tuiles. Down ferait entrer la tuile tenue dans une case occupée. Le détour prépare Down depuis la première colonne. Les deux approches de la position de lâcher coûtent chacune neuf pas. La composition abrège cette égalité pour deux départs distincts vers la même position et conserve les 91 commandes du parcours complet le plus court parmi ceux comparés. Aucune préférence de coût n'est attribuée à Left sur Right. Conserver la réserve si la répétition des coordonnées nuit encore à la compréhension.

## SC25

A152. Le détecteur a reconnu la position de la pièce contrôlée à la ligne 4, colonne 9 avant d'échouer à établir le changement prévu pour le second objet. Le retour transmis identifie à la fois le lieu atteint, le rôle et la ligne 3, colonne 9 comme arrivée **prévue** de l'objet. Ne pas déduire un transport du motif déplacé. Proposer cet Observed si l'arrivée du personnage et l'incertitude restent toutes deux lisibles.

A153. La projection (35,5 / 10,5) diffère du centre de la marque (35,5 / 11). La fin officielle ne localise pas le contact. La nouvelle lecture exige un témoin de position avant le geste, sans image de contact, et un unique changement connexe dont le centre coïncide avec l'ancienne position du personnage. Les empreintes des deux plateaux, le niveau et les révisions doivent concorder. Un changement visible entre deux coins délimite une région, sans établir un trajet. Proposer le retour si cette région, la destination prévue, le contact non confirmé, la progression et la règle ouverte sont tous présents. Préserver les Why A152–153 et évaluer les Check indépendamment.

## Tests

70 contrôles locaux dans six fichiers, dont cinq déjà employés pour la passe 5. Les trois nouveaux cas de sic-lot4-contact-evidence-pass6 testent deux masques de même largeur puis l'ambiguïté et l'absence, une arrivée avec déplacement non confirmé puis une cible incohérente, et une progression sans image du contact puis trois contre-exemples. Le test de sic-cargo-expectation rejoue le constat de changement partiel et la révision du trajet depuis un reçu natif.
