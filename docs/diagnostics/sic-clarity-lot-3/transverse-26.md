# Série 26 — Réglages, modèles, croisements et matière

## Domaine relu

Les journaux de lecture et les preuves natives S25 des groupes 2, 3, 4 et 7 permettent de distinguer quatre familles. Le dénombrement ci-dessous décrit les entrées de la relecture. Les propositions qui suivent sont subordonnées au contrôle des signatures, des images et du rendu dans le Resolution Summary.

| Jeu | Gestes | Blancs S25 | Observations à contrôler |
|---|---:|---:|---|
| SU15 | 122 | 49 | Après A22, 20 fusions confirmées et 20 rapprochements simples du stock réparti. Un autre rapprochement modifie le surplus. |
| SYME | 78 | 161 | 37 choix initiaux à trois modèles, 5 prolongements à trois modèles. Les autres décisions reposent sur une correspondance unique. |
| TN36 | 138 | 105 | 99 réglages, dont 70 munis du nombre de réglages par instruction. La vérification complète de l’ordre des réglages et des preuves retient 60 cas. Les choix avec pause ou danger ont leur justification particulière. |
| WEAV | 199 | 136 | 19 avancées avec deux couleurs identiques, 56 avec deux couleurs distinctes, 75 sans autre trait mesuré. Un essai de croisement immobile. |

## Ce que le lecteur peut vérifier

- **TN36.** La lecture parcourt les colonnes et les interrupteurs du haut vers le bas. Elle exige que le clic corresponde au premier écart entre le programme actuel et le programme voulu, puis recompte les écarts locaux. À A65, six changements restent à faire pour l’instruction 6, qui prépare la couleur violette. À A70, l’activation du dernier interrupteur achève le motif. La pièce n’a pas encore changé de couleur. Le retour signé exige l’activation réellement observée, la pièce intacte et le contrôle natif des autres réglages. Les changements de taille ou d’orientation ne décrivent que le rôle de l’instruction lors de l’exécution.
- **SYME.** À A49, trois modèles donnent la même couleur verte pour la cellule bleue en (17, 43). L’ordre des colonnes puis des lignes départage dix corrections à égalité. Le clic reste un essai. À A55, les trois clics indépendants antérieurs à partir du cyan n’ont encore jamais donné le rouge attendu. Le décompte des effets observés est indépendant du nombre de modèles. La formulation longue reste disponible pour les préfixes projetés et les ancrages uniques. Le gain de concision réduit le nombre de coordonnées affichées pour les exemples sources, ce qui justifie de garder la note de lecture.
- **WEAV.** À A4, le trait cyan n’atteint pas la première case. Le centre garde sa couleur et la couleur d’un croisement ultérieur reste incertaine. À A18, le cyan de la colonne et celui de la ligne sont identiques. Le centre ne désigne aucun fournisseur. À A19, la différence des couleurs autorise une comparaison. Les neuf centres peuvent correspondre et le niveau rester ouvert. À A79, la mention de fin exige en plus le retour officiel et l’image de fin.
- **SU15.** Le choix de deux carrés compatibles dépend d’une recette antérieure et de la disponibilité d’un clic commun. Les fusions indiquent la plus petite distance parmi les paires admissibles qui partagent un clic. A23 associe les deux carrés cyan en (56, 24) et (62, 24) au carré magenta prévu en (59, 24). Le retour exige que les deux entrées disparaissent et que seule l’addition attendue apparaisse. À A34, un carré magenta peut se rapprocher de l’autre sans les fusionner. Un carré déjà réservé reste destiné à une livraison. Pour les livraisons, le calcul utilise le centre arrondi de la pièce et le centre du récepteur. Les paires utilisent leurs centres géométriques. La barre de réserve et le coût mesuré du premier parcours restent distincts du nombre de carrés réservés. Un changement du surplus, une pièce masquée ou un autre produit imposent une relecture séparée.

Les critères d’admission portent sur chaque champ. Un contrôle précis peut rester valable quand le résultat est contradictoire. Une observation de changement isolée n’établit aucune victoire. Les projections ne lisent ni identifiant de jeu, ni numéro de geste, ni coordonnées prédéfinies.

## Relecture champ par champ

La seconde projection [49002424900](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002424900) recalcule les textes sur les décisions antérieures, à la source `637d1f028dfb71674566e3d0e5932ddafe0281a9`. Chaque ligne ci-dessous compare les mêmes gestes à la version héritée et au candidat S25, indépendamment de la couleur alors affichée. Les mots sont séparés par des espaces. Une explication de déplacement peut être plus longue qu’un nombre de pixels.

| Jeu et champ | Textes | Mots hérités | Mots S25 | Mots S26 | Maximum S26 |
| --- | ---: | ---: | ---: | ---: | ---: |
| SU15 Why | 29 | 1442 | 1133 | 980 | 40 |
| SU15 Observed | 21 | 318 | 192 | 617 | 31 |
| SYME Why | 34 | 1234 | 1811 | 1232 | 40 |
| TN36 Why | 60 | 2038 | 4466 | 1927 | 43 |
| TN36 Observed | 60 | 1440 | 1020 | 1380 | 23 |
| WEAV Observed | 20 | 334 | 261 | 569 | 37 |

### Candidatures relues

- **SU15 Why** · A23–26, A33–37, A42–43, A45–47, A49–52, A54, A58, A72–76, A89–92.
- **SU15 Observed** · A23–41, A57, A94.
- **SYME Why** · A37–40, A42, A45–57, A59–67, A69–70, A73–77.
- **TN36 Why** · A2–7, A11–18, A25–32, A37–48, A56–70, A86–96.
- **TN36 Observed** · A2–7, A11–18, A25–32, A37–48, A56–70, A86–96.
- **WEAV Observed** · A4, A18, A21, A23, A26, A77, A103, A106, A109, A112, A118, A144, A146, A152, A158, A182, A189, A191, A198. Signature à renouveler pour A79.

Les 224 textes relus comprennent **223 propositions d’admission** et **un renouvellement**. Les 123 Why passent de 7 410 à 4 139 mots. Aucun Why de ce groupe ne dépasse 43 mots. Les retours de SU15 et WEAV précisent davantage la transformation ou les limites de l’attribution, au prix de quelques mots.

### Contrôles et réserves

La relecture des deux projections retrouve les mêmes identifiants de décision et de retour, les mêmes empreintes des images et les mêmes textes S25 et hérités. Entre les deux passages, 90 candidats ont changé de texte et de signature. Les différences concernent le rang des interrupteurs, l’orientation des rotations, la portée des essais antérieurs avec une couleur différente et la comparaison des paires. Les cinq tests de ce groupe passent dans le [job de vérification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002424900/job/150722059125) avec TypeScript.

Les Check restent inchangés. Les seules réévaluations proposées à part portent sur les deux entrées de SU15 A23–26 et A33–37, à condition que les coordonnées et la signature correspondent au geste. Les autres contrôles de livraison évoquent souvent l’achèvement trop tôt. Les Check TN36 A65 et A70 repèrent un interrupteur, sans rappeler l’instruction. Le numéro donné par Why ne suffit pas à le qualifier dans un autre champ.

Les mesures de couverture ne changent pas du seul fait d’une signature supplémentaire. Les essais immobiles sans relevé du centre et les séquences avec déplacement simultané d’une autre pièce demandent encore une preuve spécifique.
