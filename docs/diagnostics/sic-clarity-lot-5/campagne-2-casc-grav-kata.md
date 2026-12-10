# CASC, GRAV et KATA · Quand le retour devient-il utilisable ?

Les 12 décisions voisines étendent la lecture de quatre gestes par jeu. Quatre décisions déjà lues servent de témoins. Le [reçu natif 48645959230](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) provient de `794863722c106153cb72ec2b82d3593aeeb1bf1a`, archive `reader-CASC,GRAV,KATA,TRCP,MOTO-1`.

Pour les 16 décisions, les 48 textes affichés correspondent à `fields.json` et `side-by-side.json` après retrait de l’étiquette orange. Les champs composés figurent parmi leurs candidats. Le statut et la couleur calculée concordent dans chaque relevé Chromium. Les 13 transitions internes aux trois extraits relient le retour d’un geste à la décision suivante. Les comptes ci-dessous concernent les 12 ajouts. Les images et les liens sont dénombrés dans le panneau archivé, sans présumer ici d’une nouvelle vérification pixel par pixel ni de leur ouverture.

| Jeu | Décisions ajoutées | Why blancs | Check blancs | Observed blancs | Images | Liens | Note maintenue |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| CASC | L5 A65–66 et A69–70 | 4 | 4 | 4 | 16 | 17 | 3,7/5 |
| GRAV | L2 A19–20 et A22–23 | 4 | 4 | 4 | 12 | 4 | 3,7/5 |
| KATA | L3 A20–21 et A23–24 | 4 | 4 | 1 | 12 | 31 | 3,8/5 |

Les 33 blancs de ces ajouts étaient déjà actifs. Les trois autres Observed restent orange. Aucun gain à comptabiliser. Les quatre témoins antérieurs conservent leurs deux blancs et dix orange au total.

## CASC · L5 A65–70

- **Why**. A65 et A66 situent le relais en (29, 30), les deux branches et le but du déplacement. A67 et A68 interrompent cette approche. Le composé décrit longuement une poussée et perd le repère de la pièce en ligne 10, colonne 8. L’hérité reste plus précis. A69 reprend l’approche avec deux commandes prévues. Le lecteur doit encore déduire pourquoi SIC abandonne le test de contact.
- **Check**. Les quatre positions prévues du curseur sont explicites en A65, A66, A69 et A70. A67 et A68 n’ont aucun Check composé. Le second doit vérifier séparément la pièce et l’objet qu’elle touche.
- **Observed**. Le retour à (33, 38) puis à (29, 38) serait réduit à un motif anonyme. Les effets enregistrés d’A67 et A68 sont disponibles dès leurs retours respectifs. Les références avant et après coïncident avec les deux décisions, malgré l’absence de `proof.after`. En A68 l’arrivée de la pièce contrôlée est confirmée, le déplacement de l’autre objet en colonne 7 reste incertain. A70 confirme le curseur sur le relais sans lui attribuer l’effet du relais.

## GRAV · L2 A19–23

- **Why**. Les deux premiers clics testent le jaune puis le vert suivant les tailles comparées, 111 contre 96 pixels puis 96 contre 15. L’hérité d’A21 relie leur absence d’effet au choix de Down, déjà efficace au niveau précédent. Le candidat omet ces essais infructueux. Après la modification, A22 teste le rouge en (32, 7) par taille et A23 le rouge en (18, 23) par ordre d’essai.
- **Check**. Les clics distinguent réaction locale, autre région, animation, grille stabilisée et commandes. A21 conserve le contrôle hérité faute de candidat.
- **Observed**. Les quatre clics laissent la grille et les six commandes inchangées. Le retour d’A21, apparié dès A21, situe une forme verte semblable 28 pixels à gauche et 32 plus bas. Il réserve le jugement sur son contrôle direct. « 139 pixels changed » perd les deux renseignements.

## KATA · L3 A20–24

- **Why**. A20 relie le choix de la pièce bleue de cinq cellules en (33, 3) à l’espace en (3, 13) et aux commandes retenues du niveau 2. Down puis Down précèdent deux Left. La longueur restante passe de sept à quatre commandes.
- **Check**. A20 sépare la couleur de sélection, la position et la forme. Les contrôles suivants ciblent (33, 8), (33, 13), (28, 13) et (23, 13), la silhouette et la stabilité des pièces déjà posées.
- **Observed**. A20 confirme le passage au blanc sans déplacement. A21–24 ne donnent dans le composé que 150 ou 151 pixels modifiés, ou la confirmation générale de la prévision. La première inscription des quatre retours détaillés dans `acquiredState.trace[].recorded_returns` arrive à **A28**. Les quatre paires avant et après correspondent aux gestes et les effets coïncident avec les textes hérités. L’appui sur la prévision précédente dans le Why suivant ne remplace pas cette preuve. Garder l’orange et mesurer directement les contours au retour de chaque geste avant de réévaluer ces champs.

Ces constats élargissent l’échantillon sans modifier le code. Les notes restent partielles. La priorité porte sur la distinction entre le curseur et l’objet en CASC, le motif de la reprise directionnelle en GRAV et l’heure de disponibilité des observations en KATA.
