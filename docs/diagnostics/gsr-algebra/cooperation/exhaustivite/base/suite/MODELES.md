# B8–B10 · Comment apprendre à annuler un geste

[Mesures par univers](RESULTATS.md) · [Bilan](README.md) · [Apprenant](apprentissage.mjs) · [Protocole](experience.mjs) · [Générateur et juge](univers.mjs)

**Question.** Deux boutons sans étiquette et une suite d’images suffisent-ils à découvrir qu’un geste apparemment sans effet change le monde, à fabriquer un geste inverse, puis à le réemployer ailleurs ?

Le laboratoire fournit deux boutons, un retour reproductible à l’état initial et les symboles successifs observés. Par deux essais, le chercheur nomme x le bouton qui change l’image au départ et y l’autre. En cas d’ambiguïté ce protocole s’arrête. Les symboles sont comparés uniquement par égalité. Aucun numéro de phase, coordonnée, taille ou nom de famille ne sert à choisir le mot. Chaque cible est rejouée en permutant les boutons et en recodant les symboles. Les mesures et les choix doivent rester identiques.

## B8 · Construire un modèle à partir d’histoires

Soit O(h) l’observation après l’histoire h. À chaque liste de sondes E correspond une représentation

**σ_E(h) = (O(he)) pour e dans E.**

Le chercheur commence avec le seul mot vide. Il garde une histoire représentante par signature et développe ses deux successeurs. Si un préfixe u a été assimilé à v mais que σ_E(ua) et σ_E(va) diffèrent, une sonde e a constaté l’écart. Ajouter ae à E sépare u de v. Refaire l’exploration. Sur les sources, le premier conflit apparaît entre le départ et y. Les deux donnent la même image mais x et yx diffèrent. Le modèle acquiert une coordonnée de mémoire sans qu’on lui fournisse la notion de phase.

L’idée des suffixes discriminants s’inspire de [l’apprentissage actif d’automates de Dana Angluin](https://people.eecs.berkeley.edu/~dawnsong/teaching/s10/papers/angluin87.pdf). Ici les sorties sont des symboles et l’apprenant ne dispose d’aucun oracle d’équivalence. Il teste les collisions à la frontière de sa table. La limite est de 1 500 signatures ou sondes.

**Échec instructif.** Dans la variante retardée les quatre phases appliquent f, f, g, g avec g inverse de f. Le premier modèle a 11 états. Il traite y comme inerte. Un audit supplémentaire identique sur toutes les cibles confronte ses prédictions aux 14 mots de longueur 1 à 3 depuis le départ. La prédiction sur yyx est contredite. Le chercheur ajoute les suffixes x, yx et yyx, obtient 44 états et synthétise yyxyy. L’audit et le réapprentissage portent le coût de 310 à 3 452 commandes. Un retard plus long peut échapper à cet audit.

**Ce qui est prouvé après coup.** Le juge part du couple (état réel initial, signature initiale) et visite tous les couples atteints en appliquant la même commande des deux côtés. Si les images coïncident sur chaque couple, l’induction sur les mots donne l’accord sur toute histoire depuis le départ. Sur chacune des 28 cibles après audit, le nombre de couples égale à la fois le nombre d’états accessibles et celui des signatures. La correspondance est donc bijective sur cette partie. Le juge dispose du générateur. Son verdict ne retourne jamais à l’apprenant. Quatre cibles cycle2 n’exposent qu’une ligne de la grille.

## B9 · Inventer une opération composée et la contrôler

L’objectif fixé est de restaurer **l’état entier** après x, depuis chaque état s. En notant T_w la transformation induite par le mot w exécuté de gauche à droite, chercher

**T_w ∘ T_x = Id** avec 1 ≤ longueur(w) ≤ 7.

Le chercheur démarre avec la colonne des images par x. Prolonger une colonne par a signifie appliquer la table de a à chaque entrée. Deux colonnes identiques ont les mêmes prolongements par toute suite. Conserver uniquement la première, en parcourant par longueur puis par ordre x avant y, préserve donc le premier inverse le plus court. La colonne identité termine la recherche. Le juge essaie séparément les 254 mots non vides sur les vrais états. Le calcul rétrograde par point fixe contrôle aussi que le départ reste accessible depuis chaque état appris avec x et y.

Les cinq sources sont des anneaux à 31 positions. Les 20 cibles apparentées sont deux tailles de grilles périodiques (11 et 13), deux réalisations (translations et famille avec cisaillement) et cinq constructions. Le générateur choisit délibérément des lois admettant des inverses courts. La phase j reste fixe sous x, qui applique Pⱼ à la position. Le bouton y avance la phase d’un cran sans modifier la position.

- **Cycle de d phases.** Le produit d’un tour complet des permutations vaut l’identité par construction. Il en est de même depuis toute phase, car une permutation cyclique des facteurs donne un conjugué du produit. Le mot correcteur y(xy)^(d−1) termine ce tour et ramène la phase initiale. Cet argument ne demande pas la commutation des facteurs.
- **Miroir de 2k phases.** Pⱼ₊ₖ est l’inverse de Pⱼ. Le mot y^k x y^k applique l’inverse puis restaure la phase.

Ces deux preuves expliquent les mots obtenus **après** l’expérience. Le programme invente un mot dans une grammaire fournie. Il ne découvre ni ces théorèmes paramétriques ni le langage de ses propres opérations.

## B10 · Que vaut la mémoire inter-univers ?

Seuls les cinq mots synthétisés sur les sources sont conservés. La mémoire est figée avant les cibles et triée par longueur puis ordre lexical. Chaque méthode de recherche essaie sa liste prioritaire puis tous les autres mots. Un mot w passe le test local si O(xw)=O(vide) et O(xwx)=O(x). Les commandes sont facturées au mot complet depuis le départ, avec cache des préfixes déjà observés, séparé par méthode et par univers. Remises à zéro et calcul interne sont gratuits dans cette mesure.

| Méthode | Priorité ou protocole |
|---|---|
| court | Tous les mots par longueur puis ordre lexical. |
| alternance | Aucun doublement de lettre. |
| palindrome, symetrie | Palindromes, puis dans une expérience distincte seulement ceux commençant par y. |
| structure, structure3 | Parmi ces derniers, alternance ou un seul x entre deux blocs de y. La seconde variante impose aussi au moins trois lettres. Témoins construits en connaissant le banc. |
| inverse | Les rôles x et y du souvenir sont échangés. |
| rappel, vue | Priorité aux souvenirs. La variante vue supprime la sonde finale x. |
| retrait | Sur les 20 cibles standard, l’évaluateur retire la source de même famille avant de passer la liste à la recherche. |
| initial, local | Apprentissage et synthèse sans souvenir, avant puis après audit. |
| verifie | Même acquisition que local. Accepter le premier souvenir qui passe sur chaque état du modèle, sinon utiliser la synthèse locale. |

**Interprétation.** Le rappel dépense 532 commandes sur les 20 cibles standard contre 15 460 par longueur. Tous deux trouvent 20 inverses minimaux. Le contrôle structure3 reproduit exactement la liste du rappel, jusque dans l’ordre des essais. La mémoire retrouve ici un bon ordre sans recevoir cette règle à la main. La parenté des lois est décisive. Sans la source correspondante le coût remonte à 14 470, avec 14 inverses minimaux. Les 38 494 commandes d’acquisition des sources dépassent à elles seules le gain sur ces 20 cas. Aucune économie globale démontrée sur ce corpus.

**Réfutations.** Sur deux petits anneaux de pas 1, 2, 3, le rappel rate un inverse global et la priorité aux palindromes réussit deux fois. Dans cinq tores modifiés, l’action x dévie d’une case verticale sur une colonne éloignée en phase zéro. Le rappel réussit au départ cinq fois et échoue ailleurs cinq fois. Le modèle révisé rejette toute correction de cette longueur sur ces cinq cas. Il trouve les 23 inverses minimaux des autres cibles. La validation avec souvenir demande autant d’observations que la reconstruction locale. L’absence de mot court ne tranche rien pour les longueurs supérieures.

**Frontière.** L’expérience établit une réutilisation de procédures par alignement de deux rôles dans des systèmes finis déterministes réinitialisables. Elle ne mesure ni l’identification autonome d’une famille inconnue, ni le transfert à des jeux réels, ni l’apprentissage sous bruit. Le choix du but, les gestes admissibles, la limite de recherche et le droit d’expérimenter sont des apports. Ce sont précisément les frontières étudiées en [B7](B7.md).
