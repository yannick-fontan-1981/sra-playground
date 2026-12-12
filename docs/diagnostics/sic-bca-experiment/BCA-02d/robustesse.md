# Peut-on reconnaître les mêmes commandes ailleurs ?

[Contrôle](robustesse.mjs) · [Reçu](robustesse.json) · [Observateur](veille.mjs)

**La position change sans faire perdre le rôle. Une retouche d’un seul pixel peut pourtant inverser le choix.**

## Changer la présentation

Nous reprenons les observations et les huit gestes imposés de chacune des deux histoires publiques A et B. Les quatre rotations, avec et sans réflexion, se combinent à trois palettes. Les deux permutations non triviales déplacent aussi le fond. Les points suivent la transformation des grilles. Le correcteur arrondit le centre après transformation des rectangles de largeur ou hauteur paire.

Les 48 reprises, témoins d’origine compris, réussissent chacun des neuf contrôles. Pour A1 et A6, le calcul relie le lecteur au bon emblème et propose le centre attendu. Après l’envoi historique, la preuve renvoie aux deux vues et au point envoyé, situe le motif et subsiste après A8. Le retour proposé après chacune des lectures et le centre d’ouverture après A8 suivent la transformation. C’est un contrôle de géométrie sur deux histoires connues. Le banc n’exécute aucune commande dans une version transformée du jeu.

## Faire échouer les indices un à un

Les modifications suivantes portent sur la dernière grille du préfixe. Chaque raison antérieure est comparée au témoin. Sur les reçus modifiés, seule l’empreinte de la vue rendue change dans le fait conservé. À A8, les deux faits restent identiques.

| Instant et modification | Proposition dans les deux histoires |
| --- | --- |
| Après A1, supprimer le bouton de retour | Aucun candidat. |
| Le déplacer vers la gauche | Essayer (15,55). |
| Ajouter une copie à droite | S’abstenir entre (15,55) et (47,55). |
| Après A6, présenter les deux copies du bouton qui a ramené au pupitre à A5 | Les deux reproduisent la commande connue. L’hésitation subsiste. |
| Changer un pixel au centre de la copie de gauche, puis dans un essai distinct au centre de celle de droite | Choisir la copie restée intacte, à droite puis à gauche. Une décoration qui reproduit exactement l’ancien bouton pourrait ainsi l’emporter sur une commande retouchée. |
| Après A8, conserver le cadenas d’après A5, avec les deux marques de visite | Le centre (31,52) est repéré. Son essai reste suspendu. |
| Sur ce cadenas, changer uniquement le pixel (31,53) | Essayer (31,52). Si le banc renvoie ensuite la même grille, suspendre ce centre en conservant les deux preuves. |

Le dernier contraste explique précisément le signal utilisé. L’observateur détecte un changement dans une enceinte isolée. Il suffit d’une variation d’encre, même sans flèche. Un voyant passif coûte donc un essai dans le montage. Réciproquement, une ouverture silencieuse sans variation de pixels peut passer inaperçue. Le retour inerte est stipulé sur copie. Les résultats sur ces images ne constituent ni des crédits du jeu ni des fréquences attendues sur une nouvelle interface.

Dans BCA-02d, exécuter `node robustesse.mjs | cmp - robustesse.json` sous Node 24.
