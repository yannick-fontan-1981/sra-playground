# B19 · Index des 443 reconstructions conditionnelles

[Lecture et restrictions](B19.md) · [Carte initiale](../CARTE.md) · [Signatures](../OPERATIONS.md)

## Disponibilité des services et des méthodes déclarées

Chaque configuration suppose la syntaxe, les relations interprétées et les deux constructeurs logiques. Colonnes 2 et 3 avec tous les apports. La dernière colonne les retire. Les deux recettes conditionnelles sont désactivées dans la colonne 2.

| Services conservés | Initial | Recettes finies | Recettes sans apports |
|---|---:|---:|---:|
| ∅ | 63 | 63 | 49 |
| fixe | 87 | 132 | 73 |
| liste | 119 | 119 | 95 |
| fixe + liste | 146 | 203 | 121 |
| pli | 106 | 106 | 49 |
| fixe + pli | 132 | 132 | 73 |
| liste + pli | 173 | 203 | 121 |
| fixe + liste + pli | 203 | 203 | 121 |
| terme | 131 | 131 | 58 |
| fixe + terme | 158 | 224 | 83 |
| liste + terme | 215 | 215 | 123 |
| fixe + liste + terme | 248 | 330 | 153 |
| pli + terme | 195 | 195 | 58 |
| fixe + pli + terme | 224 | 224 | 83 |
| liste + pli + terme | 293 | 330 | 153 |
| fixe + liste + pli + terme | 330 | 330 | 153 |
| trace | 98 | 98 | 69 |
| fixe + trace | 141 | 196 | 109 |
| liste + trace | 170 | 170 | 126 |
| fixe + liste + trace | 218 | 287 | 170 |
| pli + trace | 148 | 148 | 69 |
| fixe + pli + trace | 196 | 196 | 109 |
| liste + pli + trace | 233 | 287 | 170 |
| fixe + liste + pli + trace | 287 | 287 | 170 |
| terme + trace | 177 | 177 | 81 |
| fixe + terme + trace | 231 | 307 | 124 |
| liste + terme + trace | 285 | 285 | 159 |
| fixe + liste + terme + trace | 348 | 443 | 210 |
| pli + terme + trace | 248 | 248 | 81 |
| fixe + pli + terme + trace | 307 | 307 | 124 |
| liste + pli + terme + trace | 373 | 443 | 210 |
| fixe + liste + pli + terme + trace | 443 | 443 | 210 |

## Requêtes, méthodes et obligations

Chaque alternative est minimale par inclusion dans ce graphe sous les hypothèses B19. La colonne « Méthodes » conserve les appels composés à justifier, y compris les appels indirects. Les conditions initiales restent obligatoires. Aucun nombre dans ce tableau ne vaut score de jeu.

### A · Langage et représentation

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [A01](../../../INVENTAIRE.md#famille-a) | Symboles, constantes, variables et types | ∅ | ∅ | ∅ | Convention | Tables et étiquettes de type déjà fournies. |
| [A02](../../../INVENTAIRE.md#famille-a) | Substitution et unification | terme | ∅ | substitue + unifie | Graphe seul | Termes finis libres et test d’occurrence. |
| [A03](../../../INVENTAIRE.md#famille-a) | Prédicats à plusieurs arguments | ∅ | ∅ | ∅ | Convention | Ordre et arité des positions. |
| [A04](../../../INVENTAIRE.md#famille-a) | Rôles relatifs au contexte | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Lier la propriété à l’acteur et au contexte. |
| [A05](../../../INVENTAIRE.md#famille-a) | Origine et portée d’une assertion | trace | ∅ | archive | Graphe seul | Portée par épisode et source. |
| [A06](../../../INVENTAIRE.md#famille-a) | Objets, propriétés et événements réifiés | terme + trace | ∅ | archive | Graphe seul | Donner un identifiant à l’événement cité. |
| [A07](../../../INVENTAIRE.md#famille-a) | Sous-types, héritage et exceptions de type | fixe ou liste + pli | ∅ | ferme | Héritage transitif, retirer le veto sur c | Héritage transitif puis exceptions prioritaires. |
| [A08](../../../INVENTAIRE.md#famille-a) | Niveaux de description et unités | terme | mesure | substitue + unifie | Graphe seul | Refuser les unités incompatibles. |
| [A09](../../../INVENTAIRE.md#famille-a) | Représentations équivalentes | terme | ∅ | substitue | Graphe seul | Normaliser les noms liés avant comparaison. |

### B · Perception symbolique et segmentation

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [B01](../../../INVENTAIRE.md#famille-b) | Décomposer la scène en composantes | fixe + trace ou liste + pli + trace | lire | archive + ferme + observe | Graphe seul | Voisinage et critère d’appartenance fournis. |
| [B02](../../../INVENTAIRE.md#famille-b) | Inférer la grille et les motifs | liste + terme + trace | lire | apprend + archive + cherche + contraste + invente + observe + ordre | Graphe seul | Comparer les pas et origines de grille possibles. |
| [B03](../../../INVENTAIRE.md#famille-b) | Lire une légende et son domaine | liste + trace | lire | affecte + aligne + archive + observe | Graphe seul | Tester le lien entre signe et objet. |
| [B04](../../../INVENTAIRE.md#famille-b) | Confronter deux indices | trace | lire | archive + contraste + observe | Graphe seul | Acquérir les deux indices puis chercher une contradiction. |
| [B05](../../../INVENTAIRE.md#famille-b) | Comparer bord, centre et parties | liste | ∅ | affecte + aligne | Graphe seul | Rechercher l’alignement avant la comparaison des parties. |
| [B06](../../../INVENTAIRE.md#famille-b) | Segmentations concurrentes | liste + terme + trace | lire | archive + cherche + observe | Graphe seul | Conserver plusieurs partitions concurrentes. |
| [B07](../../../INVENTAIRE.md#famille-b) | Séparer interface, décor et entités actives | trace | lire | archive + contraste + observe | Graphe seul | Tester ce qui change sans effet sur le monde. |
| [B08](../../../INVENTAIRE.md#famille-b) | Définir un nouveau capteur symbolique | liste + terme + trace | lire | archive + cherche + invente + observe + ordre | Graphe seul | Grammaire de propriétés mesurables et test réservé. |
| [B09](../../../INVENTAIRE.md#famille-b) | Regrouper par mouvement commun | trace | lire | archive + observe | Graphe seul | Regrouper par déplacement compatible. |

### C · Identité et permanence

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [C01](../../../INVENTAIRE.md#famille-c) | Associer deux observations | liste | ∅ | ordre | Graphe seul | Apparier les observations et conserver les ex æquo. Autoriser des arrivées et disparitions. |
| [C02](../../../INVENTAIRE.md#famille-c) | Occultation et réapparition | liste | ∅ | simule | Graphe seul | Conserver les trajectoires masquées compatibles. |
| [C03](../../../INVENTAIRE.md#famille-c) | Transformation et saut discontinu | liste | ∅ | affecte + aligne + simule | Graphe seul | Distinguer transformation et remplacement. |
| [C04](../../../INVENTAIRE.md#famille-c) | Ambiguïté d’identité | liste | ∅ | affecte | Graphe seul | Exhiber deux attributions admissibles. |
| [C05](../../../INVENTAIRE.md#famille-c) | Séparer instance et rôle | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Abstraire l’identité en gardant le rôle. |
| [C06](../../../INVENTAIRE.md#famille-c) | Création, destruction, fusion et scission | trace | ∅ | archive | Graphe seul | Autoriser les filiations plusieurs à plusieurs. |
| [C07](../../../INVENTAIRE.md#famille-c) | Identité de groupe et relation partie-tout | trace | ∅ | archive | Graphe seul | Garder le groupe à travers les changements de membres observés. |
| [C08](../../../INVENTAIRE.md#famille-c) | Persistance de propriétés cachées | liste | ∅ | simule | Graphe seul | Prédire après permutation des apparences. |

### D · Mémoire, attention et récupération

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [D01](../../../INVENTAIRE.md#famille-d) | Mémoire épisodique indexée | trace | ∅ | archive + rappel | Graphe seul | Restreindre aux épisodes disponibles à la date. |
| [D02](../../../INVENTAIRE.md#famille-d) | Mémoire relationnelle | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Joindre sur le même épisode et témoin. |
| [D03](../../../INVENTAIRE.md#famille-d) | Paires de traces contrastées | trace | ∅ | archive + contraste | Graphe seul | Maintenir les autres facteurs constants. |
| [D04](../../../INVENTAIRE.md#famille-d) | Extraire une régularité de plusieurs épisodes | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Tester sur un épisode retiré. |
| [D05](../../../INVENTAIRE.md#famille-d) | Rappel sous conditions | trace | ∅ | archive + rappel | Graphe seul | Filtrer par les conditions d’application. |
| [D06](../../../INVENTAIRE.md#famille-d) | Attention guidée par une question | trace | ∅ | archive + rappel | Graphe seul | Chercher les événements pertinents pour le but. |
| [D07](../../../INVENTAIRE.md#famille-d) | Consolidation et compression | fixe + trace ou liste + pli + trace | mesure | archive + calcule + ferme + optimise + ordre + origine | Réduire le coût de codage des exceptions sous le seuil de compression | Mesurer la compression et conserver les exceptions. |
| [D08](../../../INVENTAIRE.md#famille-d) | Oubli sélectif et récupération | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine + rappel + revise | Graphe seul | Masquer sans détruire la provenance. |
| [D09](../../../INVENTAIRE.md#famille-d) | Révision rétrospective des traces | fixe + terme + trace ou liste + pli + terme + trace | ∅ | archive + ferme + origine + revise | Graphe seul | Réappliquer les prédicats révisés aux faits d’époque. |
| [D10](../../../INVENTAIRE.md#famille-d) | Mémoire prospective | trace | controle | arbitre + archive + ordre | Graphe seul | Réactiver une intention quand sa garde devient vraie. |

### E · Déduction et calcul logique

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E01](../../../INVENTAIRE.md#famille-e) | Conjonction et jointure avec égalités | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Réutiliser une colonne ou imposer son identité. |
| [E02](../../../INVENTAIRE.md#famille-e) | Disjonction des moyens, conjonction des besoins | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Conserver la portée des alternatives. |
| [E03](../../../INVENTAIRE.md#famille-e) | Variables partagées et témoins | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Projeter après avoir lié le même témoin. |
| [E04](../../../INVENTAIRE.md#famille-e) | Quantification universelle et existentielle | ∅ | ∅ | ∅ | 2 évaluations B11 sur piles | Respecter l’ordre des quantificateurs. |
| [E05](../../../INVENTAIRE.md#famille-e) | Négation explicite et monde ouvert | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Deux sources de preuve, niées séparément. |
| [E06](../../../INVENTAIRE.md#famille-e) | Implication, équivalence et nécessité | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Nécessité relative aux mondes accessibles fournis. |
| [E07](../../../INVENTAIRE.md#famille-e) | Chaînage avant jusqu’au point fixe | fixe ou liste + pli | ∅ | ∅ | Ajouter la seconde prémisse d’une règle conjointe | Règles positives sur une base finie. |
| [E08](../../../INVENTAIRE.md#famille-e) | Résolution, réfutation et preuve par cas | terme | axiomes | preuve + substitue + unifie | Graphe seul | Décharger toutes les branches, contrôler leur exhaustivité. |
| [E09](../../../INVENTAIRE.md#famille-e) | Règles récursives et négation stratifiée | fixe ou liste + pli | ∅ | ∅ | Retirer une justification indirecte de blocage en strate basse | Ordre des strates et absence de cycle négatif. |
| [E10](../../../INVENTAIRE.md#famille-e) | Preuve inductive ou par invariant | terme | axiomes | preuve | Graphe seul | Base et étape pour toute taille admise. |
| [E11](../../../INVENTAIRE.md#famille-e) | Raisonnement équationnel et congruence | fixe + terme ou liste + pli + terme | ∅ | ferme + substitue | Graphe seul | Fermeture par congruence sur termes donnés. |
| [E12](../../../INVENTAIRE.md#famille-e) | Raisonnement hypothétique et décharge | terme + trace | axiomes | archive + branche + preuve | Graphe seul | Aucun fait local ne s’échappe sans décharge. |

### F · Révision des croyances et justification

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [F01](../../../INVENTAIRE.md#famille-f) | Provenance des faits | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine | Graphe seul | Identifier les feuilles de la justification. |
| [F02](../../../INVENTAIRE.md#famille-f) | Réfuter une explication par son retour | fixe + trace ou liste + pli + trace | ∅ | archive + contraste + ferme + origine + revise | Graphe seul | Ne retirer une explication qu’en présence d’une prédiction contredite. |
| [F03](../../../INVENTAIRE.md#famille-f) | Révision limitée à un sujet et un épisode | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine + revise | Graphe seul | Limiter l’invalidation aux faits visés. |
| [F04](../../../INVENTAIRE.md#famille-f) | Défaut avec exception apprise | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Retirer les cas où une exception est établie. |
| [F05](../../../INVENTAIRE.md#famille-f) | Justifications multiples et rétraction sélective | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine + revise | Graphe seul | Conserver toute autre dérivation indépendante. |
| [F06](../../../INVENTAIRE.md#famille-f) | Ensembles minimaux incompatibles | liste | ∅ | ordre + sous | Graphe seul | Conflit minimal par inclusion. |
| [F07](../../../INVENTAIRE.md#famille-f) | Raisonnement non monotone et priorités | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + ordre + origine + revise | Graphe seul | Règle de priorité fournie sur les arguments. |
| [F08](../../../INVENTAIRE.md#famille-f) | Paraconsistance locale | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Restreindre les règles à la propagation des soutiens explicites. La paire de bits seule ne fixe pas la logique. |
| [F09](../../../INVENTAIRE.md#famille-f) | Révision minimale et retour à une ancienne théorie | fixe + liste + trace ou liste + pli + trace | mesure | archive + calcule + diagnostic + optimise + ordre + sous | Graphe seul | Distance de changement et versions réversibles. |

### G · Ensembles, nombres et structures

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [G01](../../../INVENTAIRE.md#famille-g) | Comptage, ordre et extrema | fixe ou pli | mesure | calcule + ordre | Graphe seul | Compter par groupe et conserver les égalités. |
| [G02](../../../INVENTAIRE.md#famille-g) | Sélection, projection et regroupement | liste | ∅ | temoins | Graphe seul | Conserver les clés de groupe après projection. |
| [G03](../../../INVENTAIRE.md#famille-g) | Différence et intersection de descriptions | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Différence et intersection à schéma égal. |
| [G04](../../../INVENTAIRE.md#famille-g) | Ensembles, multisets et multiplicité | fixe ou pli | mesure | calcule + poids | Graphe seul | Compter les occurrences avant projection. |
| [G05](../../../INVENTAIRE.md#famille-g) | Arithmétique entière, rationnelle et intervalles | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Préciser domaine numérique et arrondi. |
| [G06](../../../INVENTAIRE.md#famille-g) | Congruences, parité et périodicité | fixe ou pli | mesure | calcule | Graphe seul | Opération compatible avec les classes de restes. |
| [G07](../../../INVENTAIRE.md#famille-g) | Algèbre linéaire et corps finis | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Corps, pivots et certificat de solution. |
| [G08](../../../INVENTAIRE.md#famille-g) | Conservation, bornes et monotonie | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Vérifier les invariants et bornes pour les transitions. |
| [G09](../../../INVENTAIRE.md#famille-g) | Suites, récurrences et fonctions par morceaux | fixe + terme ou pli + terme | mesure | calcule | Graphe seul | Cas de base, récurrence et séparation des gardes. |
| [G10](../../../INVENTAIRE.md#famille-g) | Calcul combinatoire et dénombrement | fixe + liste ou liste + pli | mesure | calcule | Graphe seul | Compter les objets distincts après contraintes. |

### H · Espace, topologie et symétries

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [H01](../../../INVENTAIRE.md#famille-h) | Voisinage, alignement et connexité | fixe ou liste + pli | ∅ | ferme | Relier les deux composantes par une arête | Chemins dans le voisinage choisi. |
| [H02](../../../INVENTAIRE.md#famille-h) | Passage critique et composantes | fixe + liste ou liste + pli | ∅ | coupe + ferme + ordre + sous | Graphe seul | Tester le retrait des sommets ou arêtes. |
| [H03](../../../INVENTAIRE.md#famille-h) | Chemins avec obstacles mobiles | liste | ∅ | ordre + plan + simule | Graphe seul | Actualiser les obstacles à chaque transition. |
| [H04](../../../INVENTAIRE.md#famille-h) | Orientation et réflexion | fixe + liste ou liste + pli | mesure | affecte + aligne + calcule | Graphe seul | Repère et transformations autorisées. |
| [H05](../../../INVENTAIRE.md#famille-h) | Contacts et positions relatives | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Coordonnées relatives et convention de contact. |
| [H06](../../../INVENTAIRE.md#famille-h) | Repères locaux et changement de référentiel | fixe ou pli | mesure | calcule | Graphe seul | Transformer les coordonnées entre repères. |
| [H07](../../../INVENTAIRE.md#famille-h) | Inclusion, chevauchement et frontières | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Déclarer le traitement de la frontière. |
| [H08](../../../INVENTAIRE.md#famille-h) | Action de groupe et réduction par symétrie | liste | ∅ | affecte + aligne | Graphe seul | Préserver buts et transitions sous l’action du groupe. |
| [H09](../../../INVENTAIRE.md#famille-h) | Isomorphisme et motifs de graphes | liste | ∅ | affecte + aligne | Graphe seul | Bijection et préservation dans les deux sens. |
| [H10](../../../INVENTAIRE.md#famille-h) | Géométrie métrique et visibilité | fixe ou pli | mesure | calcule | Graphe seul | Métrique, rayon et obstruction. |
| [H11](../../../INVENTAIRE.md#famille-h) | Réduction d’un problème à un autre | terme | axiomes | preuve + substitue | Graphe seul | Traduction, retour et préservation du verdict. |

### I · Temps et dynamique des événements

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [I01](../../../INVENTAIRE.md#famille-i) | Ordre et antériorité | ∅ | ∅ | ordre | 4 évaluations B11 sur piles | Passé et relation de précédence déjà représentés. |
| [I02](../../../INVENTAIRE.md#famille-i) | Contexte temporel construit | trace | ∅ | archive | Graphe seul | Fenêtres temporelles sur l’historique. |
| [I03](../../../INVENTAIRE.md#famille-i) | Estimation de phase et période | fixe + liste + terme ou liste + pli + terme | mesure | apprend + calcule + cherche + contraste + invente + ordre | Graphe seul | Séparer phase, période et effet d’une commande. |
| [I04](../../../INVENTAIRE.md#famille-i) | Durées et intervalles qualitatifs | ∅ | ∅ | ∅ | 2 évaluations B11 sur piles | Comparer les extrémités selon l’ordre fourni. |
| [I05](../../../INVENTAIRE.md#famille-i) | Effets différés et attribution temporelle | trace | loi | archive + cause + rappel | Graphe seul | Distinguer retard et nouvelle cause. |
| [I06](../../../INVENTAIRE.md#famille-i) | Horloges multiples et synchronisation | fixe ou pli | mesure | calcule | Graphe seul | Intersecter les fenêtres, tester les décalages. |
| [I07](../../../INVENTAIRE.md#famille-i) | Ordre partiel et indépendance d’événements | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Comparer les deux ordres et toute sortie pertinente encodée dans les états. |
| [I08](../../../INVENTAIRE.md#famille-i) | Automates et mémoire minimale du passé | fixe ou liste + pli | ∅ | stable | Distinguer deux états déterministes par leur observation future | Raffiner selon les continuations observables. |
| [I09](../../../INVENTAIRE.md#famille-i) | Sémantique temporelle des buts | fixe ou liste + pli | ∅ | atteint + stable | Retirer une boucle qui peut différer indéfiniment le but | Sémantique temporelle sur graphe fini. |

### J · Causalité et physique qualitative

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [J01](../../../INVENTAIRE.md#famille-j) | Contribution à un critère observé | fixe ou pli | mesure | calcule + contraste | Graphe seul | Retour à même budget, même point de départ. |
| [J02](../../../INVENTAIRE.md#famille-j) | Préconditions, effets et préservation | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Induire les gardes à partir des transitions observées. |
| [J03](../../../INVENTAIRE.md#famille-j) | Effets dépendants du rôle | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Conserver les rôles avant le changement. |
| [J04](../../../INVENTAIRE.md#famille-j) | Causes concurrentes d’un changement | liste | loi | cause + diagnostic + ordre + sous | Graphe seul | Distinguer cause directe et mécanisme intermédiaire. |
| [J05](../../../INVENTAIRE.md#famille-j) | Causalité structurelle et intervention | ∅ | loi | cause + contraste | Graphe seul | Remplacer un mécanisme au lieu de filtrer ses effets. |
| [J06](../../../INVENTAIRE.md#famille-j) | Contrefactuel individuel | ∅ | loi | cause | Graphe seul | Conserver la même cause latente dans les deux scénarios. |
| [J07](../../../INVENTAIRE.md#famille-j) | Causes conjointes et causes redondantes | liste | loi | cause + ordre + sous | Graphe seul | Distinguer causes substituables et conjointes. |
| [J08](../../../INVENTAIRE.md#famille-j) | Inertie et effets indirects en cascade | fixe ou liste + pli | ∅ | ∅ | Préserver le fait initial en retirant une suppression explicite | Préservation par défaut puis propagation monotone. |
| [J09](../../../INVENTAIRE.md#famille-j) | Dynamique autonome, équilibre et saturation | liste | axiomes + mesure | borne + simule | Graphe seul | Évolution sans commande et régime limite. |
| [J10](../../../INVENTAIRE.md#famille-j) | Lois quantitatives et dépendances qualitatives | fixe + liste + terme ou liste + pli + terme | mesure | apprend + calcule + cherche + contraste + invente + ordre | Graphe seul | Sens et amplitude des variations dans les mêmes unités. |
| [J11](../../../INVENTAIRE.md#famille-j) | Séparer action, attente et réaction du monde | trace | agir + lire | archive + contraste + essai + observe | Graphe seul | Comparer attente, geste et réaction spontanée. |

### K · Incertitude et états invisibles

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [K01](../../../INVENTAIRE.md#famille-k) | Ensemble de mondes compatibles | ∅ | ∅ | ∅ | 14 évaluations B11 sur piles | Restreindre une relation de mondes candidats fournie, sans en fabriquer de nouveaux. |
| [K02](../../../INVENTAIRE.md#famille-k) | Prévision manquante | ∅ | ∅ | ∅ | 10 évaluations B11 sur piles | Séparer inconnu, réfuté et non modélisé. |
| [K03](../../../INVENTAIRE.md#famille-k) | Action commune à plusieurs mondes | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Domaine de mondes non vide et résultats admissibles. |
| [K04](../../../INVENTAIRE.md#famille-k) | Décision conditionnelle au résultat | liste | ∅ | ordre + plan + politique + simule | Graphe seul | Brancher seulement sur les réponses accessibles. |
| [K05](../../../INVENTAIRE.md#famille-k) | Modèle de bruit et d’erreur de lecture | fixe + trace ou pli + trace | lire + mesure | archive + bayes + calcule + observe + poids | Graphe seul | Vraisemblance des erreurs à étalonner. |
| [K06](../../../INVENTAIRE.md#famille-k) | Probabilités et mise à jour bayésienne | fixe ou pli | mesure | bayes + calcule + poids | Graphe seul | Normalisation de poids non négatifs. |
| [K07](../../../INVENTAIRE.md#famille-k) | Incertitude imprécise et décision robuste | fixe ou pli | axiomes + mesure | borne + calcule + optimise + ordre | Graphe seul | Borner le pire cas sur les scénarios admissibles. |
| [K08](../../../INVENTAIRE.md#famille-k) | Identifiabilité et équivalence observationnelle | terme | axiomes | preuve | Graphe seul | Prouver la portée de l’absence de test discriminant. |
| [K09](../../../INVENTAIRE.md#famille-k) | Monde hors modèle | liste + terme | ∅ | cherche + diagnostic + invente + ordre + sous | Graphe seul | Autoriser une extension du vocabulaire des causes. |

### L · Abduction, explication et diagnostic

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [L01](../../../INVENTAIRE.md#famille-l) | Comparer des explications proposées | ∅ | ∅ | ordre | 18 évaluations B11 sur piles | Ordre de préférence donné sur les explications fournies. |
| [L02](../../../INVENTAIRE.md#famille-l) | Réexaminer une hypothèse après blocage | fixe + trace ou liste + pli + trace | ∅ | archive + branche + ferme + origine + revise | Graphe seul | Réouvrir l’alternative à la première contradiction. |
| [L03](../../../INVENTAIRE.md#famille-l) | Abduction de prémisses manquantes | liste | ∅ | diagnostic + ordre + sous | Graphe seul | Ajouter des prémisses autorisées sans conclure à leur vérité. |
| [L04](../../../INVENTAIRE.md#famille-l) | Génération de causes latentes | liste + terme | ∅ | cherche + invente + ordre + simule | Graphe seul | Variable latente et prédiction nouvelle. |
| [L05](../../../INVENTAIRE.md#famille-l) | Diagnostic par ensembles minimaux de défauts | liste | ∅ | diagnostic + ordre + sous | Graphe seul | Trouver les retraits expliquant plusieurs anomalies. |
| [L06](../../../INVENTAIRE.md#famille-l) | Explication contrastive | fixe + trace ou liste + pli + trace | ∅ | archive + contraste + ferme + origine | Graphe seul | Localiser la différence de justification. |
| [L07](../../../INVENTAIRE.md#famille-l) | Parcimonie et longueur de description | fixe + terme ou pli + terme | mesure | calcule + optimise + ordre | Graphe seul | Fixer le codage pour comparer les descriptions. |
| [L08](../../../INVENTAIRE.md#famille-l) | Prédictions nouvelles d’une explication | liste | ∅ | simule | Graphe seul | Prédiction discriminante avant consultation du retour. |

### M · Induction et apprentissage de règles

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [M01](../../../INVENTAIRE.md#famille-m) | Déterminants et conditions suffisantes observées | liste | ∅ | ∅ | Graphe seul | Énumérer les déterminants dans les attributs admis. |
| [M02](../../../INVENTAIRE.md#famille-m) | Exemples positifs et contre-exemples | ∅ | ∅ | contraste | 8 évaluations B11 sur piles | Paires d’exemples positifs et négatifs fournies. |
| [M03](../../../INVENTAIRE.md#famille-m) | Découverte expérimentale de lois | liste + terme + trace | agir + lire | apprend + archive + cherche + contraste + essai + invente + observe + ordre + plan + simule + sonde | Graphe seul | Choisir le cas qui sépare les règles. |
| [M04](../../../INVENTAIRE.md#famille-m) | Domaine de validité | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Déclarer le domaine couvert et les exceptions. |
| [M05](../../../INVENTAIRE.md#famille-m) | Exceptions et sélection de procédures | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Vérifier la stabilité des exceptions. |
| [M06](../../../INVENTAIRE.md#famille-m) | Anti-unification et généralisation structurelle | terme | ∅ | substitue | Graphe seul | Généraliser les désaccords avec partage des variables. |
| [M07](../../../INVENTAIRE.md#famille-m) | Induction logique relationnelle récursive | fixe + liste + terme ou liste + pli + terme | ∅ | cherche | Graphe seul | Tester chaque règle récursive par clôture. |
| [M08](../../../INVENTAIRE.md#famille-m) | Apprentissage incrémental et dérive de loi | fixe + liste + terme + trace ou liste + pli + terme + trace | ∅ | apprend + archive + cherche + contraste + ferme + invente + ordre + origine + revise | Graphe seul | Distinguer nouvelle période et ancienne erreur. |
| [M09](../../../INVENTAIRE.md#famille-m) | Apprentissage à partir d’une démonstration expliquée | fixe + terme + trace ou liste + pli + terme + trace | ∅ | archive + ferme + origine + substitue | Graphe seul | Généraliser les prémisses réellement utilisées. |
| [M10](../../../INVENTAIRE.md#famille-m) | Apprentissage de modèles d’action | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Séparer condition d’action et effet conditionnel. |

### N · Invention de concepts et de représentations

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [N01](../../../INVENTAIRE.md#famille-n) | Inventer un critère entre parties | liste + terme | ∅ | cherche + invente + ordre | Graphe seul | Critère relationnel entre parties. |
| [N02](../../../INVENTAIRE.md#famille-n) | Construire une propriété historique | liste + terme + trace | ∅ | archive + cherche + invente + ordre | Graphe seul | Créer une propriété de l’historique disponible. |
| [N03](../../../INVENTAIRE.md#famille-n) | Conjonction, abstraction et prédicat intermédiaire | terme | ∅ | ∅ | Graphe seul | Nommer une conjonction et contrôler ses variables libres. |
| [N04](../../../INVENTAIRE.md#famille-n) | Division et fusion de catégories | liste | ∅ | ∅ | Graphe seul | Explorer les partitions d’un ensemble fini et isoler les séparations utiles. |
| [N05](../../../INVENTAIRE.md#famille-n) | Catégorie fonctionnelle indépendante de la forme | liste | ∅ | simule | Graphe seul | Conserver l’équivalence des effets. |
| [N06](../../../INVENTAIRE.md#famille-n) | Invention d’une relation de dépendance | liste + terme | loi | cause + cherche + invente + ordre | Graphe seul | Construire et tester la relation explicative. |
| [N07](../../../INVENTAIRE.md#famille-n) | Invention d’une variable d’état ou d’un compteur | fixe + liste + terme + trace ou liste + pli + terme + trace | mesure | archive + calcule + cherche + invente + ordre | Graphe seul | Mémoire auxiliaire et effet sur la prévision. |
| [N08](../../../INVENTAIRE.md#famille-n) | Abstraction par équivalence de comportement | fixe ou liste + pli | ∅ | stable | Rendre compatibles les observations de deux classes candidates | Bisimulation sous observations pertinentes. |
| [N09](../../../INVENTAIRE.md#famille-n) | Changement de langage de description | terme | axiomes | preuve | Graphe seul | Justifier la traduction dans le nouveau langage. |

### O · Analogie, transfert et généralisation

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [O01](../../../INVENTAIRE.md#famille-o) | Rejouer une relation sur de nouveaux sites | terme | ∅ | substitue | Graphe seul | Respecter les variables répétées. |
| [O02](../../../INVENTAIRE.md#famille-o) | Rappel d’un rôle fonctionnel | liste + trace | ∅ | affecte + aligne + archive + rappel | Graphe seul | Aligner la fonction plutôt que l’apparence. |
| [O03](../../../INVENTAIRE.md#famille-o) | Réinstancier un rôle connu | liste | ∅ | affecte + aligne | Graphe seul | Valider les nouveaux témoins locaux. |
| [O04](../../../INVENTAIRE.md#famille-o) | Transmettre une commande sous conditions | liste + trace | ∅ | affecte + aligne + archive + rappel + simule + transfert | Graphe seul | Prévoir les effets avant poursuite. |
| [O05](../../../INVENTAIRE.md#famille-o) | Aligner des structures de tailles différentes | liste | ∅ | affecte + aligne | Graphe seul | Tester les obligations des éléments laissés libres. |
| [O06](../../../INVENTAIRE.md#famille-o) | Analogie de structures relationnelles | liste | ∅ | affecte + aligne | Graphe seul | Préserver relations et relations d’ordre supérieur pertinentes. |
| [O07](../../../INVENTAIRE.md#famille-o) | Transfert intermodal | liste + terme | langue | affecte + aligne + interprete | Graphe seul | Deux codages et une sémantique commune. |
| [O08](../../../INVENTAIRE.md#famille-o) | Adaptation d’un cas mémorisé | liste + trace | ∅ | affecte + aligne + archive + ordre + plan + rappel + simule + transfert | Graphe seul | Réparer le cas dans le modèle de destination. |
| [O09](../../../INVENTAIRE.md#famille-o) | Détection du transfert négatif | liste + trace | ∅ | affecte + aligne + archive + audit + contraste + rappel + transfert | Graphe seul | Comparer avec et sans souvenir. |
| [O10](../../../INVENTAIRE.md#famille-o) | Généralisation systématique | liste + trace | ∅ | affecte + aligne + archive + rappel + transfert | Graphe seul | Tester des combinaisons absentes des exemples. |

### P · Découverte et formulation des objectifs

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [P01](../../../INVENTAIRE.md#famille-p) | Déclencher une cohérence sur des faits reliés | liste | ∅ | affecte | Graphe seul | Une égalité d’effectifs ne garantit pas le couplage. |
| [P02](../../../INVENTAIRE.md#famille-p) | Composer un objectif et sa mesure | fixe ou pli | mesure | calcule | Graphe seul | Conserver l’identité du candidat évalué. |
| [P03](../../../INVENTAIRE.md#famille-p) | Créer des sous-buts nécessaires | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Préimage puis vérification d’une condition commune à tous les producteurs admis. |
| [P04](../../../INVENTAIRE.md#famille-p) | Préserver une continuation après une action | fixe ou liste + pli | ∅ | atteint | Rendre le but accessible après le préfixe imposé 0 → 1 | Conserver une continuation après le préfixe. |
| [P05](../../../INVENTAIRE.md#famille-p) | Inférer la règle de victoire parmi plusieurs | liste + terme | ∅ | cherche | Graphe seul | Départager les critères par permutation. |
| [P06](../../../INVENTAIRE.md#famille-p) | Apprendre depuis des quasi-succès | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Critère manquant à succès comparable. |
| [P07](../../../INVENTAIRE.md#famille-p) | Contraintes dures, objectifs souples et priorités | fixe ou pli | controle + mesure | arbitre + calcule + optimise + ordre | Graphe seul | Contraintes impératives avant préférences. |
| [P08](../../../INVENTAIRE.md#famille-p) | Objectifs de maintien, d’évitement et de connaissance | fixe ou liste + pli | ∅ | stable | Retirer une issue dangereuse de la boucle de maintien | Préserver, éviter ou connaître sur une durée donnée. |
| [P09](../../../INVENTAIRE.md#famille-p) | Détecter un objectif de substitution trompeur | liste | ∅ | ordre + plan + simule | Graphe seul | Construire les plans témoins puis comparer score et verdict. |

### Q · Contraintes et résolution combinatoire

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [Q01](../../../INVENTAIRE.md#famille-q) | Unifier des valeurs liées | ∅ | ∅ | ∅ | 2 évaluations B11 sur piles | Égalités imposées entre valeurs déjà liées. |
| [Q02](../../../INVENTAIRE.md#famille-q) | Affecter des acteurs à des cibles | liste | ∅ | affecte | Graphe seul | Injection ou bijection selon l’obligation. |
| [Q03](../../../INVENTAIRE.md#famille-q) | Affecter des symboles sous règles | liste + terme | ∅ | affecte + substitue | Graphe seul | Conserver les substitutions compatibles avec tous les exemples. |
| [Q04](../../../INVENTAIRE.md#famille-q) | Domaines et propagation de contraintes | fixe ou liste + pli | ∅ | ∅ | Retirer le dernier support, propager deux exclusions | Propager les exclusions sur les domaines finis. |
| [Q05](../../../INVENTAIRE.md#famille-q) | Contraintes globales et couplage maximal | fixe + liste ou liste + pli | mesure | affecte + calcule + optimise + ordre | Graphe seul | Taille du couplage et témoin d’insuffisance. |
| [Q06](../../../INVENTAIRE.md#famille-q) | Satisfaction booléenne et apprentissage de conflits | liste | ∅ | ordre + sous | Graphe seul | Conserver le conflit comme restriction des prochains essais. |
| [Q07](../../../INVENTAIRE.md#famille-q) | Théories combinées et contraintes numériques | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve + substitue + unifie | Graphe seul | Partager les égalités et respecter les sortes des théories. |
| [Q08](../../../INVENTAIRE.md#famille-q) | Optimisation discrète et flot à coût minimum | fixe + liste ou liste + pli | mesure | affecte + calcule + optimise + ordre | Graphe seul | Coûts et capacités sur un domaine discret. |
| [Q09](../../../INVENTAIRE.md#famille-q) | Noyau insatisfaisable et relaxation minimale | fixe + liste ou liste + pli | mesure | calcule + diagnostic + optimise + ordre + sous | Graphe seul | Comparer relaxation par inclusion et coût minimum. |

### R · Planification et allocation de ressources

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [R01](../../../INVENTAIRE.md#famille-r) | Régression de buts positifs | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Préimage existentielle sur transition connue. Tester aussi les suppressions. |
| [R02](../../../INVENTAIRE.md#famille-r) | Recherche avant sur transitions | fixe ou liste + pli | ∅ | ferme | Ouvrir le second arc et restituer son prédécesseur atteint | Explorer les successeurs et retrouver les prédécesseurs témoins. |
| [R03](../../../INVENTAIRE.md#famille-r) | Coordination entre acteurs dépendants | liste | ∅ | ordre + plan + simule | Graphe seul | Trajectoires couplées et ressources communes. |
| [R04](../../../INVENTAIRE.md#famille-r) | Arbre de plans conditionnels | liste | ∅ | ordre + plan + politique + simule | Graphe seul | Une branche par réponse possible sur l’horizon. |
| [R05](../../../INVENTAIRE.md#famille-r) | Planification hiérarchique et décomposition | liste + terme | ∅ | ordre + plan + simule + substitue | Graphe seul | Raffiner les tâches et retrouver leur but. |
| [R06](../../../INVENTAIRE.md#famille-r) | Planification partiellement ordonnée | liste | ∅ | ∅ | Graphe seul | Chercher un ordre partiel sans menace. |
| [R07](../../../INVENTAIRE.md#famille-r) | Planification temporelle et ordonnancement | fixe + liste ou liste + pli | mesure | calcule + ordre + plan + simule | Graphe seul | Contraintes de temps et exclusion de ressources. |
| [R08](../../../INVENTAIRE.md#famille-r) | Réparation locale et reprise incrémentale | fixe + liste + trace ou liste + pli + trace | ∅ | archive + ferme + ordre + origine + plan + revise + simule | Graphe seul | Réutiliser le préfixe encore justifié. |
| [R09](../../../INVENTAIRE.md#famille-r) | Plan robuste, politique cyclique ou sous risque | fixe ou liste + pli | mesure | calcule + poids + stable + victoire | Déplacer une unité de masse de l’échec vers le succès | Séparer garantie finie, équité et risque. |
| [R10](../../../INVENTAIRE.md#famille-r) | Reconnaissance des impasses et irréversibilité | fixe ou liste + pli | ∅ | atteint | Fermer le dernier accès au but pour créer une impasse | États hors de toute continuation gagnante connue. |

### S · Simulation, recherche et contrôle d’exécution

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [S01](../../../INVENTAIRE.md#famille-s) | Composer plusieurs effets | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Conserver les conditions intermédiaires nécessaires. |
| [S02](../../../INVENTAIRE.md#famille-s) | Valider chaque prédiction réelle | trace | lire | archive + contraste + observe | Graphe seul | Vérifier avant de poursuivre. |
| [S03](../../../INVENTAIRE.md#famille-s) | Exploration bornée de trajectoires | liste | controle | arbitre + ordre + simule | Graphe seul | Signaler l’épuisement du budget. |
| [S04](../../../INVENTAIRE.md#famille-s) | Changer le budget d’une recherche bloquée | trace | controle | arbitre + archive + audit + contraste + ordre | Graphe seul | Comparer les gains à coût contrôlé. |
| [S05](../../../INVENTAIRE.md#famille-s) | Heuristiques admissibles et bornes | terme | axiomes + mesure | borne + preuve | Graphe seul | Admissibilité de la borne pour chaque état concerné. |
| [S06](../../../INVENTAIRE.md#famille-s) | Dominance et table de transpositions | trace | ∅ | archive + ordre | Graphe seul | Mémoriser la clé de fusion suffisante et éliminer les dominés. |
| [S07](../../../INVENTAIRE.md#famille-s) | Simulation abstraite puis raffinement | liste | ∅ | simule | Graphe seul | Chercher un chemin concret avant de raffiner. |
| [S08](../../../INVENTAIRE.md#famille-s) | Planification continue et horizon glissant | liste + trace | lire | archive + observe + ordre + plan + simule | Graphe seul | Recalculer à horizon glissant. |
| [S09](../../../INVENTAIRE.md#famille-s) | Recherche bidirectionnelle ou réutilisation de frontière | trace | ∅ | archive | Graphe seul | Retrouver les frontières et leur intersection. |
| [S10](../../../INVENTAIRE.md#famille-s) | Recherche locale et retour sur erreur | liste | ∅ | ordre + plan + simule | Graphe seul | Voisinage et règle de sortie locale. |
| [S11](../../../INVENTAIRE.md#famille-s) | Stratégie de recherche en temps limité | liste | controle | arbitre + ordre + plan + simule | Graphe seul | Conserver un plan valide à l’interruption. |

### T · Expérimentation autonome et information

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [T01](../../../INVENTAIRE.md#famille-t) | Expérience qui change la décision | liste | controle | arbitre + ordre + plan + simule + sonde | Graphe seul | Séparer les décisions utiles et pas seulement les modèles. |
| [T02](../../../INVENTAIRE.md#famille-t) | Valeur de l’information | fixe + liste ou liste + pli | mesure | bayes + calcule + optimise + ordre + plan + poids + politique + simule | Graphe seul | Valeur après réponse moins coûts de mesure et de retour. |
| [T03](../../../INVENTAIRE.md#famille-t) | Essai différentiel | trace | agir + lire | archive + contraste + essai + observe | Graphe seul | Faire varier un facteur contrôlé. |
| [T04](../../../INVENTAIRE.md#famille-t) | Enquête à plusieurs étapes | liste + trace | agir + lire | archive + essai + observe + ordre + plan + politique + simule | Graphe seul | Préparer les conditions d’une mesure ultérieure. |
| [T05](../../../INVENTAIRE.md#famille-t) | Conception active d’un capteur | liste + terme + trace | lire | archive + cherche + invente + observe + ordre + plan + simule + sonde | Graphe seul | Changer de capteur selon les hypothèses concurrentes. |
| [T06](../../../INVENTAIRE.md#famille-t) | Choix minimax d’une expérience | fixe + liste ou liste + pli | mesure | calcule + optimise + ordre + plan + simule + sonde | Graphe seul | Borner la taille du pire ensemble résiduel. |
| [T07](../../../INVENTAIRE.md#famille-t) | Plan factoriel et effets d’interaction | liste + trace | agir + lire | archive + contraste + essai + observe | Graphe seul | Plan croisé pour identifier les interactions. |
| [T08](../../../INVENTAIRE.md#famille-t) | Répétition avec bruit et arrêt statistique | fixe + trace ou pli + trace | agir + axiomes + lire + mesure | archive + borne + calcule + essai + observe | Graphe seul | Risque statistique et politique d’arrêt. |
| [T09](../../../INVENTAIRE.md#famille-t) | Expérience sûre sous budget irréversible | fixe + liste ou liste + pli | controle | arbitre + ordre + plan + simule + sonde + victoire | Graphe seul | Préserver la possibilité de conclure sous budget. |

### U · Procédures, programmes et composition

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [U01](../../../INVENTAIRE.md#famille-u) | Prévoir et exécuter une procédure apprise | liste + terme + trace | agir + lire | archive + essai + observe + simule + substitue | Graphe seul | Contrôle étape par étape de la procédure. |
| [U02](../../../INVENTAIRE.md#famille-u) | Découvrir les arguments d’une opération | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre + substitue | Graphe seul | Déterminer les paramètres réutilisables. |
| [U03](../../../INVENTAIRE.md#famille-u) | Préconditions et applicabilité | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Vérifier arguments et gardes de l’appel. |
| [U04](../../../INVENTAIRE.md#famille-u) | Concurrence entre procédures | ∅ | ∅ | ordre | 30 évaluations B11 sur piles | Garder les concurrents non départagés à priorité donnée. |
| [U05](../../../INVENTAIRE.md#famille-u) | Synthèse de programmes depuis des exemples | liste + terme | ∅ | cherche + simule | Graphe seul | Grammaire, exemples et horizon de l’exécution. |
| [U06](../../../INVENTAIRE.md#famille-u) | Boucles, branchements et conditions d’arrêt | terme | axiomes | preuve | Graphe seul | Sémantique du programme et justification de l’arrêt. |
| [U07](../../../INVENTAIRE.md#famille-u) | Macros hiérarchiques avec effets garantis | ∅ | ∅ | ∅ | 8 évaluations B11 sur piles | Vérifier les gardes aux états intermédiaires. |
| [U08](../../../INVENTAIRE.md#famille-u) | Synthèse guidée par contre-exemples | liste + terme | ∅ | cherche | Graphe seul | Réintroduire les contre-exemples dans la recherche. |
| [U09](../../../INVENTAIRE.md#famille-u) | Réécriture équationnelle et formes normales | terme | axiomes | preuve + reduire + substitue | Graphe seul | Équivalence et conditions de normalisation. |

### V · Réorganisation du modèle du monde

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [V01](../../../INVENTAIRE.md#famille-v) | Réouvrir une lecture après une impasse | fixe + trace ou liste + pli + trace | ∅ | archive + branche + ferme + origine + revise | Graphe seul | Rouvrir un rôle après échec. |
| [V02](../../../INVENTAIRE.md#famille-v) | Comparer plusieurs modèles sur le même retour | ∅ | ∅ | contraste | 14 évaluations B11 sur piles | Comparer les prédictions sur les mêmes retours. |
| [V03](../../../INVENTAIRE.md#famille-v) | Réviser la structure causale | fixe + trace ou liste + pli + trace | loi | archive + cause + ferme + origine + revise | Graphe seul | Modifier le mécanisme et réexaminer ses conséquences. |
| [V04](../../../INVENTAIRE.md#famille-v) | Choisir entre changement de loi et état invisible | liste + trace | ∅ | archive + branche + ordre + plan + simule + sonde | Graphe seul | Séparer hypothèse de mémoire et changement de loi. |
| [V05](../../../INVENTAIRE.md#famille-v) | Versions, migration et retour arrière | terme + trace | ∅ | archive + substitue | Graphe seul | Migration réversible avec identité des versions. |
| [V06](../../../INVENTAIRE.md#famille-v) | Sous-modèles locaux et traduction | liste | ∅ | morphisme | Graphe seul | Contrôler l’interface entre sous-modèles, sans supposer une bijection. |
| [V07](../../../INVENTAIRE.md#famille-v) | Détecter que toute la famille est fausse | ∅ | ∅ | ∅ | 14 évaluations B11 sur piles | Chaque candidat de la famille donnée échoue quelque part. |
| [V08](../../../INVENTAIRE.md#famille-v) | Choisir la granularité utile | liste | ∅ | ∅ | Graphe seul | Chercher une granularité parmi les partitions admissibles. |

### W · Métacognition et coopération

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [W01](../../../INVENTAIRE.md#famille-w) | Comparer deux budgets de réflexion | fixe + trace ou pli + trace | mesure | archive + audit + calcule + contraste | Graphe seul | Comparer le gain marginal par coût. |
| [W02](../../../INVENTAIRE.md#famille-w) | Arbitrer entre approfondir et agir | liste | controle | arbitre + ordre + plan + simule | Graphe seul | Préserver un budget pour agir. |
| [W03](../../../INVENTAIRE.md#famille-w) | Localiser automatiquement la première rupture | fixe + liste + trace ou liste + pli + trace | ∅ | archive + diagnostic + ferme + ordre + origine + sous | Graphe seul | Localiser le premier prérequis perdu. |
| [W04](../../../INVENTAIRE.md#famille-w) | Auto-évaluation et calibration | fixe + trace ou pli + trace | mesure | archive + audit + calcule + contraste + poids | Graphe seul | Comparer fréquence et confiance annoncée. |
| [W05](../../../INVENTAIRE.md#famille-w) | Routage des questions entre capacités | liste | controle | arbitre + diagnostic + ordre + sous | Graphe seul | Router selon les prérequis manquants. |
| [W06](../../../INVENTAIRE.md#famille-w) | Détection des raisonnements circulaires | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine | Graphe seul | Détecter un cycle sans justification externe. |
| [W07](../../../INVENTAIRE.md#famille-w) | Indépendance des preuves | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine | Graphe seul | Ne pas déduire l’indépendance de la seule absence de lien connu. |
| [W08](../../../INVENTAIRE.md#famille-w) | Apprentissage du choix de stratégie | liste + terme + trace | ∅ | apprend + archive + audit + cherche + contraste + invente + ordre | Graphe seul | Comparer les méthodes sur familles réservées. |
| [W09](../../../INVENTAIRE.md#famille-w) | Gestion des coûts et famine des sous-problèmes | trace | controle | arbitre + archive + ordre | Graphe seul | Surveiller l’ancienneté des tâches délaissées. |

### X · Vérification, explication et mesure

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [X01](../../../INVENTAIRE.md#famille-x) | Vérification en ligne | trace | lire | archive + contraste + observe | Graphe seul | Signaler la première discordance avant commande. |
| [X02](../../../INVENTAIRE.md#famille-x) | Rejeu extérieur à la décision | trace | agir + lire | archive + audit + contraste + essai + observe | Graphe seul | Mode et point de départ comparables. |
| [X03](../../../INVENTAIRE.md#famille-x) | Retraits simples et croisés hors ligne | trace | ∅ | archive + audit + contraste | Graphe seul | Retraits simples et croisés à contexte constant. |
| [X04](../../../INVENTAIRE.md#famille-x) | Non-régression et contrôle des préfixes | trace | ∅ | archive + audit + contraste | Graphe seul | Contrôler les obligations sur chaque préfixe. |
| [X05](../../../INVENTAIRE.md#famille-x) | Explication fidèle et certificat de décision | fixe + terme + trace ou liste + pli + terme + trace | axiomes | archive + ferme + origine + preuve | Graphe seul | Certificat rejouable avec faits disponibles à la décision. |
| [X06](../../../INVENTAIRE.md#famille-x) | Vérification exhaustive sur modèle fini | fixe ou liste + pli | ∅ | ∅ | Rendre accessible un état qui viole l’invariant | Clôture des états puis recherche d’une violation. |
| [X07](../../../INVENTAIRE.md#famille-x) | Contre-exemple minimal et tests métamorphiques | liste | ∅ | ordre + sous | Graphe seul | Réduire l’entrée en préservant le défaut. |
| [X08](../../../INVENTAIRE.md#famille-x) | Détection de fuite et dépendance au futur | trace | ∅ | archive + contraste + rappel | Graphe seul | Modifier le futur en gardant le préfixe. |
| [X09](../../../INVENTAIRE.md#famille-x) | Comparaison indépendante entre simulateur et réalité | liste + trace | lire | archive + audit + contraste + observe + simule | Graphe seul | Comparer par horizon sur données réservées. |

### Y · Autres agents, intentions et connaissances

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [Y01](../../../INVENTAIRE.md#famille-y) | Coordonner des acteurs contrôlés par un décideur | liste | ∅ | ordre + plan + simule | Graphe seul | Actions compatibles sous décision commune. |
| [Y02](../../../INVENTAIRE.md#famille-y) | Reconnaissance de plans et d’intentions | liste | ∅ | simule | Graphe seul | Inférer un but plausible depuis une trace. |
| [Y03](../../../INVENTAIRE.md#famille-y) | Théorie de l’esprit et fausse croyance | liste + trace | ∅ | archive + branche + ordre + plan + politique + simule | Graphe seul | Limiter les faits à la perspective du décideur. |
| [Y04](../../../INVENTAIRE.md#famille-y) | Logique épistémique dynamique | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Mise à jour sur des relations d’accès et événements explicitement fournis. |
| [Y05](../../../INVENTAIRE.md#famille-y) | Raisonnement stratégique et jeux adversariaux | fixe ou liste + pli | ∅ | ordre + victoire | Ajouter une action dont toutes les réponses adverses sont gagnantes | Gagner pour toutes les réponses adverses admises. |
| [Y06](../../../INVENTAIRE.md#famille-y) | Décision collective et communication | liste | ∅ | ordre + plan + politique + simule | Graphe seul | Partager seulement les informations transmissibles. |
| [Y07](../../../INVENTAIRE.md#famille-y) | Équilibre, négociation et incitations | fixe ou pli | mesure | calcule + ordre | Graphe seul | Contrôler les déviations unilatérales selon les gains. |
| [Y08](../../../INVENTAIRE.md#famille-y) | Normes, permissions et engagements | ∅ | controle | arbitre + ordre | Graphe seul | Séparer permission et possibilité. |

### Z · Extensions selon les univers visés

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [Z01](../../../INVENTAIRE.md#famille-z) | Analyse syntaxique et sémantique compositionnelle | terme | langue | interprete | Graphe seul | Du texte à des lectures structurées. |
| [Z02](../../../INVENTAIRE.md#famille-z) | Référence, contexte et dialogue | terme + trace | langue | archive + interprete + rappel | Graphe seul | Lier les référents au contexte et clarifier. |
| [Z03](../../../INVENTAIRE.md#famille-z) | Programmes sur chaînes et langages formels | liste + terme | ∅ | apprend + cherche + contraste + invente + ordre | Graphe seul | Grammaire et reconnaissance de mots nouveaux. |
| [Z04](../../../INVENTAIRE.md#famille-z) | Preuve mathématique structurée | liste + terme | axiomes | cherche + invente + ordre + preuve | Graphe seul | Produire et contrôler les lemmes. |
| [Z05](../../../INVENTAIRE.md#famille-z) | Types dépendants et logique d’ordre supérieur | terme | axiomes | preuve + substitue | Graphe seul | Univers de types et règles de formation. |
| [Z06](../../../INVENTAIRE.md#famille-z) | Logiques de ressources et séparation | terme | axiomes | preuve | Graphe seul | Comptabilité des ressources et règle de séparation. |
| [Z07](../../../INVENTAIRE.md#famille-z) | Systèmes hybrides et dynamique continue | liste | axiomes + mesure | borne + simule | Graphe seul | Détecter aussi les événements entre mesures. |
| [Z08](../../../INVENTAIRE.md#famille-z) | Calcul symbolique exact | terme | axiomes | preuve + reduire + substitue | Graphe seul | Domaine d’expression et égalités admissibles. |
| [Z09](../../../INVENTAIRE.md#famille-z) | Représentation graduelle des propriétés | fixe + terme ou pli + terme | langue + mesure | calcule + interprete | Graphe seul | Choisir la sémantique du degré. |
| [Z10](../../../INVENTAIRE.md#famille-z) | Apprentissage d’une stratégie par récompense différée | fixe + liste + terme ou liste + pli + terme | mesure | apprend + calcule + cherche + contraste + invente + ordre + poids | Graphe seul | Crédit différé et hypothèses sur les récompenses. |
| [Z11](../../../INVENTAIRE.md#famille-z) | Raisonnement par modèles et génération de mondes | liste | ∅ | ∅ | Graphe seul | Énumérer les modèles dans une taille bornée. |
| [Z12](../../../INVENTAIRE.md#famille-z) | Contraintes de sécurité et de préférence | ∅ | controle | arbitre + ordre | Graphe seul | Maintenir les obligations impératives. |

### AA · Mémoire de cas entre jeux

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [AA01](../../../INVENTAIRE.md#famille-aa) | Archivage d’épisodes avec provenance vérifiable | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine | Graphe seul | Relier chaque résumé à ses sources. |
| [AA02](../../../INVENTAIRE.md#famille-aa) | Exclusion du jeu cible avant tout apprentissage | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine + rappel | Graphe seul | Exclure la cible et ses dérivés. |
| [AA03](../../../INVENTAIRE.md#famille-aa) | Exclusion d’une famille entière | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine + rappel | Graphe seul | Étendre l’exclusion à la famille. |
| [AA04](../../../INVENTAIRE.md#famille-aa) | Indexation par motifs relationnels | liste + trace | ∅ | affecte + aligne + archive + rappel | Graphe seul | Chercher les motifs relationnels. |
| [AA05](../../../INVENTAIRE.md#famille-aa) | Rappel de sous-épisodes pertinents | trace | ∅ | archive + ordre + rappel | Graphe seul | Choisir les sous-épisodes pertinents. |
| [AA06](../../../INVENTAIRE.md#famille-aa) | Alignement injectif avec rôles libres | liste | ∅ | affecte + aligne | Graphe seul | Autoriser les rôles libres justifiés. |
| [AA07](../../../INVENTAIRE.md#famille-aa) | Projection sélective et adaptation | liste + trace | ∅ | affecte + aligne + archive + rappel + transfert | Graphe seul | Ne projeter que les conditions applicables. |
| [AA08](../../../INVENTAIRE.md#famille-aa) | Contre-analogie et mémoire des échecs | trace | ∅ | archive + contraste + rappel | Graphe seul | Restituer aussi les cas défavorables. |
| [AA09](../../../INVENTAIRE.md#famille-aa) | Composition de plusieurs souvenirs | liste + trace | ∅ | affecte + aligne + archive + rappel + transfert | Graphe seul | Vérifier l’interface entre souvenirs. |
| [AA10](../../../INVENTAIRE.md#famille-aa) | Confirmation et rétention d’un nouveau cas | fixe + trace ou liste + pli + trace | agir + lire | archive + essai + ferme + observe + origine + revise | Graphe seul | Confirmer l’effet réel avant rétention. |

### AB · Mémoire de l’utilité des méthodes

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [AB01](../../../INVENTAIRE.md#famille-ab) | Décrire le blocage indépendamment du jeu | liste + terme | ∅ | diagnostic + ordre + sous | Graphe seul | Décrire le problème sans nom de jeu. |
| [AB02](../../../INVENTAIRE.md#famille-ab) | Identifier le mécanisme et sa version | trace | ∅ | archive | Graphe seul | Méthode et version exactes. |
| [AB03](../../../INVENTAIRE.md#famille-ab) | Enregistrer le coût, les prérequis et la décision changée | fixe + trace ou pli + trace | mesure | archive + audit + calcule + contraste | Graphe seul | Mesurer coût et effet sur le choix. |
| [AB04](../../../INVENTAIRE.md#famille-ab) | Apprendre un avantage par comparaison appariée | trace | ∅ | archive + audit + contraste | Graphe seul | Comparaison appariée de la méthode. |
| [AB05](../../../INVENTAIRE.md#famille-ab) | Apprendre les interactions entre méthodes | fixe + trace ou pli + trace | mesure | archive + audit + calcule + contraste | Graphe seul | Retraits croisés et gain conjoint. |
| [AB06](../../../INVENTAIRE.md#famille-ab) | Séparer fréquence et fiabilité | fixe + trace ou liste + pli + trace | mesure | archive + calcule + ferme + origine + poids | Remplacer un doublon par une confirmation indépendante | Pondérer les groupes indépendants. |
| [AB07](../../../INVENTAIRE.md#famille-ab) | Estimer l’incertitude du rappel | trace | axiomes + mesure | archive + borne + rappel | Graphe seul | Estimer l’incertitude et permettre l’abstention. |
| [AB08](../../../INVENTAIRE.md#famille-ab) | Exploration et correction du biais de sélection | fixe + trace ou pli + trace | agir + lire + mesure | archive + audit + calcule + contraste + essai + observe + poids | Graphe seul | Contrôler le biais d’exposition. |
| [AB09](../../../INVENTAIRE.md#famille-ab) | Gestion des coûts du rappel | trace | controle | arbitre + archive + ordre + rappel | Graphe seul | Comparer coût de rappel et gain attendu. |
| [AB10](../../../INVENTAIRE.md#famille-ab) | Réévaluation après changement du moteur | fixe + trace ou liste + pli + trace | ∅ | archive + audit + contraste + ferme + origine + revise | Graphe seul | Réexaminer l’ancien conseil sur la nouvelle version. |

### E2 · Que peut-on représenter ?

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E2-01](../../E2.md) | Satisfiabilité d’une classe | liste | ∅ | ∅ | Graphe seul | Chercher une interprétation avec témoin, sous borne de taille. |
| [E2-04](../../E2.md) | Accessibilité entre mondes | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Restreindre la nécessité aux mondes accessibles. |
| [E2-06](../../E2.md) | Temps ramifié | fixe ou liste + pli | ∅ | atteint + stable | Introduire une branche où le but possible cesse d’être inévitable | Distinguer toujours possible et inévitable. |
| [E2-07](../../E2.md) | Connaissance commune | fixe ou liste + pli | ∅ | ferme | Étendre la vérité du fait au monde accessible par deux agents successifs | Contrôler la clôture des accès de tous les agents. |
| [E2-08](../../E2.md) | Connaissance distribuée | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Croiser les mondes permis par chaque vue. |
| [E2-10](../../E2.md) | Dépendance et indépendance conditionnelle | fixe ou pli | mesure | calcule + poids | Graphe seul | Vérifier la factorisation conditionnelle quand définie. |
| [E2-11](../../E2.md) | Niveaux de langage et citation | terme + trace | ∅ | archive | Graphe seul | Représenter une phrase sans l’affirmer. |
| [E2-13](../../E2.md) | Contraintes sur les modèles finis et infinis | terme | axiomes | preuve | Graphe seul | Démontrer la frontière entre cardinal fini et infini. |

### E3 · Quelles opérations transforment les descriptions ?

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E3-01](../../E3.md) | Oubli logique exact | terme | ∅ | substitue | Graphe seul | Élimination propositionnelle par les deux valuations. |
| [E3-02](../../E3.md) | Interpolation entre deux théories | liste + terme | ∅ | cherche | Graphe seul | Séparateur dans le seul vocabulaire commun. |
| [E3-03](../../E3.md) | Fermeture d’un ensemble d’attributs | liste | ∅ | concept + temoins | Graphe seul | Intersection des attributs des témoins. |
| [E3-04](../../E3.md) | Treillis de concepts formels | liste | ∅ | concept + ordre + temoins | Graphe seul | Organiser les concepts fermés par inclusion. |
| [E3-07](../../E3.md) | Résiduation de relations | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Maximalité par inclusion sous la composition. |
| [E3-08](../../E3.md) | Substitution sans capture | terme | ∅ | substitue | Graphe seul | Renommage frais avant substitution. |
| [E3-10](../../E3.md) | Réécriture avec preuve de confluence | terme | axiomes | preuve + reduire + substitue | Graphe seul | Joignabilité des branches et hypothèses de terminaison. |
| [E3-11](../../E3.md) | Plus petit et plus grand points fixes | fixe ou liste + pli | ∅ | stable | Ajouter un cycle soutenu uniquement par le plus grand point fixe | Spécifier l’ordre et la monotonie. |

### E4 · Quelles conclusions sont justifiées ?

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E4-01](../../E4.md) | Défense d’un argument attaqué | fixe ou liste + pli | ∅ | ∅ | Ajouter un défenseur sans attaquant | Accepter les arguments dont chaque attaque est défendue. |
| [E4-02](../../E4.md) | Acceptation sceptique et crédule | liste | ∅ | ∅ | Graphe seul | Comparer les extensions maximales admissibles. |
| [E4-03](../../E4.md) | Modèles stables avec négation cyclique | fixe + liste ou liste + pli | ∅ | ∅ | Graphe seul | Calculer la clôture du programme réduit pour chaque candidat. |
| [E4-04](../../E4.md) | Fusion symétrique sous contrainte | fixe ou pli | mesure | calcule + optimise + ordre | Graphe seul | Distance aux sources et contraintes impératives. |
| [E4-05](../../E4.md) | Révision contre mise à jour du monde | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Séparer sélection du passé et changement du monde. |
| [E4-06](../../E4.md) | Coinduction par bisimulation | fixe ou liste + pli | ∅ | stable | Fournir la réponse manquante à une transition non déterministe | Fermer les paires dont les réponses se correspondent. |
| [E4-07](../../E4.md) | Préservation par homomorphisme | liste + terme | axiomes | morphisme + preuve | Graphe seul | Les témoins peuvent être fusionnés. Écarter les conclusions reposant sur leur distinction. |
| [E4-12](../../E4.md) | Preuve compositionnelle par contrats | terme | axiomes | preuve | Graphe seul | Compatibilité des garanties et hypothèses. |
| [E4-13](../../E4.md) | Conservativité d’une extension de théorie | terme | axiomes | preuve | Graphe seul | Étendre chaque modèle ancien sans imposer un fait ancien nouveau. |

### E5 · Construction du monde, simulation et décision

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E5-01](../../E5.md) | Modèle du processus de visibilité | trace | lire + loi | archive + observe | Graphe seul | Décrire le processus qui masque le signal. |
| [E5-02](../../E5.md) | Récupérabilité d’une statistique | ∅ | axiomes + mesure | borne | Graphe seul | Encadrer la statistique sur toutes les complétions. |
| [E5-03](../../E5.md) | Biais de sélection par effet commun | fixe ou pli | mesure | calcule + poids | Graphe seul | Comparer avant et après conditionnement. |
| [E5-05](../../E5.md) | Identifiabilité d’un effet causal | ∅ | loi | cause | Graphe seul | Deux modèles observationnellement égaux, effets distincts. |
| [E5-07](../../E5.md) | Incertitude du modèle et variabilité du monde | fixe + liste ou liste + pli | mesure | calcule + poids + simule | Graphe seul | Comparer les lois conjointes des répétitions. |
| [E5-09](../../E5.md) | Ordre des mises à jour simultanées | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Utiliser le même instant de lecture pour la variante synchrone. |
| [E5-11](../../E5.md) | Synthèse et preuve d’un plan paramétrique | liste + terme | axiomes | cherche + preuve | Graphe seul | Invariance et décroissance pour tout paramètre. |
| [E5-12](../../E5.md) | Regret maximal et choix prudent | fixe ou pli | mesure | calcule + optimise + ordre | Graphe seul | Comparer chaque gain au meilleur de son scénario. |
| [E5-14](../../E5.md) | Frontière des compromis | ∅ | ∅ | ordre | 6 évaluations B11 sur piles | Éliminer les options strictement dominées. |
| [E5-15](../../E5.md) | Observabilité et contrôlabilité | fixe ou liste + pli | ∅ | atteint | Séparer deux états atteignables par un effet visible au pas suivant | Séparer les états lisibles des états atteignables. |

### E6 · Abstraction, analogie et transfert entre univers

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E6-02](../../E6.md) | Analogie d’un objet vers un mécanisme composé | liste | loi | affecte + aligne + cause + ordre + sous | Graphe seul | Former des rôles composites avant l’alignement. |
| [E6-04](../../E6.md) | Compatibilité de composition | ∅ | ∅ | ∅ | 8 évaluations B11 sur piles | Traduction des identités et des compositions. |
| [E6-05](../../E6.md) | Compatibilité entre niveaux d’abstraction causale | ∅ | loi | cause | Graphe seul | Même classe et intervention, même image abstraite. |
| [E6-06](../../E6.md) | Transport causal avec recomposition | fixe + liste + trace ou liste + pli + trace | loi + mesure | affecte + aligne + archive + calcule + cause + poids + rappel + transfert | Graphe seul | Mécanismes stables et couverture des strates. |
| [E6-07](../../E6.md) | Certificat de non-transportabilité | ∅ | loi | cause | Graphe seul | Deux prolongements en désaccord hors support. |
| [E6-09](../../E6.md) | Transfert sous observabilité réduite | liste + trace | ∅ | affecte + aligne + archive + rappel + transfert | Graphe seul | Filtrer la politique par l’information cible. |
| [E6-12](../../E6.md) | Cohérence d’un cycle de traductions | ∅ | ∅ | ∅ | 8 évaluations B11 sur piles | Accord des chemins sur le domaine commun. |

### E7 · Invention, réflexivité et limites

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E7-01](../../E7.md) | Réification des règles de raisonnement | terme | ∅ | substitue | Graphe seul | Distinguer syntaxe citée et application. |
| [E7-02](../../E7.md) | Synthèse d’une règle dérivée avec obligations | liste + terme | axiomes | cherche + invente + ordre + preuve | Graphe seul | Recenser les prémisses non déchargées. |
| [E7-03](../../E7.md) | Vérification séparée d’une tactique inventée | fixe + terme + trace ou liste + pli + terme + trace | axiomes | archive + ferme + origine + preuve | Graphe seul | Validation indépendante des dépendances. |
| [E7-04](../../E7.md) | Validité et complétude d’une méthode | terme | axiomes | preuve | Graphe seul | Vérifier les deux directions de correction et complétude. |
| [E7-07](../../E7.md) | Limite de décision par réduction | terme | axiomes | preuve + substitue | Graphe seul | Réduction uniforme du problème de décision. |
| [E7-08](../../E7.md) | Borne de complexité sur toute stratégie | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Borne sur toutes les stratégies de l’espace annoncé. |
| [E7-10](../../E7.md) | Décider, énumérer ou attendre | terme | axiomes | preuve | Graphe seul | Identifier les garanties d’arrêt positives et négatives. |

### E8 · Contre-épreuves après la première passe

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E8-01](../../E8.md) | Implicature annulable | fixe + terme + trace ou liste + pli + terme + trace | langue | archive + ferme + interprete + origine + revise | Graphe seul | Annuler l’implicature et préserver l’assertion. |
| [E8-02](../../E8.md) | Obligation de réparation | trace | ∅ | archive | Graphe seul | Déclencher l’obligation secondaire sans effacer la faute. |
| [E8-03](../../E8.md) | Cycle collectif de préférences | fixe ou liste + pli | mesure | calcule + ferme + poids | Changer le troisième bulletin pour créer un cycle majoritaire | Majorité par paire, recherche de cycle. |
| [E8-05](../../E8.md) | Pertinence logique d’une implication | terme | ∅ | ∅ | Graphe seul | Vérifier le partage des variables, condition nécessaire seulement. |
| [E8-08](../../E8.md) | Stabilité d’une affectation | liste | ∅ | affecte | Graphe seul | Exclure une paire bloquante selon ses préférences. |
| [E8-10](../../E8.md) | Cohérence dimensionnelle d’une loi inconnue | fixe + terme ou pli + terme | mesure | calcule + substitue + unifie | Graphe seul | Résoudre les contraintes sur les exposants d’unités. |

### E11 · Géométrie et espace

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E11-02](../../passe-2/E11.md) | Réalisation d’un réseau de distances | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Réalisation ou obstruction dans la dimension demandée. |
| [E11-03](../../passe-2/E11.md) | Rigidité et degrés de liberté | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Compter les déformations hors isométries. |
| [E11-05](../../passe-2/E11.md) | Invariants projectifs | fixe ou pli | mesure | calcule | Graphe seul | Préserver le birapport quand défini. |
| [E11-08](../../passe-2/E11.md) | Subdivision par intersections | fixe ou pli | mesure | calcule | Graphe seul | Construire les intersections au bon niveau. |
| [E11-09](../../passe-2/E11.md) | Enveloppe convexe et hyperplan séparateur | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Combinaison convexe ou séparation. |
| [E11-10](../../passe-2/E11.md) | Décomposition en régions de proximité | ∅ | axiomes + mesure | borne + ordre | Graphe seul | Certifier des régions complètes de proximité. |
| [E11-11](../../passe-2/E11.md) | Espace des configurations d’un corps étendu | ∅ | axiomes + mesure | borne | Graphe seul | Admissibilité de la pose du corps entier. |
| [E11-13](../../passe-2/E11.md) | Relèvement d’un chemin périodique | fixe ou pli | mesure | calcule | Graphe seul | Dérouler les phases avec borne sur les incréments. |
| [E11-14](../../passe-2/E11.md) | Topologie selon la dimension | fixe + terme ou liste + pli + terme | axiomes | ferme + preuve | Graphe seul | Certificat topologique sensible à la dimension. |

### E12 · Calcul continu, dynamique et garanties numériques

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E12-02](../../passe-2/E12.md) | Arrondi vers l’extérieur et certificat numérique | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Arrondi dirigé préservant l’inclusion. |
| [E12-03](../../passe-2/E12.md) | Existence, nombre et isolement des racines | terme | axiomes + mesure | borne + preuve | Graphe seul | Isoler aussi les racines sans changement de signe. |
| [E12-05](../../passe-2/E12.md) | Limite et valeur atteinte | terme | axiomes + mesure | borne + preuve | Graphe seul | Distinguer limite et réalisation exacte. |
| [E12-06](../../passe-2/E12.md) | Continuité et module de précision | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Relier précision d’entrée et erreur de sortie. |
| [E12-07](../../passe-2/E12.md) | Différentiabilité et analyse locale | terme | axiomes + mesure | borne + preuve | Graphe seul | Comparer les limites des pentes latérales. |
| [E12-08](../../passe-2/E12.md) | Accumulation continue avec erreur bornée | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Borne d’erreur de quadrature sous régularité donnée. |
| [E12-09](../../passe-2/E12.md) | Existence et unicité d’une dynamique | terme | axiomes | preuve | Graphe seul | Construction de solutions ou preuve d’unicité dans une classe. |
| [E12-10](../../passe-2/E12.md) | Horizon maximal de solution | terme | axiomes + mesure | borne + preuve | Graphe seul | Intervalle maximal d’existence et singularités. |
| [E12-11](../../passe-2/E12.md) | Stabilité et attraction | terme | axiomes + mesure | borne + preuve | Graphe seul | Stabilité et attraction à distinguer. |
| [E12-13](../../passe-2/E12.md) | Enveloppe des trajectoires accessibles | ∅ | axiomes + mesure | borne | Graphe seul | Enveloppe continue et témoins d’atteinte. |
| [E12-14](../../passe-2/E12.md) | Accumulation de sauts en temps fini | terme | axiomes + mesure | borne + preuve | Graphe seul | Convergence des durées et règle de continuation. |
| [E12-15](../../passe-2/E12.md) | Sensibilité et conditionnement | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Amplification des perturbations d’entrée. |

### E13 · Langage, contexte et interaction

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E13-03](../../passe-2/E13.md) | Présupposition et projection | terme + trace | langue | archive + branche + interprete | Graphe seul | Projeter uniquement les présuppositions non satisfaites localement. |
| [E13-04](../../passe-2/E13.md) | Réparation du contexte présupposé | fixe + terme + trace ou liste + pli + terme + trace | langue | archive + ferme + interprete + origine + revise | Graphe seul | Accommoder un témoin compatible ou demander une précision. |
| [E13-05](../../passe-2/E13.md) | Accessibilité des référents de discours | terme + trace | langue | archive + interprete + rappel | Graphe seul | Garder les antécédents accessibles. |
| [E13-08](../../passe-2/E13.md) | Monotonie des quantificateurs généralisés | terme | langue | interprete | Graphe seul | Tester l’inclusion dans la position pertinente. |
| [E13-09](../../passe-2/E13.md) | Lecture collective et distributive | terme | langue | interprete | Graphe seul | Distinguer le groupe des prédications individuelles. |
| [E13-10](../../passe-2/E13.md) | Force illocutoire et engagement | terme + trace | langue | archive + interprete | Graphe seul | Séparer engagement et réalisation. |
| [E13-11](../../passe-2/E13.md) | Résolution sémantique d’une question | terme | langue | interprete | Graphe seul | Restituer les alternatives non éliminées. |
| [E13-12](../../passe-2/E13.md) | Lecture intentionnelle et existence | terme + trace | langue | archive + branche + interprete | Graphe seul | Ne pas exporter un témoin seulement intentionnel. |
| [E13-14](../../passe-2/E13.md) | Ellipse et reconstruction des liaisons | terme | langue | interprete + substitue | Graphe seul | Garder les liaisons possibles dans l’ellipse. |
| [E13-16](../../passe-2/E13.md) | Aspect lexical et achèvement | fixe + terme ou liste + pli + terme | langue | atteint + interprete | Graphe seul | Distinguer début, activité et achèvement. |

### E14 · Systèmes distribués et savoir partagé

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E14-02](../../passe-2/E14.md) | Reconstruction par horloges vectorielles | fixe ou pli | mesure | calcule | Graphe seul | Comparer les vecteurs et fusionner par maximum. |
| [E14-03](../../passe-2/E14.md) | Coupe globalement cohérente | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Deux préfixes et le lien envoi-réception fournis. Retourner aussi les messages en transit. |
| [E14-04](../../passe-2/E14.md) | Terminaison répartie | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Test de passivité globale sur une coupe certifiée, sans tâches spontanées. |
| [E14-05](../../passe-2/E14.md) | Linéarisabilité d’une histoire | liste | ∅ | simule | Graphe seul | Ordre séquentiel compatible avec les temps réels. |
| [E14-07](../../passe-2/E14.md) | Sécurité d’un changement de configuration | terme | axiomes | preuve | Graphe seul | Intersection durant la transition et état conservé. |
| [E14-09](../../passe-2/E14.md) | Consensus et hypothèses de progrès | liste + terme | axiomes | ordre + plan + politique + preuve + simule | Graphe seul | Hypothèses du modèle asynchrone et condition de progrès. |
| [E14-10](../../passe-2/E14.md) | Accord malgré équivoque | liste + terme | axiomes | ordre + plan + politique + preuve + simule | Graphe seul | Ensemble de fautes et garanties du canal. |
| [E14-11](../../passe-2/E14.md) | Convergence de répliques par fusion | terme | axiomes | preuve | Graphe seul | Lois de fusion et hypothèses de livraison. |
| [E14-12](../../passe-2/E14.md) | Conservation d’un invariant après fusion | ∅ | ∅ | ∅ | 4 évaluations B11 sur piles | Graphe de fusion et invariant fournis, chercher une violation. |
| [E14-14](../../passe-2/E14.md) | Sémantique d’une suppression concurrente | fixe + trace ou liste + pli + trace | ∅ | archive + ferme + origine | Graphe seul | Définir quelles occurrences la suppression a pu voir. |
| [E14-15](../../passe-2/E14.md) | Impossibilité de briser une symétrie anonyme | terme | axiomes | preuve | Graphe seul | Induction sur la symétrie de chaque tour. |

### E15 · Composition entre formes de raisonnement

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E15-02](../../passe-2/E15.md) | Compatibilité des domaines de deux théories | terme | axiomes | preuve | Graphe seul | Même cardinalité sur les sortes partagées. |
| [E15-03](../../passe-2/E15.md) | Échange disjonctif entre solveurs | terme | axiomes | preuve | Graphe seul | Justifier la disjonction autorisée par la théorie avant de la communiquer. |
| [E15-04](../../passe-2/E15.md) | Réduction mutuelle d’abstractions | fixe ou liste + pli | ∅ | ∅ | Éliminer une valeur impossible sans modifier l’intersection concrète | Propager les restrictions en préservant la concrétisation. |
| [E15-07](../../passe-2/E15.md) | Preuves multiples → poids probabiliste | fixe + trace ou liste + pli + trace | mesure | archive + calcule + ferme + origine + poids | Ajouter un troisième événement disjoint au lieu de recompter le premier | Calculer sur les événements sources disjoints. |
| [E15-08](../../passe-2/E15.md) | Probabilité → nécessité logique | fixe ou pli | mesure | calcule + poids | Graphe seul | Un événement de masse nulle peut rester possible. |
| [E15-11](../../passe-2/E15.md) | Hypothèses réciproques → preuve globale | fixe + terme + trace ou liste + pli + terme + trace | axiomes | archive + ferme + origine + preuve | Graphe seul | Base non circulaire pour les garanties réciproques. |
| [E15-13](../../passe-2/E15.md) | Approximation → transfert d’un verdict | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Distinguer approximations hautes et basses. |
| [E15-14](../../passe-2/E15.md) | Séquence de transformations → budget d’erreur | ∅ | axiomes + mesure | borne | Graphe seul | Propager l’erreur avec le gain de chaque étape. |
| [E15-15](../../passe-2/E15.md) | Temps → connaissance et choix des modalités | fixe ou liste + pli | ∅ | atteint | Rendre savoir-puis-futur vrai alors que futur-puis-savoir reste faux | Comparer les ordres entre savoir et futur. |

### E16 · Contre-épreuve des dix paires de domaines

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E16-07](../../passe-2/E16.md) | CX · Permutation d’une limite et d’une intégrale | terme | axiomes + mesure | borne + preuve | Graphe seul | Justifier l’échange limite-intégrale. |
| [E16-08](../../passe-2/E16.md) | LD · Annonce qui change sa propre vérité | trace | ∅ | archive + branche | Graphe seul | Réévaluer l’annonce après restriction des mondes. |
| [E16-10](../../passe-2/E16.md) | DX · Complétude d’une fenêtre distribuée | trace | ∅ | archive | Graphe seul | Marqueurs, ordre et absence de trous dans les séquences. |

### E19 · Géométries non euclidiennes et objets déformables

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E19-01](../../passe-3/E19.md) | Tester la géométrie par défaut angulaire | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Écart angulaire et hypothèse de courbure. |
| [E19-02](../../passe-3/E19.md) | Construire une géodésique dans une carte courbe | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Construire la géodésique de la métrique donnée. |
| [E19-03](../../passe-3/E19.md) | Transport parallèle dépendant du chemin | fixe ou pli | mesure | calcule | Graphe seul | Transporter le vecteur selon chaque arc. |
| [E19-05](../../passe-3/E19.md) | Obstruction à un dépliage isométrique | terme | axiomes | preuve | Graphe seul | Comparer les invariants intrinsèques des surfaces. |
| [E19-07](../../passe-3/E19.md) | Distinguer retournement local et recouvrement global | ∅ | axiomes + mesure | borne | Graphe seul | Contrôler aussi les collisions globales. |
| [E19-08](../../passe-3/E19.md) | Étirement anisotrope et changement de repère | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Analyser les valeurs propres du tenseur de déformation. |
| [E19-09](../../passe-3/E19.md) | Compatibilité d’un champ de déformation | terme | axiomes | preuve | Graphe seul | Comparer les dérivées croisées sous régularité requise. |
| [E19-10](../../passe-3/E19.md) | Prolonger des contraintes de déformation | fixe + terme ou pli + terme | axiomes + mesure | calcule + optimise + ordre + preuve | Graphe seul | Contraintes d’ancrage et unicité du minimum. |

### E20 · Processus stochastiques et dynamique complexe

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E20-02](../../passe-3/E20.md) | Agrégation markovienne exacte | fixe ou pli | mesure | calcule + poids | Graphe seul | Égalité des probabilités vers chaque classe. |
| [E20-03](../../passe-3/E20.md) | Stationnarité, convergence et moyenne temporelle | fixe ou pli | axiomes + mesure | borne + calcule + poids | Graphe seul | Comparer loi invariante, convergence et moyenne sur trajectoire. |
| [E20-04](../../passe-3/E20.md) | Premier passage et temps moyen | fixe ou pli | axiomes + mesure | borne + calcule + poids | Graphe seul | Sommer les probabilités de première arrivée et leurs délais. |
| [E20-05](../../passe-3/E20.md) | Queue lourde et attente infinie | fixe ou pli | axiomes + mesure | borne + calcule + poids | Graphe seul | Somme infinie des probabilités de survie. |
| [E20-06](../../passe-3/E20.md) | Dépendance à l’âge d’une attente | fixe ou pli | mesure | calcule + poids | Graphe seul | Comparer les attentes conditionnelles à âges différents. |
| [E20-07](../../passe-3/E20.md) | Compétition entre événements aléatoires | fixe ou pli | mesure | calcule + poids | Graphe seul | Modèle de dépendance des horloges et premier événement. |
| [E20-08](../../passe-3/E20.md) | Information licite à l’arrêt | terme + trace | axiomes | archive + preuve | Graphe seul | Mesurabilité de l’arrêt et conditions du passage à l’espérance. |
| [E20-09](../../passe-3/E20.md) | Extinction par plus petit point fixe | fixe + terme ou pli + terme | axiomes + mesure | borne + calcule + poids + preuve | Graphe seul | Plus petite solution réelle, au-delà de l’itération sur ensembles finis. |
| [E20-10](../../passe-3/E20.md) | Variation quadratique et règle de calcul | terme | axiomes + mesure | borne + preuve | Graphe seul | Convergence stochastique des variations, convention d’intégration. |
| [E20-12](../../passe-3/E20.md) | Bifurcation d’un équilibre | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Séparer les régimes selon le paramètre. |
| [E20-13](../../passe-3/E20.md) | Cycle limite et section de retour | ∅ | axiomes + mesure | borne | Graphe seul | Section de retour et attraction des orbites proches. |
| [E20-14](../../passe-3/E20.md) | Bassins d’attraction et séparatrice | terme | axiomes + mesure | borne + preuve | Graphe seul | Partition des conditions initiales par régime limite. |

### E21 · Raisonnement mathématique supérieur

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E21-01](../../passe-3/E21.md) | Bonne définition sur un quotient | ∅ | ∅ | ∅ | 6 évaluations B11 sur piles | Vérifier l’indépendance du représentant. |
| [E21-02](../../passe-3/E21.md) | Propriété universelle et factorisation unique | terme | axiomes | preuve | Graphe seul | Factorisation pour toutes les flèches admissibles. |
| [E21-03](../../passe-3/E21.md) | Naturalité entre traductions | terme | axiomes | preuve | Graphe seul | Commutation pour toute application admise. |
| [E21-04](../../passe-3/E21.md) | Recollement local et unicité | terme | axiomes | preuve | Graphe seul | Accord sur les intersections et recollement global. |
| [E21-05](../../passe-3/E21.md) | Exactitude et obstruction algébrique | terme | axiomes | preuve | Graphe seul | Comparer noyau et image et traiter tout entier de l’exemple. |
| [E21-06](../../passe-3/E21.md) | Classes de cycles modulo les bords | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Construire les cycles et quotienter par les bords. |
| [E21-07](../../passe-3/E21.md) | Dualité et certificat d’optimalité | fixe + terme ou pli + terme | axiomes + mesure | calcule + preuve | Graphe seul | Solution réalisable et borne duale égale. |
| [E21-08](../../passe-3/E21.md) | Compacité logique et limite de finitude | terme | axiomes | preuve | Graphe seul | Passer des fragments finis à la satisfiabilité du premier ordre. |
| [E21-09](../../passe-3/E21.md) | Théorie incomplète et indépendance effective | terme | axiomes | preuve | Graphe seul | Vérifier les hypothèses de force et d’effectivité de la théorie. |
| [E21-11](../../passe-3/E21.md) | Construction diagonale contre une énumération | terme | axiomes | preuve | Graphe seul | Construire l’objet diagonal et exhiber son désaccord pour tout indice. |
| [E21-12](../../passe-3/E21.md) | Structure induite par un adjoint | terme | axiomes | preuve | Graphe seul | Justifier l’équivalence des deux contraintes pour toutes les entrées. |
| [E21-13](../../passe-3/E21.md) | Différents modes de convergence | terme | axiomes + mesure | borne + preuve | Graphe seul | Distinguer les quantificateurs des modes de convergence. |
| [E21-15](../../passe-3/E21.md) | Construction sur un espace complet | terme | axiomes + mesure | borne + preuve | Graphe seul | Domaine complet ou construction d’une limite manquante. |

### E22 · Pragmatique et compréhension multilingue

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E22-01](../../passe-3/E22.md) | Traduire une distinction absente de la source | terme | langue | interprete | Graphe seul | Conserver les lectures perdues en traduction. |
| [E22-02](../../passe-3/E22.md) | Conserver la source de savoir à travers la traduction | fixe + terme + trace ou liste + pli + terme + trace | langue | archive + ferme + interprete + origine | Graphe seul | Préserver la source indirecte. |
| [E22-04](../../passe-3/E22.md) | Concordance négative interlinguistique | terme | langue | interprete | Graphe seul | Déterminer la portée de la négation logique. |
| [E22-05](../../passe-3/E22.md) | Équivalence asymétrique de traduction | terme | langue | interprete | Graphe seul | Comparer les implications dans les deux sens. |
| [E22-07](../../passe-3/E22.md) | Alternance des langues et portée locale | terme | langue | interprete | Graphe seul | Sélectionner les conventions locales par segment. |
| [E22-09](../../passe-3/E22.md) | Engagement public et terrain commun | terme + trace | langue | archive + interprete | Graphe seul | Accord explicite ou simple mention. |
| [E22-11](../../passe-3/E22.md) | Raisonnement sur le choix des mots du locuteur | fixe + terme ou pli + terme | langue + mesure | bayes + calcule + interprete + poids | Graphe seul | Probabilités de choix des mots sous les intentions. |
| [E22-13](../../passe-3/E22.md) | Question en discussion et focalisation | terme | langue | interprete | Graphe seul | Déterminer les alternatives exclues sous focalisation. |

### E23 · Réseaux dynamiques et intelligence collective

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E23-01](../../passe-3/E23.md) | Chemin respectant les dates | fixe ou liste + pli | ∅ | ferme | Décaler la seconde liaison après la date de la première | Chemins dans le graphe étendu aux instants. |
| [E23-03](../../passe-3/E23.md) | Connexité conjointe et propagation répétée | liste + terme | axiomes | preuve + simule | Graphe seul | Propagation sous hypothèses de mémoire et répétition. |
| [E23-04](../../passe-3/E23.md) | Consensus et quantité conservée | fixe + terme ou pli + terme | axiomes + mesure | calcule + poids + preuve | Graphe seul | Préservation de la somme en plus de l’accord. |
| [E23-05](../../passe-3/E23.md) | Polarisation par interaction sélective | fixe ou pli | axiomes + mesure | borne + calcule | Graphe seul | Actualiser le voisinage en fonction des valeurs. |
| [E23-07](../../passe-3/E23.md) | Agrégation sous contrainte logique | fixe ou pli | mesure | calcule + poids | Graphe seul | Vérifier la cohérence après vote par proposition. |
| [E23-08](../../passe-3/E23.md) | Cascade d’information et observation des actions | fixe + liste ou liste + pli | mesure | bayes + calcule + ordre + plan + poids + politique + simule | Graphe seul | Tester ce que l’action révèle du signal privé. |
| [E23-10](../../passe-3/E23.md) | Seuil de diffusion et masse critique | fixe + liste ou liste + pli | mesure | calcule + ordre + sous | Abaisser de deux à un le seuil de propagation depuis une seule graine | Minimiser les graines et itérer le seuil. |
| [E23-12](../../passe-3/E23.md) | Valeur marginale d’une coalition | fixe + liste ou liste + pli | mesure | calcule + contraste + poids | Graphe seul | Contribution marginale sur les permutations. |

### E24 · Compositions de trois raisonnements ou davantage

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E24-01](../../passe-3/E24.md) | Marginales → couplage → existence d’un monde | fixe ou pli | mesure | calcule | Graphe seul | Chercher un couplage global des lois marginales. |
| [E24-02](../../passe-3/E24.md) | Indépendance → agrégation → prédiction | fixe ou pli | mesure | calcule + poids | Graphe seul | Vérifier la factorisation jointe complète. |
| [E24-03](../../passe-3/E24.md) | Sélection → agrégation → intervention | fixe ou pli | loi + mesure | calcule + cause + poids | Graphe seul | Comparer les strates à distribution de référence constante. |
| [E24-04](../../passe-3/E24.md) | Prédiction → sélection adaptative → garantie | fixe ou pli | mesure | calcule + poids | Graphe seul | Recalculer la couverture sous sélection. |
| [E24-06](../../passe-3/E24.md) | Probabilités → exécution conditionnelle → budget global | fixe ou pli | axiomes + mesure | borne + calcule + poids | Graphe seul | Composer les garanties conditionnelles sur les préfixes. |

### E25 · Invention autonome de nouvelles formes de raisonnement

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E25-01](../../passe-3/E25.md) | Diagnostiquer l’insuffisance du calcul disponible | fixe + liste + terme ou liste + pli + terme | ∅ | engendre | Graphe seul | Fermeture de l’espace expressif puis différence avec la cible. |
| [E25-02](../../passe-3/E25.md) | Inventer un opérateur en fonction d’un contrat | liste | ∅ | ∅ | Graphe seul | Filtrer les tables par un contrat algébrique. |
| [E25-03](../../passe-3/E25.md) | Extraire un calcul relationnel depuis des témoins | ∅ | ∅ | ∅ | 2 évaluations B11 sur piles | Éliminer les objets intermédiaires des triplets étiquetés. |
| [E25-04](../../passe-3/E25.md) | Inventer une distinction qui répare une composition | liste | ∅ | ordre | Graphe seul | Énumérer les partitions avant de retenir la moins fine admissible. |
| [E25-05](../../passe-3/E25.md) | Choisir entre puissance expressive et coût de preuve | fixe + liste + terme ou liste + pli + terme | mesure | calcule + engendre + optimise + ordre | Rendre la négation abordable dans un budget de trois unités | Mesurer coût des définitions et portée des conclusions. |
| [E25-06](../../passe-3/E25.md) | Distinguer admissibilité et dérivabilité | terme | axiomes | preuve + substitue | Graphe seul | Distinguer admissibilité vacante et dérivation. |
| [E25-08](../../passe-3/E25.md) | Inventer les conditions latérales d’une règle | liste + terme | ∅ | cherche + invente + ordre | Graphe seul | Chercher la garde exacte et changer de domaine d’essai. |
| [E25-09](../../passe-3/E25.md) | Préserver les preuves lors d’un changement de calcul | terme | axiomes | preuve + substitue | Graphe seul | Expansion terminante de toute preuve utilisant l’abréviation. |
| [E25-10](../../passe-3/E25.md) | Évaluer la complétude relative d’une bibliothèque | fixe + liste + terme ou liste + pli + terme | ∅ | engendre | Graphe seul | Comparer les fermetures finies à toutes les tables de l’arité choisie. |

### E26 · Les 35 croisements de trois champs

| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |
|---|---|---|---|---|---|---|
| [E26-03](../../passe-3/E26.md) | GSD · Rencontres stochastiques sur un espace partagé | fixe ou pli | mesure | calcule + optimise + ordre + poids | Graphe seul | Extrêmes sur les couplages compatibles. |
| [E26-07](../../passe-3/E26.md) | GMD · Reconstitution de repères modulo symétrie | fixe ou pli | mesure | calcule | Graphe seul | Choisir des relèvements compatibles sur le cycle. |
| [E26-18](../../passe-3/E26.md) | SMX · Échanger arrêt aléatoire et espérance | fixe + terme ou pli + terme | axiomes + mesure | borne + calcule + poids + preuve | Graphe seul | Contrôler les contributions rares avant un passage à la limite. |
| [E26-31](../../passe-3/E26.md) | MXI · Composer des extensions conservatrices | terme | axiomes | preuve + substitue | Graphe seul | Renommage des symboles auxiliaires et extension simultanée. |
