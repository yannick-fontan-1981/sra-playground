# B21 · Les 363 questions locales

[Méthode et réserves](B21-B22.md) · [Recomposition de départ](RECOMPOSITION.md)

Les lettres a et b valent indépendamment 0 ou 1. Les quatre sorties sont écrites dans l’ordre 00, 01, 10, 11. N est NON-ET. La taille compte chaque occurrence dans un arbre sans partage.

| Code | Sorties | Nombre de cas | Arbre minimal | Taille |
|---|---|---:|---|---:|
| 1 | 1000 | 14 | N(N(a,N(a,a)),N(N(a,a),N(b,b))) | 6 |
| 2 | 0100 | 19 | N(N(a,N(a,a)),N(b,N(a,a))) | 5 |
| 4 | 0010 | 45 | N(N(a,N(a,a)),N(a,N(a,b))) | 5 |
| 6 | 0110 | 87 | N(N(a,N(a,b)),N(b,N(a,a))) | 5 |
| 7 | 1110 | 12 | N(a,b) | 1 |
| 8 | 0001 | 55 | N(N(a,b),N(a,b)) | 3 |
| 9 | 1001 | 84 | N(N(a,b),N(N(a,a),N(b,b))) | 5 |
| 11 | 1101 | 18 | N(a,N(a,b)) | 2 |
| 13 | 1011 | 6 | N(b,N(a,a)) | 2 |
| 14 | 0111 | 23 | N(N(a,a),N(b,b)) | 3 |

## Bibliothèques minimales par inclusion

Chaque ligne liste les codes des opérations disponibles. Les projections sont gratuites. On ne fournit ni constantes ni négations.

- 1
- 7
- 2 + 9
- 4 + 9
- 6 + 8 + 9
- 2 + 11
- 4 + 11
- 6 + 11
- 2 + 13
- 4 + 13
- 6 + 13
- 6 + 9 + 14

## Cas et frontières

Chaque colonne « Paire » montre deux mondes de réponses différentes. La première paire devient indiscernable si on retire a, la seconde si on retire b. Le lien du repère renvoie à la question d’origine. La colonne « Essai antérieur » signale seulement les témoins des passes 2 et 3 réexécutés en complément.

### A

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [A02](../../../INVENTAIRE.md#famille-a) | Unifier f(X,X) et f(a,b) | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [A05](../../../INVENTAIRE.md#famille-a) | Assertion du témoin 1 en épisode 1, origine a et portée b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [A06](../../../INVENTAIRE.md#famille-a) | Deux mentions désignent le même événement daté a et b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [A08](../../../INVENTAIRE.md#famille-a) | a m et 100b cm coïncident | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [A09](../../../INVENTAIRE.md#famille-a) | (a,1) et (1−b,1) représentent le même rapport | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### B

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [B01](../../../INVENTAIRE.md#famille-b) | Dans la bande 1 a b 1, les deux bords sont séparés par exactement un trou | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [B02](../../../INVENTAIRE.md#famille-b) | Tuile ab répétée deux fois de période minimale 1 | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [B03](../../../INVENTAIRE.md#famille-b) | Symbole a activé par la légende locale de la zone b, clefs {0→1} | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [B04](../../../INVENTAIRE.md#famille-b) | Deux détecteurs a,b laissent possible une case libre si chacun signale tout obstacle | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [B05](../../../INVENTAIRE.md#famille-b) | Centre b strictement plus clair que la moyenne des bords a,a | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [B06](../../../INVENTAIRE.md#famille-b) | Deux pixels diagonaux, pont orthogonal a ou b, connexes même après perte de l’un des deux ponts | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [B07](../../../INVENTAIRE.md#famille-b) | Pixel se déplace sous commande a, déplacement au repos b, excès positif | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [B08](../../../INVENTAIRE.md#famille-b) | Le capteur de parité distingue la paire (a,b) du fond (0,0) | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [B09](../../../INVENTAIRE.md#famille-b) | Déplacements 3→3+a et 7→7+b compatibles avec une même translation | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### C

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [C01](../../../INVENTAIRE.md#famille-c) | Position prévue 2+a égale à la lecture 2+b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [C02](../../../INVENTAIRE.md#famille-c) | Occultation de deux pas à vitesse a, retour possible en 2b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [C03](../../../INVENTAIRE.md#famille-c) | Après saut de 5 et inversion de teinte, (0,a) peut devenir (5,b) | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [C04](../../../INVENTAIRE.md#famille-c) | Deux objets de teintes a,b autorisent les deux permutations à teinte constante | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [C06](../../../INVENTAIRE.md#famille-c) | Fusion conservant les masses 1+a et 1+b dans une masse 4 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [C07](../../../INVENTAIRE.md#famille-c) | Une partie de {0,1} subsiste après rétention a,b | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [C08](../../../INVENTAIRE.md#famille-c) | Charge a persistante, observation b exclut seulement la charge si b vaut zéro | 11 | 1101 | 00 / 10 | 10 / 11 | — |

### D

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [D01](../../../INVENTAIRE.md#famille-d) | Recherche d’un épisode au site 1 et à la date 1 dans [(0,0),(a,b)] | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [D03](../../../INVENTAIRE.md#famille-d) | Deux traces à même préfixe ont des issues a et b différentes | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [D04](../../../INVENTAIRE.md#famille-d) | Une constante explique toutes les issues a,b,a | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [D05](../../../INVENTAIRE.md#famille-d) | Souvenir de rôle a=1 rappelable si son épisode b diffère de la cible 1 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [D06](../../../INVENTAIRE.md#famille-d) | Question sur le bit 1, le second indice b le prédit mieux que le premier a | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [D08](../../../INVENTAIRE.md#famille-d) | Après oubli de la copie de travail, retrouver le fait dans archive a ou sauvegarde b | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [D09](../../../INVENTAIRE.md#famille-d) | Réinterprétation rétroactive changeant la classe de l’événement 1 sous deux seuils a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [D10](../../../INVENTAIRE.md#famille-d) | Rappel déclenché à la date a pour une échéance b | 13 | 1011 | 01 / 11 | 00 / 01 | — |

### E

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E08](../../../INVENTAIRE.md#famille-e) | Réfuter la conjonction des clauses x∨¬a, ¬x∨¬b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E10](../../../INVENTAIRE.md#famille-e) | Invariant x≤1 depuis 0, pas x↦max(0,x+a−b) | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E11](../../../INVENTAIRE.md#famille-e) | Sur les termes libres, f(a) et f(b) ont le même code | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E12](../../../INVENTAIRE.md#famille-e) | Hypothèse a et conclusion b valident l’implication à cette valuation | 11 | 1101 | 00 / 10 | 10 / 11 | — |

### F

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [F01](../../../INVENTAIRE.md#famille-f) | Au moins un chemin de justification 0→1→3 ou 0→2→3 survit aux activations a,b | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [F02](../../../INVENTAIRE.md#famille-f) | Observation b réfute le modèle déterministe prédisant a | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [F03](../../../INVENTAIRE.md#famille-f) | Correction de (sujet 1, épisode 1) épargne le fait (a,b) | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [F04](../../../INVENTAIRE.md#famille-f) | Défaut soutenu par a avec exception b prioritaire | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [F05](../../../INVENTAIRE.md#famille-f) | Retraits a,b nuls, il reste deux justifications indépendantes | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [F06](../../../INVENTAIRE.md#famille-f) | Les clauses actives a:x et b:¬x forment une paire minimale incompatible | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [F07](../../../INVENTAIRE.md#famille-f) | Un défaut positif de poids 1+a survit à son concurrent 1+b, égalité favorable | 13 | 1011 | 01 / 11 | 00 / 01 | — |
| [F09](../../../INVENTAIRE.md#famille-f) | Restaurer la version a après b exige de modifier une valeur | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### G

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [G01](../../../INVENTAIRE.md#famille-g) | Le maximum de [0,a,b] vaut 1 deux fois | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [G02](../../../INVENTAIRE.md#famille-g) | Projeter les clefs des lignes retenues (a,1),(b,1),(0,0) donne un seul groupe | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [G04](../../../INVENTAIRE.md#famille-g) | Le multiensemble [0,1] inclut [a,b] avec multiplicités | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [G05](../../../INVENTAIRE.md#famille-g) | a/2 est dans [0,b/2] | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [G06](../../../INVENTAIRE.md#famille-g) | 4+a et 6+b ont le même résidu modulo 2 | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [G07](../../../INVENTAIRE.md#famille-g) | Matrice [1 a / b 1] inversible modulo 2 | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [G08](../../../INVENTAIRE.md#famille-g) | Un stock 3 reste constant après entrée a et sortie b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [G09](../../../INVENTAIRE.md#famille-g) | Une bascule déclenchée successivement par a puis b finit active | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [G10](../../../INVENTAIRE.md#famille-g) | Au moins deux choix dans un produit de tailles 1+a et 1+b | 14 | 0111 | 00 / 10 | 00 / 01 | — |

### H

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [H02](../../../INVENTAIRE.md#famille-h) | Les deux sommets intermédiaires sur chemins activés a,b doivent être coupés ensemble | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [H03](../../../INVENTAIRE.md#famille-h) | Trajet imposé libre aux temps 1 et 2, occupations a,b | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [H04](../../../INVENTAIRE.md#famille-h) | Réflexion de la colonne a vers b sur une grille de largeur 2 | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [H06](../../../INVENTAIRE.md#famille-h) | L’origine a et le décalage local 1 pointent vers la coordonnée 1+b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [H08](../../../INVENTAIRE.md#famille-h) | Mot ab dans l’orbite de 01 par réflexion | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [H09](../../../INVENTAIRE.md#famille-h) | Deux graphes à deux sommets avec a et b arêtes sont isomorphes | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [H10](../../../INVENTAIRE.md#famille-h) | Cible à distance 2 visible avec rayon 1+a et obstacle intermédiaire b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [H11](../../../INVENTAIRE.md#famille-h) | Réduction de la satisfiabilité de a∧b en chemin 0→1→2 | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### I

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [I02](../../../INVENTAIRE.md#famille-i) | Front descendant entre le signal précédent a et le signal actuel b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [I03](../../../INVENTAIRE.md#famille-i) | Période deux compatible avec la trace a,1,b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [I05](../../../INVENTAIRE.md#famille-i) | Geste à a suivi exactement deux pas plus tard par le retour à 2+b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [I06](../../../INVENTAIRE.md#famille-i) | Deux horloges modulo deux déphasées de a,b ne coïncident jamais | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### J

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [J01](../../../INVENTAIRE.md#famille-j) | L’action fait passer le score de a à b avec contribution positive | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [J02](../../../INVENTAIRE.md#famille-j) | Le geste exige le jeton a et préserve le verrou b requis après exécution | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [J04](../../../INVENTAIRE.md#famille-j) | Une cause unique explique un effet OU des activations a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [J05](../../../INVENTAIRE.md#famille-j) | Pour X=a,Y=X, forcer X=b modifie Y | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [J06](../../../INVENTAIRE.md#famille-j) | Avec bruit individuel a conservé, Y=X xor a devient nul sous X=b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [J07](../../../INVENTAIRE.md#famille-j) | Dans un effet OU, a et b sont actifs et chacun peut être retiré séparément | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [J09](../../../INVENTAIRE.md#famille-j) | b est un point fixe de x↦min(1,x+a) | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [J10](../../../INVENTAIRE.md#famille-j) | Pente positive entre les lectures a puis b à un pas de distance | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [J11](../../../INVENTAIRE.md#famille-j) | Retour après action a supérieur à celui après attente b | 4 | 0010 | 00 / 10 | 10 / 11 | — |

### K

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [K04](../../../INVENTAIRE.md#famille-k) | Décider entre deux mondes après une sonde de contraste a ou b | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [K05](../../../INVENTAIRE.md#famille-k) | Deux lectures a,b d’un zéro dépassent le budget d’une erreur | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [K06](../../../INVENTAIRE.md#famille-k) | Deux causes équiprobables, vraisemblances (1+a)/2 et (1+b)/2, posteriorité de la première > 1/2 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [K07](../../../INVENTAIRE.md#famille-k) | L’action de gains a,b bat la garantie constante 1/2 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [K08](../../../INVENTAIRE.md#famille-k) | Les deux mondes de lectures a,b restent indiscernables pour une sonde | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [K09](../../../INVENTAIRE.md#famille-k) | Observation 1 hors des prédictions des deux modèles a,b | 1 | 1000 | 00 / 10 | 00 / 01 | — |

### L

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [L02](../../../INVENTAIRE.md#famille-l) | Le modèle retenu prédit a=0 et son rival b=1 après le blocage observé 1 | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [L03](../../../INVENTAIRE.md#famille-l) | Une seule prémisse manque à la preuve de a∧b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [L04](../../../INVENTAIRE.md#famille-l) | Inventer un bit latent commun h tel que h=a et h=b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [L05](../../../INVENTAIRE.md#famille-l) | Les conflits {0,a} et {0,2b} ont pour seul diagnostic singleton le composant 0 et chacun deux éléments | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [L06](../../../INVENTAIRE.md#famille-l) | Changer la cause de a à b explique le contraste sur Y=1−X | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [L07](../../../INVENTAIRE.md#famille-l) | Modèle de coût 1+b plus court que le modèle de coût 1+a à prédictions égales | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [L08](../../../INVENTAIRE.md#famille-l) | Deux lois f(x)=ax et g(x)=bx confondues en zéro divergent en un | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### M

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [M01](../../../INVENTAIRE.md#famille-m) | Sur les lignes (0,0),(1,1),(a,b), X suffit pour Y | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [M03](../../../INVENTAIRE.md#famille-m) | Le geste 1 distingue deux lois de réponse ax et bx quand le geste 0 ne le peut pas | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [M05](../../../INVENTAIRE.md#famille-m) | Procédure par défaut applicable a et exception prioritaire absente b=0 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [M06](../../../INVENTAIRE.md#famille-m) | Anti-unification de f(0,a),f(1,b) conserve le second argument | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [M07](../../../INVENTAIRE.md#famille-m) | La règle ancêtre récursive déduit 0→2 depuis deux filiations a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [M08](../../../INVENTAIRE.md#famille-m) | Les modes des fenêtres [a,a,0] et [b,b,1] divergent | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [M09](../../../INVENTAIRE.md#famille-m) | Rejouer une démonstration qui utilisait les deux prémisses a et b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [M10](../../../INVENTAIRE.md#famille-m) | Apprendre un ajout depuis le bit avant a et le bit après b | 2 | 0100 | 01 / 11 | 00 / 01 | — |

### N

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [N01](../../../INVENTAIRE.md#famille-n) | Le critère inventé « parties différentes » sépare (a,b) de (0,0) | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [N02](../../../INVENTAIRE.md#famille-n) | L’historique a,b,0 contient une activation que le présent ne montre plus | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [N03](../../../INVENTAIRE.md#famille-n) | Le concept intermédiaire « deux ressources » est satisfait par a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [N04](../../../INVENTAIRE.md#famille-n) | Il faut scinder la classe unique pour prédire les deux sorties a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [N05](../../../INVENTAIRE.md#famille-n) | Deux formes de réponses [0,a] et [0,b] appartiennent à la même classe fonctionnelle | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [N06](../../../INVENTAIRE.md#famille-n) | Les essais (0,a),(1,b) suggèrent une dépendance non constante | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [N07](../../../INVENTAIRE.md#famille-n) | La parité du compteur après deux incréments optionnels a,b revient à zéro | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [N09](../../../INVENTAIRE.md#famille-n) | Le signe de la différence indique un ordre strict des deux coordonnées | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### O

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [O01](../../../INVENTAIRE.md#famille-o) | La translation +a rejouée au site 4 atteint 4+b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [O02](../../../INVENTAIRE.md#famille-o) | Rappeler un outil de signature d’usage (a,1) pour la demande (b,1) | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [O03](../../../INVENTAIRE.md#famille-o) | Réinstancier deux rôles distincts sur les sites a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [O04](../../../INVENTAIRE.md#famille-o) | Transférer la commande si la ressource a est présente et le blocage b absent | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [O05](../../../INVENTAIRE.md#famille-o) | Injection de 1+a sites dans 1+b sites | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [O06](../../../INVENTAIRE.md#famille-o) | L’alignement du chemin source 0→1→2 préserve les deux liens cibles a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [O07](../../../INVENTAIRE.md#famille-o) | Code sonore complémentaire du code visuel a traduit par le son b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [O08](../../../INVENTAIRE.md#famille-o) | Adapter le cas de longueur 1+a par insertion d’un pas pour atteindre 1+b | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [O09](../../../INVENTAIRE.md#famille-o) | Le coût transféré 1+a dépasse le coût local 1+b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [O10](../../../INVENTAIRE.md#famille-o) | Échanger les deux facteurs de la paire (a,b) conserve son code ordonné | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### P

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [P01](../../../INVENTAIRE.md#famille-p) | Déclencher l’hypothèse d’appariement pour 1+a acteurs et 1+b cibles | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [P02](../../../INVENTAIRE.md#famille-p) | Objectif conjoint, le minimum des scores a,b atteint un | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [P05](../../../INVENTAIRE.md#famille-p) | Un seul des prédicats a,b explique une victoire observée | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [P06](../../../INVENTAIRE.md#famille-p) | Le quasi-succès à distance 2−b est plus proche que celui à distance 2−a | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [P07](../../../INVENTAIRE.md#famille-p) | Option admissible a et pénalité b sous le seuil 1 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [P09](../../../INVENTAIRE.md#famille-p) | Le score de substitution a annonce à tort le succès sur le vrai critère b | 4 | 0010 | 00 / 10 | 10 / 11 | — |

### Q

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [Q02](../../../INVENTAIRE.md#famille-q) | Deux acteurs à destinations imposées a,b peuvent être affectés sans collision | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [Q03](../../../INVENTAIRE.md#famille-q) | Le symbole X doit satisfaire X=a et 1−X=1−b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [Q05](../../../INVENTAIRE.md#famille-q) | Couplage parfait si les deux seules arêtes diagonales a,b sont présentes | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [Q06](../../../INVENTAIRE.md#famille-q) | La clause apprise ¬a∨¬b accepte le couple courant | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [Q07](../../../INVENTAIRE.md#famille-q) | Entier x avec a<x≤b | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [Q08](../../../INVENTAIRE.md#famille-q) | Une unité sur deux arcs en série de coûts a et b passe à coût nul | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [Q09](../../../INVENTAIRE.md#famille-q) | Les contraintes x≥a et x≤1−b requièrent une relaxation | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### R

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [R03](../../../INVENTAIRE.md#famille-r) | Deux acteurs choisissent simultanément des cases distinctes a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [R04](../../../INVENTAIRE.md#famille-r) | Un plan peut choisir le bon geste dans deux mondes après les lectures a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [R05](../../../INVENTAIRE.md#famille-r) | Décomposition en deux sous-buts dont les méthodes disponibles sont a et b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [R06](../../../INVENTAIRE.md#famille-r) | Précédences a:A<B et b:B<A compatibles | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [R07](../../../INVENTAIRE.md#famille-r) | Tâche de durée 1+a terminée au départ 1+b de la suivante | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [R08](../../../INVENTAIRE.md#famille-r) | Au moins un des détours a,b rétablit le suffixe bloqué | 14 | 0111 | 00 / 10 | 00 / 01 | — |

### S

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [S02](../../../INVENTAIRE.md#famille-s) | La prédiction [0,a,1] concorde à chaque étape avec [0,b,1] | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [S03](../../../INVENTAIRE.md#famille-s) | Un chemin de longueur 1+b respecte la profondeur 1+a | 13 | 1011 | 01 / 11 | 00 / 01 | — |
| [S04](../../../INVENTAIRE.md#famille-s) | Passer du budget 1+a au budget 1+b débloque une profondeur 2 | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [S05](../../../INVENTAIRE.md#famille-s) | L’heuristique 1+a ne surestime pas la vraie distance 1+b | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [S06](../../../INVENTAIRE.md#famille-s) | Même état déjà vu au coût b strictement inférieur au nouveau coût a | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [S07](../../../INVENTAIRE.md#famille-s) | Il faut raffiner la classe abstraite de deux états dont les sorties sont a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [S08](../../../INVENTAIRE.md#famille-s) | La première commande a du plan glissant est remplacée par b après mesure | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [S09](../../../INVENTAIRE.md#famille-s) | Les deux frontières réduites à {a} et {b} se rencontrent | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [S10](../../../INVENTAIRE.md#famille-s) | Branche a en échec et branche de repli b réussie | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [S11](../../../INVENTAIRE.md#famille-s) | Une des deux solutions a,b est disponible avant expiration | 14 | 0111 | 00 / 10 | 00 / 01 | — |

### T

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [T01](../../../INVENTAIRE.md#famille-t) | Une observation parfaite modifie la décision entre actions optimales a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [T02](../../../INVENTAIRE.md#famille-t) | Gain strict de la prédiction parfaite du bit équiprobable entre a et b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [T03](../../../INVENTAIRE.md#famille-t) | L’essai traité a surpasse son témoin b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [T04](../../../INVENTAIRE.md#famille-t) | Diagnostic de quatre mondes avec deux sondes binaires activées par a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [T05](../../../INVENTAIRE.md#famille-t) | Le capteur de réponses a,b sépare les deux mondes | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [T06](../../../INVENTAIRE.md#famille-t) | La pire branche de la sonde [0,a,b,1] contient trois mondes | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [T07](../../../INVENTAIRE.md#famille-t) | Interaction non nulle pour les quatre retours 0,a,0,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [T08](../../../INVENTAIRE.md#famille-t) | Règle d’arrêt par deux lectures concordantes a,b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [T09](../../../INVENTAIRE.md#famille-t) | Essai sans dépense irréversible pour des coûts a,b dans deux mondes | 1 | 1000 | 00 / 10 | 00 / 01 | — |

### U

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [U01](../../../INVENTAIRE.md#famille-u) | Après exécution du geste, retour b conforme à la prédiction a | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [U02](../../../INVENTAIRE.md#famille-u) | L’argument testé affecte la sortie quand ses deux valeurs donnent a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [U05](../../../INVENTAIRE.md#famille-u) | Une permutation booléenne explique les exemples 0↦a et 1↦b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [U06](../../../INVENTAIRE.md#famille-u) | La boucle de décrément de 1+b termine en au plus 1+a tours | 13 | 1011 | 01 / 11 | 00 / 01 | — |
| [U08](../../../INVENTAIRE.md#famille-u) | L’exemple b élimine le programme constant a | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [U09](../../../INVENTAIRE.md#famille-u) | Réduire les paires xx donne le même mot pour x répété 2+a et b fois | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### V

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [V01](../../../INVENTAIRE.md#famille-v) | Rouvrir la lecture b quand seule la lecture a est bloquée, bits de succès | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [V03](../../../INVENTAIRE.md#famille-v) | Réviser le modèle sans influence après les réponses a,b sous deux interventions contrôlées | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [V04](../../../INVENTAIRE.md#famille-v) | Deux sorties a,b dans le même état caché connu permettent de garder une loi déterministe stationnaire | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [V05](../../../INVENTAIRE.md#famille-v) | Retour après migration par xor a puis xor b préserve chaque bit | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [V06](../../../INVENTAIRE.md#famille-v) | La traduction qui inverse le bit aligne le fait local a sur b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [V08](../../../INVENTAIRE.md#famille-v) | Fusionner les états de réponses a,b préserve la prédiction exacte | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### W

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [W01](../../../INVENTAIRE.md#famille-w) | La seconde réflexion change un échec a en succès b | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [W02](../../../INVENTAIRE.md#famille-w) | Gain a du raisonnement supérieur au coût d’attente b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [W03](../../../INVENTAIRE.md#famille-w) | Première rupture au pas 2 entre [0,a,1] et [0,b,0] | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [W04](../../../INVENTAIRE.md#famille-w) | Fréquence observée sur [a,b] égale à la confiance a | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [W05](../../../INVENTAIRE.md#famille-w) | La méthode de capacité b couvre le besoin a | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [W06](../../../INVENTAIRE.md#famille-w) | Dépendances a:A→B et b:B→A créant un cycle | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [W07](../../../INVENTAIRE.md#famille-w) | Les preuves de sources uniques a,b ont des origines disjointes | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [W08](../../../INVENTAIRE.md#famille-w) | La seconde méthode b corrige la première a dans le même contexte | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [W09](../../../INVENTAIRE.md#famille-w) | Les deux files de travail sont servies dans les créneaux a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### X

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [X01](../../../INVENTAIRE.md#famille-x) | Le moniteur détecte une ressource consommée a sans autorisation b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [X02](../../../INVENTAIRE.md#famille-x) | Le rejeu externe reproduit le journal [1,a] avec [1,b] | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [X03](../../../INVENTAIRE.md#famille-x) | Deux retraits simples de résultats a,b détruisent tous deux le succès initial | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [X04](../../../INVENTAIRE.md#famille-x) | Le nouveau préfixe de longueur b conserve le préfixe de longueur a | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [X05](../../../INVENTAIRE.md#famille-x) | Le choix déclaré b est justifié par le signe du score 2a−1 | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [X07](../../../INVENTAIRE.md#famille-x) | L’échange des deux entrées viole l’invariance de la projection gauche | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [X08](../../../INVENTAIRE.md#famille-x) | À préfixe fixe, deux futurs font varier les décisions a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [X09](../../../INVENTAIRE.md#famille-x) | Un écart entre le retour réel a et le retour simulé b est détecté | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### Y

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [Y01](../../../INVENTAIRE.md#famille-y) | Coordination sur deux tâches distinctes a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [Y02](../../../INVENTAIRE.md#famille-y) | Le plan de premier geste a reste compatible avec le geste b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [Y03](../../../INVENTAIRE.md#famille-y) | L’agent absent croit encore à la position a après déplacement vers b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [Y06](../../../INVENTAIRE.md#famille-y) | Deux votes a,b et un veto compté comme voix négative donnent une majorité positive | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [Y07](../../../INVENTAIRE.md#famille-y) | Dans le jeu de coordination de gain 1 pour accord, (a,b) est un équilibre | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [Y08](../../../INVENTAIRE.md#famille-y) | Une obligation active a reste non satisfaite par l’action b | 4 | 0010 | 00 / 10 | 10 / 11 | — |

### Z

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [Z01](../../../INVENTAIRE.md#famille-z) | Compositionalité de « non (a et b) » | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [Z02](../../../INVENTAIRE.md#famille-z) | Un seul référent reste accessible avec les visibilités a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [Z03](../../../INVENTAIRE.md#famille-z) | Le mot ab appartient au langage des mots binaires de deux lettres identiques | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [Z04](../../../INVENTAIRE.md#famille-z) | Les deux feuilles d’une preuve par cas sont démontrées | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [Z05](../../../INVENTAIRE.md#famille-z) | L’indice naturel a habite le type Fin(b) | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [Z06](../../../INVENTAIRE.md#famille-z) | Les deux cellules possédées séparément aux adresses a,b sont disjointes | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [Z07](../../../INVENTAIRE.md#famille-z) | Le système x(0)=a, vitesse b atteint le seuil 1 avant ou à t=1 | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [Z08](../../../INVENTAIRE.md#famille-z) | Les polynômes (x+a)² et x²+2bx+b² ont les mêmes coefficients | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [Z09](../../../INVENTAIRE.md#famille-z) | Appartenance floue min(a/2,b/2) au moins 1/2 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [Z10](../../../INVENTAIRE.md#famille-z) | Retour actualisé positif pour récompenses a,b et facteur 1/2 | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [Z11](../../../INVENTAIRE.md#famille-z) | Il existe un monde x satisfaisant a⇒x et b⇒¬x | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [Z12](../../../INVENTAIRE.md#famille-z) | Option de gain a admise sous risque b=0 et gain positif | 4 | 0010 | 00 / 10 | 10 / 11 | — |

### AA

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [AA01](../../../INVENTAIRE.md#famille-aa) | L’origine déclarée a correspond à la source b du parent archivé | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AA02](../../../INVENTAIRE.md#famille-aa) | Rappel de la source a autorisé pour la cible b après exclusion des données de b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [AA03](../../../INVENTAIRE.md#famille-aa) | Ni la source de famille a ni son parent de famille b ne proviennent de la famille interdite 1 | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [AA04](../../../INVENTAIRE.md#famille-aa) | La signature des degrés [1,a] correspond au motif [b,1] après renommage | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AA05](../../../INVENTAIRE.md#famille-aa) | Le sous-épisode [2,b] se retrouve dans [0,2,a,3] | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AA06](../../../INVENTAIRE.md#famille-aa) | Deux rôles fournis a,b sont injectifs, un troisième rôle reste libre | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [AA07](../../../INVENTAIRE.md#famille-aa) | La projection sur la couleur a ignore la forme et respecte la cible b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AA08](../../../INVENTAIRE.md#famille-aa) | Analogie de score a conservée après pénalité b pour échec connu | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [AA09](../../../INVENTAIRE.md#famille-aa) | Les souvenirs 2→a et b→3 se composent | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AA10](../../../INVENTAIRE.md#famille-aa) | Retenir une nouvelle règle après deux confirmations a,b sur des sources distinctes | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### AB

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [AB01](../../../INVENTAIRE.md#famille-ab) | Deux blocages ont la même signature abstraite (profondeur, manque) malgré des jeux différents | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AB02](../../../INVENTAIRE.md#famille-ab) | Même mécanisme avec versions a et b compatibles par identité stricte | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [AB03](../../../INVENTAIRE.md#famille-ab) | La décision change a pour un coût b inférieur à un | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [AB04](../../../INVENTAIRE.md#famille-ab) | L’avantage apparié passe au positif sur les couples (a,b) et (1,1) | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [AB05](../../../INVENTAIRE.md#famille-ab) | Synergie stricte si gain conjoint 1, niveau de base 0 et gains isolés a,b | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [AB07](../../../INVENTAIRE.md#famille-ab) | Dispersion empirique non nulle des deux gains a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [AB08](../../../INVENTAIRE.md#famille-ab) | Gain a pondéré par propension 1/2 supérieur à 1+b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [AB09](../../../INVENTAIRE.md#famille-ab) | Le coût de rappel a est amorti par l’économie b avec gain strict | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [AB10](../../../INVENTAIRE.md#famille-ab) | Le classement entre méthode et référence de score 0,5 change entre versions a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### E2

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E2-01](../../E2.md) | La classe de membres a,b a un témoin dans le domaine à deux objets | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E2-10](../../E2.md) | Indépendance dans une strate de table de masses [1,1;1+a,1+b] | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E2-11](../../E2.md) | La phrase est citée a sans être admise comme fait b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E2-13](../../E2.md) | Sur deux objets, la fonction 0↦a,1↦b est injective et atteint donc les deux valeurs | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### E3

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E3-01](../../E3.md) | Oublier x dans (¬a∨x)∧(¬b∨¬x) laisse le couple possible | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E3-02](../../E3.md) | Un interpolant sur x sépare les modèles x=a des contre-modèles x=b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E3-03](../../E3.md) | L’attribut supplémentaire de présences a,b appartient à la fermeture de l’attribut commun | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E3-04](../../E3.md) | Les extensions de deux concepts {0,a} et {0,b} sont ordonnées par inclusion dans ce sens | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E3-08](../../E3.md) | Dans λa.X, substituer le nom libre b exige un renommage du lieur | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E3-10](../../E3.md) | Le pic c→a et c→b a des formes normales joignables sans autre règle | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### E4

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E4-02](../../E4.md) | p accepté dans au moins une des deux extensions a,b mais pas dans toutes | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E4-03](../../E4.md) | Le candidat (a,b) est stable pour p←non q et q←non p | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E4-04](../../E4.md) | Les modèles 0 et 1 sont ex æquo en distance de Hamming totale aux sources a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E4-07](../../E4.md) | L’image a→b d’une arête est préservée dans la cible ne contenant que les deux boucles | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E4-12](../../E4.md) | La garantie x≤a satisfait le prérequis x≤b pour tous les bits | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E4-13](../../E4.md) | Les anciens modèles 0 et 1 ont respectivement a,b extensions, aucun n’est perdu | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### E5

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E5-01](../../E5.md) | Le capteur rend 1 quand le signal a est présent sans masque b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E5-02](../../E5.md) | La statistique est identifiable si ses valeurs a,b sur deux complétions coïncident | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E5-03](../../E5.md) | Deux bits indépendants deviennent dépendants en sélectionnant (aX∨bY)=1, sélection non vide | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E5-05](../../E5.md) | X=U, Y choisit X ou U selon le modèle a ou b, même observation mais effet différent sous X=1 | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E5-07](../../E5.md) | Prédictions a,b équiprobables, deux tirages indépendants peuvent diverger contrairement au modèle figé | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E5-11](../../E5.md) | Variant naturel n>0, décrément a−b strictement positif et au plus 1 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E5-12](../../E5.md) | Option (a,b) de regret maximal strictement supérieur à celui de (1,0) face aux seules deux options | 1 | 1000 | 00 / 10 | 00 / 01 | — |

### E6

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E6-02](../../E6.md) | Une arête abstraite est réalisée par deux étapes actives a puis b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E6-05](../../E6.md) | Deux représentants confondus restent alignés si leurs images abstraites a,b coïncident après intervention | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E6-06](../../E6.md) | Sous stabilité des mécanismes, les deux strates cibles de masse positive sont couvertes par a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E6-07](../../E6.md) | Deux prolongements (0,a) et (0,b) indistinguables en source divergent en moyenne cible uniforme | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E6-09](../../E6.md) | Après perte de la distinction entre deux états, la politique de gestes a,b reste réalisable | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### E7

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E7-01](../../E7.md) | Règle stockée a mais non déclenchée car sa prémisse b manque | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E7-02](../../E7.md) | Déduction fermée si aucune des hypothèses a,b ne demeure ouverte | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [E7-03](../../E7.md) | La tactique cite la prémisse a admise parmi les indices de 0 à b | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E7-04](../../E7.md) | Sur un domaine singleton, ensemble prouvé a et vrai b sont mutuellement inclus | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E7-07](../../E7.md) | Lampe d’arrêt atteignable pour un programme fini à deux transitions successives activées par a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E7-08](../../E7.md) | La borne de feuilles interdit de distinguer 8+a hypothèses avec 3+b questions binaires | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E7-10](../../E7.md) | Deux semi-procédures complémentaires couvrent les cas positif a et négatif b et garantissent ainsi une décision | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### E8

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E8-01](../../E8.md) | « Certains » asserté a, enrichissement « pas tous » maintenu sans annulation b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E8-02](../../E8.md) | Après faute a, obligation de réparation encore active si réparation b absente | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E8-05](../../E8.md) | Les vocabulaires réduits aux variables a et b partagent un symbole | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E8-08](../../E8.md) | L’unique paire concurrente ne bloque pas le mariage, préférences strictes a,b | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E8-10](../../E8.md) | Le quotient Lᵃ/Lᵇ est sans dimension | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### E11

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E11-02](../../passe-2/E11.md) | Triangle éventuellement plat de côtés 1+a,1+b,3 réalisable dans le plan | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E11-03](../../passe-2/E11.md) | Point du plan immobilisé au premier ordre par les contraintes linéaires ax=0, by=0 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E11-05](../../passe-2/E11.md) | Birapports des points 0,1,2,3+a et 0,1,2,3+b identiques | 9 | 1001 | 00 / 10 | 00 / 01 | oui |
| [E11-08](../../passe-2/E11.md) | Segments reliant les niveaux a→b et 1−a→1−b entre deux verticales se coupent intérieurement | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E11-09](../../passe-2/E11.md) | b dans l’enveloppe convexe de 0 et a | 13 | 1011 | 01 / 11 | 00 / 01 | — |
| [E11-10](../../passe-2/E11.md) | Sur [0,b], la distance au site 1+a excède celle à 0 de plus de 1 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E11-11](../../passe-2/E11.md) | Corps de demi-largeur 1+b admissible dans un couloir de largeur 2+2a | 13 | 1011 | 01 / 11 | 00 / 01 | oui |
| [E11-13](../../passe-2/E11.md) | Phase de 300+30a degrés avançant de 20+20b degrés, le relèvement franchit 360 | 8 | 0001 | 01 / 11 | 10 / 11 | oui |
| [E11-14](../../passe-2/E11.md) | Les points 2a−1 et 2b−1 sont séparés dans la droite privée de zéro | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### E12

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E12-02](../../passe-2/E12.md) | Borne supérieure arrondie vers le haut de (1+a+b)/2 strictement supérieure à 1 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E12-03](../../passe-2/E12.md) | Le polynôme (x−a)²+(a−b)² a une racine double réelle | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E12-05](../../passe-2/E12.md) | La suite (a−b)/(n+1) atteint sa limite zéro à un rang fini | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E12-06](../../passe-2/E12.md) | Pour f(x)=(1+a)x, une erreur d’entrée ≤1/2 garantit une erreur ≤(1+b)/2 | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E12-07](../../passe-2/E12.md) | Fonction affine de pentes a et b de part et d’autre de 0, continue en 0, dérivable en 0 | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E12-08](../../passe-2/E12.md) | L’erreur exacte du rectangle gauche pour (1+a)x sur [0,1] dépasse (1+b)/2 | 4 | 0010 | 00 / 10 | 10 / 11 | oui |
| [E12-09](../../passe-2/E12.md) | La constante zéro et t² résolvent toutes deux x′=(a+b)√x depuis zéro pour t≥0 | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E12-10](../../passe-2/E12.md) | x′=x² depuis a, la solution  a/(1−at) reste finie sur [0,b] | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E12-11](../../passe-2/E12.md) | Origine attractive pour x suivant=(a+b)x | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [E12-13](../../passe-2/E12.md) | Position a atteignable depuis zéro en temps un avec vitesse absolue ≤b | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E12-14](../../passe-2/E12.md) | Les durées ((2+a+b)/4)^n ont une somme finie | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E12-15](../../passe-2/E12.md) | Amplification du système (1+b)x=entrée, puis sortie (1+a)x, supérieure à 1 | 4 | 0010 | 00 / 10 | 10 / 11 | oui |

### E13

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E13-03](../../passe-2/E13.md) | Présupposition demandée a projetée faute de satisfaction locale b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E13-04](../../passe-2/E13.md) | Accommodation non ambiguë parmi deux référents compatibles selon a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E13-05](../../passe-2/E13.md) | Antécédent introduit a dans une portée encore ouverte b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E13-08](../../passe-2/E13.md) | Extension de portée de {0,a} à {0,b} valide par inclusion | 11 | 1101 | 00 / 10 | 10 / 11 | oui |
| [E13-09](../../passe-2/E13.md) | Succès collectif acquis mais lecture distributive non vérifiée pour les individus a,b | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E13-10](../../passe-2/E13.md) | Promesse a sans réalisation b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E13-11](../../passe-2/E13.md) | Une seule alternative compatible parmi deux réponses a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E13-12](../../passe-2/E13.md) | Individu seulement intentionnel, témoin dans le désir a et absent du monde réel b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E13-14](../../passe-2/E13.md) | Les lectures stricte et relâchée renvoient à des possesseurs a,b distincts | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E13-16](../../passe-2/E13.md) | Activité commencée a mais inachevée b=0 | 4 | 0010 | 00 / 10 | 10 / 11 | — |

### E14

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E14-02](../../passe-2/E14.md) | Horloges (a,0) et (0,b) incomparables | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E14-05](../../passe-2/E14.md) | Écriture a terminée avant lecture b sans autre écriture, histoire linéarisable | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E14-07](../../passe-2/E14.md) | Quorums {0,a} et {1,1−b} ayant un membre commun | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E14-09](../../passe-2/E14.md) | Dans un tour synchrone sans panne, toutes les deux réponses nécessaires arrivent selon a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E14-10](../../passe-2/E14.md) | Deux destinataires ont reçu du même émetteur des valeurs incompatibles a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E14-11](../../passe-2/E14.md) | Sans livraison ultérieure, deux répliques a,b donnent déjà la même valeur que leur fusion max | 9 | 1001 | 00 / 10 | 00 / 01 | oui |
| [E14-14](../../passe-2/E14.md) | Un ajout a survit dans un ensemble à suppression observée si son identifiant est absent des suppressions b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E14-15](../../passe-2/E14.md) | Deux nœuds anonymes ayant états a,b restent identiques après échange sur deux nœuds avec copie du voisin | 9 | 1001 | 00 / 10 | 00 / 01 | — |

### E15

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E15-02](../../passe-2/E15.md) | Deux théories imposent des tailles exactes 1+a et 1+b sur une sorte commune compatible | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E15-03](../../passe-2/E15.md) | L’entier partagé x∈{0,1} respecte au moins une branche autorisée a pour 0 ou b pour 1 | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E15-08](../../passe-2/E15.md) | État possible a de masse b nulle, obstacle au passage de presque sûr à nécessaire | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E15-11](../../passe-2/E15.md) | Les garanties A⇒B et B⇒A ont au moins une base externe a,b pour les amorcer | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E15-14](../../passe-2/E15.md) | Erreur a propagée avec gain 2 puis erreur b dépasse le budget 2 | 8 | 0001 | 01 / 11 | 10 / 11 | oui |

### E16

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E16-07](../../passe-2/E16.md) | Sur (0,1), le pic n(a+b) sur (0,1/n) garde une intégrale strictement positive malgré sa limite nulle | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E16-08](../../passe-2/E16.md) | Annonce vraie de p et ignorance de p, p actuel a et alternative ¬p présente b, qui détruit sa propre vérité | 8 | 0001 | 01 / 11 | 10 / 11 | oui |
| [E16-10](../../passe-2/E16.md) | Les deux flux garantissent par leurs bornes 1+a et 1+b la fermeture de la fenêtre [0,2) | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### E19

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E19-01](../../passe-3/E19.md) | Un relevé de trois angles 60,60+a,60+b degrés a un excès positif | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E19-02](../../passe-3/E19.md) | Dans le demi-plan supérieur, les points (a,1) et (b,2) ont la même verticale géodésique | 9 | 1001 | 00 / 10 | 00 / 01 | oui |
| [E19-03](../../passe-3/E19.md) | Deux transports donnés par rotations de a et b quarts de tour diffèrent sur (1,0) | 6 | 0110 | 00 / 10 | 00 / 01 | oui |
| [E19-05](../../passe-3/E19.md) | Courbures intrinsèques ponctuelles a et b incompatibles avec une isométrie locale les identifiant | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E19-07](../../passe-3/E19.md) | Deux cartes localement croissantes sur domaines distincts ont des images [0,1+a] et [3−b,4] qui se touchent | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E19-08](../../passe-3/E19.md) | Étirement anisotrope pour la matrice diagonale (1+a,1+b) | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E19-09](../../passe-3/E19.md) | Le champ plan (ay,bx) admet un potentiel sur tout le plan | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E19-10](../../passe-3/E19.md) | Le minimum de (x−a)²+(x−b)² se situe strictement entre zéro et un | 6 | 0110 | 00 / 10 | 00 / 01 | oui |

### E20

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E20-02](../../passe-3/E20.md) | Les états groupés ont même probabilité a/2 et b/2 de sortir vers l’autre classe | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E20-03](../../passe-3/E20.md) | Distribution proportionnelle à (1+a,1+b) stationnaire sous échange des états | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E20-04](../../passe-3/E20.md) | Atteinte possible en deux essais indépendants de chances a/2 puis b/2 | 14 | 0111 | 00 / 10 | 00 / 01 | oui |
| [E20-05](../../passe-3/E20.md) | Espérance infinie pour la queue P(T≥n)=1/n^(1+a+b), n≥1 | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [E20-06](../../passe-3/E20.md) | Probabilités de sortie (1+a)/3 et (1+b)/3 différentes à deux âges | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E20-07](../../passe-3/E20.md) | Deux horloges exponentielles indépendantes de taux 1+a et 1+b, la première gagne plus d’une fois sur deux | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E20-08](../../passe-3/E20.md) | Décision immédiate adaptée si les futurs indistinguables prescrivent a et b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E20-09](../../passe-3/E20.md) | Descendance 2 de probabilité (a+b)/3 sinon 0, plus petite racine d’extinction strictement sous 1 | 8 | 0001 | 01 / 11 | 10 / 11 | oui |
| [E20-10](../../passe-3/E20.md) | Deux incréments a,b, variation quadratique discrète égale à un | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E20-12](../../passe-3/E20.md) | Le point fixe zéro de x suivant=(1+a−b)x−x² a un multiplicateur supérieur à 1 | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E20-13](../../passe-3/E20.md) | La section de retour r↦1+(a+b)(r−1)/2 contracte les écarts au cycle unité | 7 | 1110 | 01 / 11 | 10 / 11 | — |
| [E20-14](../../passe-3/E20.md) | États 2a−1 et 2b−1 dans des bassins distincts de l’application signe | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### E21

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E21-02](../../passe-3/E21.md) | Les images a,b se factorisent de façon unique par la projection de deux éléments sur un singleton | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E21-03](../../passe-3/E21.md) | Un carré de traductions par xor a et xor b avec côtés identités commute sur les bits | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E21-04](../../passe-3/E21.md) | Recollement unique des sections (0,a) et (b,1) sur trois sites | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E21-05](../../passe-3/E21.md) | Sur le corps à deux éléments, image de la multiplication par a égale au noyau de la multiplication par b | 6 | 0110 | 00 / 10 | 00 / 01 | oui |
| [E21-06](../../passe-3/E21.md) | Sur un cycle binaire, le cycle de coefficient a reste non nul modulo les bords engendrés par b | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E21-07](../../passe-3/E21.md) | Maximiser x sous 0≤x≤1, témoin primal a et borne duale 1+b de même valeur | 4 | 0010 | 00 / 10 | 10 / 11 | oui |
| [E21-08](../../passe-3/E21.md) | Fragment fini demandant 1+a constantes distinctes réalisable sur 1+b points | 11 | 1101 | 00 / 10 | 10 / 11 | — |
| [E21-09](../../passe-3/E21.md) | Filtre préalable, cohérence supposée, axiomes effectivement énumérables a et force arithmétique suffisante b attestées | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E21-11](../../passe-3/E21.md) | Sur deux lignes de diagonale a,b, le mot diagonal complémenté est non constant | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E21-12](../../passe-3/E21.md) | Sur les bits, x↦min(x,a) est adjoint gauche de y↦max(1−b,y) | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E21-13](../../passe-3/E21.md) | Sur [0,1), (a−b)xⁿ converge simplement vers zéro mais non uniformément | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E21-15](../../passe-3/E21.md) | Les troncatures de √(1+a+b) n’ont pas de limite rationnelle | 14 | 0111 | 00 / 10 | 00 / 01 | — |

### E22

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E22-01](../../passe-3/E22.md) | Traduire sans choisir entre deux genres si les référents compatibles exigent a et b distincts | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E22-02](../../passe-3/E22.md) | La traduction b supprime le marqueur de source indirecte a | 4 | 0010 | 00 / 10 | 10 / 11 | — |
| [E22-04](../../passe-3/E22.md) | Deux marqueurs négatifs a,b expriment une seule négation sous concordance et deux par composition | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E22-05](../../passe-3/E22.md) | Les lectures {0,a} sont strictement incluses dans {0,b} | 2 | 0100 | 01 / 11 | 00 / 01 | — |
| [E22-07](../../passe-3/E22.md) | Deux conventions locales a,b inversent ou conservent successivement le bit initial, avec changement final | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E22-09](../../passe-3/E22.md) | Une proposition passe au terrain commun sous acceptations explicites a et b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E22-11](../../passe-3/E22.md) | Après un mot de vraisemblances (1+a)/2 et (1+b)/2, la première intention équiprobable devient majoritaire | 4 | 0010 | 00 / 10 | 10 / 11 | oui |
| [E22-13](../../passe-3/E22.md) | Choisir entre deux sujets de pertinence a,b pour une question focalisée sur le sujet donne une seule réponse | 6 | 0110 | 00 / 10 | 00 / 01 | — |

### E23

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E23-03](../../passe-3/E23.md) | Diffusion avec mémoire par liens successifs 0→1 puis 1→2 présents selon a,b | 8 | 0001 | 01 / 11 | 10 / 11 | — |
| [E23-04](../../passe-3/E23.md) | Le consensus imposant partout la valeur du premier a conserve la somme initiale a+b | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E23-05](../../passe-3/E23.md) | Opinions a,b séparées au seuil de confiance 1/2 | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E23-07](../../passe-3/E23.md) | Majorités incohérentes sur p,q,¬(p∧q) pour (1,0,1),(0,1,1),(a,b,¬(a∧b)) | 8 | 0001 | 01 / 11 | 10 / 11 | oui |
| [E23-08](../../passe-3/E23.md) | L’action ne révèle rien du signal privé si les deux signaux donnent a,b identiques | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E23-12](../../passe-3/E23.md) | Jeu à deux joueurs, valeur du premier seul a, du second seul 0, du duo b, contribution moyenne positive du premier | 14 | 0111 | 00 / 10 | 00 / 01 | oui |

### E24

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E24-01](../../passe-3/E24.md) | Couplage de bits certains a,b avec égalité presque sûre | 9 | 1001 | 00 / 10 | 00 / 01 | oui |
| [E24-02](../../passe-3/E24.md) | Sous indépendance, deux succès de chances a/2 et b/2 ont une chance conjointe positive | 8 | 0001 | 01 / 11 | 10 / 11 | oui |
| [E24-03](../../passe-3/E24.md) | Réponses de strates a,b, rééquilibrage uniforme différent de la moyenne sélectionnée en proportion trois contre un | 6 | 0110 | 00 / 10 | 00 / 01 | oui |
| [E24-04](../../passe-3/E24.md) | Choix adaptatif du meilleur des deux indicateurs de couverture a,b donnant une couverture réalisée | 14 | 0111 | 00 / 10 | 00 / 01 | — |
| [E24-06](../../passe-3/E24.md) | Garanties conditionnelles (1+a)/2 et (1+b)/2 donnent ensemble plus de 1/2 | 8 | 0001 | 01 / 11 | 10 / 11 | oui |

### E25

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E25-01](../../passe-3/E25.md) | La table unaire (a,b) échappe aux compositions de l’identité et de NON | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E25-02](../../passe-3/E25.md) | Inventer une opération unaire involutive dont les images prescrites sont a et b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E25-04](../../passe-3/E25.md) | La partition grossière doit être scindée pour respecter les sorties a,b | 6 | 0110 | 00 / 10 | 00 / 01 | — |
| [E25-06](../../passe-3/E25.md) | Aucun substitut ne valide la prémisse a et aucune preuve b, admissibilité vacante sans dérivation | 1 | 1000 | 00 / 10 | 00 / 01 | — |
| [E25-08](../../passe-3/E25.md) | Contre-exemple à la réécriture de a∧b en b | 2 | 0100 | 01 / 11 | 00 / 01 | oui |
| [E25-09](../../passe-3/E25.md) | Déplier l’abréviation z:=a dans une preuve de z=b donne une égalité vraie | 9 | 1001 | 00 / 10 | 00 / 01 | — |
| [E25-10](../../passe-3/E25.md) | Avec identité et composition, ajouter NON selon a et constante zéro selon b engendre les quatre fonctions unaires | 8 | 0001 | 01 / 11 | 10 / 11 | — |

### E26

| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |
|---|---|---:|---|---|---|---|
| [E26-03](../../passe-3/E26.md) | Deux positions sur deux sites de marges P(1)=a/2,b/2, une rencontre peut être évitée avec probabilité positive | 14 | 0111 | 00 / 10 | 00 / 01 | oui |
| [E26-07](../../passe-3/E26.md) | Orientations relatives a,b et identité composées sur un cycle sans inversion résiduelle | 9 | 1001 | 00 / 10 | 00 / 01 | oui |
| [E26-18](../../passe-3/E26.md) | Un paiement n(a+b) de probabilité 1/n, nul sinon, tend vers 0 en probabilité mais garde une espérance positive | 14 | 0111 | 00 / 10 | 00 / 01 | oui |
| [E26-31](../../passe-3/E26.md) | Extensions z=a et z=b incompatibles sous un même nom mais compatibles avec noms frais | 6 | 0110 | 00 / 10 | 00 / 01 | oui |
