# RS-10R · Quelle commande vaut une première expérience ?

## Situation de départ

Les [trajectoires de GARE en 10Q](../rs10q/README.md) divergent avant les analogies de réception. La vue ordinaire gagne L1 en sept gestes. Les deux reflets échouent au plafond de 80 gestes. Les choix de cadres antérieurs et corrigés concordent dans les 64 situations où ce lecteur intervient. Il faut examiner le choix initial entre plusieurs sondes, aujourd’hui départagé par un ordre de coordonnées.

- Les trois premiers candidats du L1 ordinaire traversent des paires de bandes longues de 5, 35 et 30 pixels. Le premier essai déplace un support de 5 pixels. Au deuxième choix, les deux plages ont la même longueur. Le contrôleur d’une autre rangée reste inconnu. L’essai sur cette rangée provoque une réception.
- Sur le reflet gauche-droite, le premier point selon les coordonnées appartient à la plage de 30 pixels. L’objet se déplace de 20 pixels. Au deuxième essai, ce même objet avance à nouveau. La première réception est plus tardive.
- Sur le reflet haut-bas, la même plage courte est essayée. Les deux essais suivants portent encore sur la rangée déjà mesurée.
- Au niveau suivant la plus petite plage mesure cinq pixels. L’ancien premier geste vise une autre plage, longue de dix pixels. C’est un risque de régression à contrôler explicitement.

## Hypothèse et limites

**C13, P20 et P32** · Comparer à même coût deux explications provisoires. Soit seules les lignes sur lesquelles une réponse a été mesurée permettent un déplacement, soit les interfaces comparables des autres lignes en permettent également un. Avant toute mesure, l’hypothèse nulle ne prédit aucun déplacement. Une sonde sur une ligne encore inconnue peut départager ces explications. Une réponse sur la même ligne apporterait une autre mesure sans les départager. Pour que cette information soit exploitable, il faut le temps d’une commande ultérieure et un autre point comparable à examiner. Aucune prédiction ne devient un déplacement enregistré avant le retour.

**C15 et P02** · Une autre comparaison, fondée sur l’étendue visible des bandes et indépendante des retours de mouvement, privilégie la plus petite plage. L’hypothèse est qu’une plage courte limite l’amplitude du déplacement que l’on risque de provoquer. Elle n’en garantit pas la valeur. Une mesure dépassant cette plage la contredirait. En cas de recommandation commune unique, tester cette commande. Un désaccord ou une ambiguïté ne prouvent rien. Maintenir les priorités des réceptions et des déplacements déjà étayés.

**Contrôle** · Relever la commande initiale et celle retenue, le premier retour, la source antérieure éventuelle et le déplacement mesuré. Retirer séparément C13, C15 et les mesures. Vérifier la symétrie du choix, des candidats de portée égale, les contradictions et les budgets trop courts. Sur les trois parcours natifs depuis L1, viser au moins le premier niveau dans les deux reflets et préserver les six crédits ordinaires. Les gestes supplémentaires seront chiffrés et les effets de chaque décision distingués du résultat final.
