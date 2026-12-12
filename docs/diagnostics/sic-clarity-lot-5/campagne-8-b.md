# Série B · Pièce active, charge et échange

La relecture porte sur 58 décisions de trois niveaux, avec 21 Why, 37 Check et 33 Observed proposés. Les mêmes 21 approches disposent déjà d’un Check et d’un Observed qui identifient chaque pièce. Ces deux champs restent inchangés. Leurs Why hérités annonçaient une réflexion ultérieure, y compris quand le prochain geste devait d’abord déplacer une charge. Le candidat distingue la direction immédiate, le nombre de mouvements encore prévus pour la pièce et l’effet du prochain contact ou de Space.

## SS06 · Niveaux 6 et 7

A255–262 puis A267–275. Les deux pièces empruntent successivement la même réflexion. Le rouge rejoint la ligne 13, colonne 12 à A261, puis arrive en ligne 9, colonne 8 à A262. À A267 la marque blanche passe à l’orange. La pièce rouge ne quitte plus son but en ligne 7, colonne 10 pendant que l’orange approche de la même case de lancement. Les huit premiers contrôles de position et de retour de ces deux trajets, à A261–262 et A274–275, nomment désormais les deux pièces et situent le premier retour simultané à l’image 3.

A297, A309–313. Après la sélection de l’orange, Down à A309 l’amène en ligne 5, colonne 13. Pour déplacer la charge depuis la ligne 6 jusqu’à la ligne 7, le plan prévoit de répéter Down. À A310 la pièce entre à la place de la charge, qui avance d’une case. Les Check A310–313 confrontent à chaque geste la progression des deux corps mobiles et le maintien du rouge. Les Observed hérités conservent les deux passages ouverts et la trace du motif. Le compteur de pixels du candidat ne permet pas de les remplacer. A314 forme une autre hypothèse, puis le diagnostic de l’appui masqué à A315 garde sa portée antérieure.

A325–326, A334–338. La réflexion relie la ligne 7, colonne 11 à la ligne 12, colonne 16. La pièce orange effectue ce trajet en premier. A334 déplace la marque de sélection vers le rouge. A335–336 préparent l’alignement, A337 le termine, puis A338 éprouve la réflexion. Les deux pièces sont suivies séparément.

## SS08 · Niveau 3

A94–98, A100, A105–111. L’orange prépare sa réflexion vers la ligne 16, colonne 14. Après A100, le contrôle précédent s’est trompé à A102. Le candidat qui compte les pixels modifiés ne restitue pas les deux positions constatées. Conserver les textes hérités à A102. À A106 les deux pièces échangent leurs positions, lignes 11 et 15 de la colonne 14. A107 sélectionne l’orange, A108 déplace la violette par réflexion tandis que l’orange reste à sa place. A109 sélectionne la violette. A110 explique que Left la place pour un échange avec une charge. À A111, Up la fait arriver en ligne 10, colonne 14 tandis que le motif de la charge apparaît sur son ancienne case en ligne 12, colonne 14.

A116, A120–121, A123, A125, A128–132. Après les changements de sélection, A128 prépare un second échange en ligne 12. À A129, Right inverse les positions de la violette et du motif de charge, colonnes 13 et 15. Comme à A111, le masque entier de neuf pixels est retrouvé à l’ancienne position de la violette, sur la même image que les deux pièces et dans le retour final. L’ouverture d’un passage reste indémontrée. A130 change la sélection. La réflexion de A131 déplace la violette, l’orange reste sur place. A132 rend la sélection à la violette.

A138, A143 et A148–150. Les sélections déplacent la marque blanche. Down à A148 prépare l’alignement de l’orange. A149 rejoint la colonne 13 de la ligne 12 puis Space à A150 transfère l’orange en ligne 14, colonne 15.

## Contrôle indépendant

Le script [verify-c8-b.py](verify-c8-b.py) relit les décisions depuis L1 et reconstitue les masques dans les images publiques. Il vérifie l’antériorité des observations citées, les positions, la marque et les deux cases des charges, puis confronte chaque champ au rendu Chromium avec `--rendered`. Sur les quatorze sélections, la marque change à la première image. Sur les quarante-quatre autres gestes, les deux positions attendues sont établies ensemble à la troisième image. Les lettres de commande et les coordonnées de contrôle sont propres à cet audit. Les compositions de production utilisent les données du plan et du retour.
