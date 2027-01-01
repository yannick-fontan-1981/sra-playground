# U825b · Comment faire apparaître une relation que personne ne lisait ?

[Protocole](U825-protocole.md) · [Gel du modèle](https://github.com/yannick-fontan-1981/sra-playground/tree/a9a7eb47bd86b358eb5bd8abd77a741fc488c0e5) · [Trajectoires et mesures](evidence/U825b-unit.json.gz) · [Vérificateur](../../scripts/unified/unit-results.mjs)

**29 structures sur 40** résistent aux cinq lois et aux deux vues, contre 21 auparavant. On obtient 163 couples structure–loi sur 200 contre 123, soit 40 gains et aucune perte. C'est un résultat de développement sur la réserve désormais ouverte de U823. Les unités de compte sont des problèmes synthétiques et leurs variantes. Les 728 trajectoires témoins déjà enregistrées reproduisent les décisions, les preuves, les retours et le coût logique antérieurs.

## Premier choix reconstruit

Sur la structure 16 en présentation horizontale, le précédent modèle s'arrête avant toute commande. Une seule bande présente un signe isolé. La règle de répétition des dimensions ne l'admet pas. Des bandes de longueurs 10 et 15 à épaisseur identique suggèrent une largeur 5. Le découpage est vérifié sur les intérieurs, les appariements et la marque de sélection. Le modèle retrouve quatre relations, imagine 14 substitutions sur les huit positions modifiables, en conserve trois qui rendent la relation complète possible et recherche les positions 1 et 4. Ce sont des hypothèses à éprouver. Il quitte la position 7 par la commande 4 et termine sous réponse inverse en sept gestes. Sans le ciblage, il commence par 1 et termine en quinze gestes.

| Bras | Structures /40 | Couples /200 | Gestes des deux vues | Développements | Arêtes facturées | p95 en ms |
|---|---:|---:|---:|---:|---:|---:|
| U824 | 21 | 123 | 4 038 | 6 386 700 | 33 427 534 | 19,46 |
| Découpe par diviseur | 29 | 163 | 4 732 | 6 462 298 | 37 433 182 | 18,56 |
| Un signe isolé suffit | 29 | 163 | 4 732 | 6 462 298 | 37 476 622 | 18,27 |
| Sans hypothèse de substitution | 11 | 148 | 6 724 | 1 152 474 | 39 316 574 | 11,43 |
| Réessai simple après silence | 29 | 163 | 4 732 | 6 462 298 | 37 299 906 | 18,50 |
| Calcul direct à hypothèses égales | 29 | 163 | 4 732 | 6 462 298 | 37 433 182 | 18,42 |

Le gain sur le précédent modèle se concentre dans la famille des groupes. Sur les quatre autres familles les 320 trajectoires conservent les mêmes preuves. Les 694 gestes supplémentaires sont ceux des nouvelles réussites. Le témoin à signe isolé, le réessai simple et le direct retrouvent chacun les 400 trajectoires du modèle. Le direct retrouve aussi tous les éléments comparés des décisions. Aucune supériorité de l'index ou de la gestion élaborée du délai n'est établie. Les p95 incluent la perception et la recherche du lecteur. Quatre travailleurs se partageaient la machine. Les durées n'autorisent pas un classement de vitesse.

Comparé au même découpage sans ciblage, le modèle gagne 41 couples et en perd 26. Les scores par famille sont 24 contre 24 pour les ramifications, 40 contre 23 pour les relais, 40 contre 30 pour les groupes, **19 contre 31 pour les convergences**, 40 contre 40 pour les terminaisons. La décision d'explorer les substitutions demeure donc risquée.

## Épreuve et limite du mécanisme

Un unique problème construit n'a aucun signe isolé. Huit sélections de départ, trois lois actives et deux vues donnent **24/24** couples pour la déduction géométrique, 0 pour la variante à signe isolé, 18 pour le découpage sans ciblage. Par exemple avec la cinquième sélection et la réponse retardée, la commande horizontale 3 remplace 1. Le modèle rejoint la première position, insiste après le premier silence et réussit en six gestes. Le témoin échoue en dix. Ce problème a servi à concevoir l'essai et ne démontre aucune généralisation indépendante.

Sur les quarante structures, les lois de contrainte et de délai variable donnent respectivement 22 et 17 couples réussis contre 20 et 15 précédemment. Le réessai simple réussit 21 couples sous délai variable. Aucun modèle ne gagne sous délai long. Sous immobilité, le candidat dépense 592 gestes contre 480 pour le précédent, et 112 de plus sur le problème construit. Tous s'abstiennent sur les quatre témoins rivaux. Le prochain enjeu est de chiffrer le coût d'une enquête supplémentaire face à une impossibilité, en préservant les stratégies déjà faisables.

## Reproduction

Le protocole indique la commande du gel Node 24.22.1. Les six bras donnent 4 752 épisodes et 50 878 gestes. Tous ont été rejoués et contrôlés par le décodeur distinct. Maximum 12 branches sur 32 pour le modèle. Pour contrôler l'archive, lancer `node scripts/unified/unit-results.mjs` puis `node --test tests/unified/unit-results.test.mjs`. Pour une nouvelle exécution, utiliser un chemin de sortie vierge, `node scripts/unified/unit-results.mjs ../u-lab/U825-matrix docs/unified/evidence/U825b-unit.json.gz` dans une copie où l'archive de sortie est absente. Aucune lecture du jury. Le défaut et les spécialistes restent inchangés.