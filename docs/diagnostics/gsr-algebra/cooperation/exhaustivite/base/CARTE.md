# B3 · Les 443 décompositions proposées

[Bilan](README.md) · [Opérations](OPERATIONS.md) · [Dépendances inverses](DEPENDANCES.md) · [Formules](FORMULES.md) · [Calculs vérifiés](DERIVATIONS.md)

Chaque ligne donne des sous-calculs à réunir, parfois en parallèle. Leur signature et les appels internes figurent dans le dictionnaire. Le repère ouvre la famille ou le lot d’origine. Les deux colonnes de droite avant la condition sont calculées par fermeture transitive des dépendances. Un tiret indique qu’aucun outil supplémentaire de cette catégorie n’est appelé par cette voie. Une entrée de relation reste à interpréter. Aucune ligne ne vaut validation du joueur.


## A · Langage et représentation

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [A01](../../INVENTAIRE.md#famille-a) | Symboles, constantes, variables et types | nom · fait | Syntaxe | — | — | Tables et étiquettes de type déjà fournies. |
| [A02](../../INVENTAIRE.md#famille-a) | Substitution et unification | unifie | Extension | terme | — | Termes finis libres et test d’occurrence. |
| [A03](../../INVENTAIRE.md#famille-a) | Prédicats à plusieurs arguments | fait | Syntaxe | — | — | Ordre et arité des positions. |
| [A04](../../INVENTAIRE.md#famille-a) | Rôles relatifs au contexte | joint · filtre | Relation | — | — | Lier la propriété à l’acteur et au contexte. |
| [A05](../../INVENTAIRE.md#famille-a) | Origine et portée d’une assertion | archive | Extension | trace | — | Portée par épisode et source. |
| [A06](../../INVENTAIRE.md#famille-a) | Objets, propriétés et événements réifiés | terme · archive | Extension | terme · trace | — | Donner un identifiant à l’événement cité. |
| [A07](../../INVENTAIRE.md#famille-a) | Sous-types, héritage et exceptions de type | ferme · moins | Extension | fixe | — | Héritage transitif puis exceptions prioritaires. |
| [A08](../../INVENTAIRE.md#famille-a) | Niveaux de description et unités | mesure · unifie | Appui | terme | mesure | Refuser les unités incompatibles. |
| [A09](../../INVENTAIRE.md#famille-a) | Représentations équivalentes | substitue · equiv | Extension | terme | — | Normaliser les noms liés avant comparaison. |

## B · Perception symbolique et segmentation

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [B01](../../INVENTAIRE.md#famille-b) | Décomposer la scène en composantes | observe · ferme | Appui | fixe · trace | lire | Voisinage et critère d’appartenance fournis. |
| [B02](../../INVENTAIRE.md#famille-b) | Inférer la grille et les motifs | observe · apprend | Appui | liste · terme · trace | lire | Comparer les pas et origines de grille possibles. |
| [B03](../../INVENTAIRE.md#famille-b) | Lire une légende et son domaine | observe · aligne | Appui | liste · trace | lire | Tester le lien entre signe et objet. |
| [B04](../../INVENTAIRE.md#famille-b) | Confronter deux indices | observe · contraste · compatible | Appui | trace | lire | Acquérir les deux indices puis chercher une contradiction. |
| [B05](../../INVENTAIRE.md#famille-b) | Comparer bord, centre et parties | aligne · joint · moins | Extension | liste | — | Rechercher l’alignement avant la comparaison des parties. |
| [B06](../../INVENTAIRE.md#famille-b) | Segmentations concurrentes | observe · cherche · compatible | Appui | liste · terme · trace | lire | Conserver plusieurs partitions concurrentes. |
| [B07](../../INVENTAIRE.md#famille-b) | Séparer interface, décor et entités actives | observe · contraste | Appui | trace | lire | Tester ce qui change sans effet sur le monde. |
| [B08](../../INVENTAIRE.md#famille-b) | Définir un nouveau capteur symbolique | invente · observe | Appui | liste · terme · trace | lire | Grammaire de propriétés mesurables et test réservé. |
| [B09](../../INVENTAIRE.md#famille-b) | Regrouper par mouvement commun | observe · quotient | Appui | trace | lire | Regrouper par déplacement compatible. |

## C · Identité et permanence

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [C01](../../INVENTAIRE.md#famille-c) | Associer deux observations | liste · compatible · ordre | Extension | liste | — | Apparier les observations et conserver les ex æquo. Autoriser des arrivées et disparitions. |
| [C02](../../INVENTAIRE.md#famille-c) | Occultation et réapparition | simule · compatible | Extension | liste | — | Conserver les trajectoires masquées compatibles. |
| [C03](../../INVENTAIRE.md#famille-c) | Transformation et saut discontinu | aligne · simule | Extension | liste | — | Distinguer transformation et remplacement. |
| [C04](../../INVENTAIRE.md#famille-c) | Ambiguïté d’identité | affecte · contre | Extension | liste | — | Exhiber deux attributions admissibles. |
| [C05](../../INVENTAIRE.md#famille-c) | Séparer instance et rôle | joint · existe | Relation | — | — | Abstraire l’identité en gardant le rôle. |
| [C06](../../INVENTAIRE.md#famille-c) | Création, destruction, fusion et scission | archive · joint | Extension | trace | — | Autoriser les filiations plusieurs à plusieurs. |
| [C07](../../INVENTAIRE.md#famille-c) | Identité de groupe et relation partie-tout | archive · quotient · joint | Extension | trace | — | Garder le groupe à travers les changements de membres observés. |
| [C08](../../INVENTAIRE.md#famille-c) | Persistance de propriétés cachées | compatible · simule | Extension | liste | — | Prédire après permutation des apparences. |

## D · Mémoire, attention et récupération

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [D01](../../INVENTAIRE.md#famille-d) | Mémoire épisodique indexée | rappel | Extension | trace | — | Restreindre aux épisodes disponibles à la date. |
| [D02](../../INVENTAIRE.md#famille-d) | Mémoire relationnelle | joint · existe | Relation | — | — | Joindre sur le même épisode et témoin. |
| [D03](../../INVENTAIRE.md#famille-d) | Paires de traces contrastées | contraste · archive | Extension | trace | — | Maintenir les autres facteurs constants. |
| [D04](../../INVENTAIRE.md#famille-d) | Extraire une régularité de plusieurs épisodes | apprend | Extension | liste · terme | — | Tester sur un épisode retiré. |
| [D05](../../INVENTAIRE.md#famille-d) | Rappel sous conditions | rappel · compatible | Extension | trace | — | Filtrer par les conditions d’application. |
| [D06](../../INVENTAIRE.md#famille-d) | Attention guidée par une question | rappel · avant | Extension | trace | — | Chercher les événements pertinents pour le but. |
| [D07](../../INVENTAIRE.md#famille-d) | Consolidation et compression | origine · optimise | Appui | fixe · pli · trace | mesure | Mesurer la compression et conserver les exceptions. |
| [D08](../../INVENTAIRE.md#famille-d) | Oubli sélectif et récupération | rappel · revise | Extension | fixe · trace | — | Masquer sans détruire la provenance. |
| [D09](../../INVENTAIRE.md#famille-d) | Révision rétrospective des traces | revise · terme | Extension | fixe · terme · trace | — | Réappliquer les prédicats révisés aux faits d’époque. |
| [D10](../../INVENTAIRE.md#famille-d) | Mémoire prospective | archive · filtre · arbitre | Appui | trace | controle | Réactiver une intention quand sa garde devient vraie. |

## E · Déduction et calcul logique

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E01](../../INVENTAIRE.md#famille-e) | Conjonction et jointure avec égalités | joint · egal | Relation | — | — | Réutiliser une colonne ou imposer son identité. |
| [E02](../../INVENTAIRE.md#famille-e) | Disjonction des moyens, conjonction des besoins | et · ou | Relation | — | — | Conserver la portée des alternatives. |
| [E03](../../INVENTAIRE.md#famille-e) | Variables partagées et témoins | joint · existe | Relation | — | — | Projeter après avoir lié le même témoin. |
| [E04](../../INVENTAIRE.md#famille-e) | Quantification universelle et existentielle | tous · existe | Relation | — | — | Respecter l’ordre des quantificateurs. |
| [E05](../../INVENTAIRE.md#famille-e) | Négation explicite et monde ouvert | ouvert | Relation | — | — | Deux sources de preuve, niées séparément. |
| [E06](../../INVENTAIRE.md#famille-e) | Implication, équivalence et nécessité | si · equiv · inclut | Relation | — | — | Nécessité relative aux mondes accessibles fournis. |
| [E07](../../INVENTAIRE.md#famille-e) | Chaînage avant jusqu’au point fixe | fixe · joint · ou | Extension | fixe | — | Règles positives sur une base finie. |
| [E08](../../INVENTAIRE.md#famille-e) | Résolution, réfutation et preuve par cas | unifie · preuve | Appui | terme | axiomes | Décharger toutes les branches, contrôler leur exhaustivité. |
| [E09](../../INVENTAIRE.md#famille-e) | Règles récursives et négation stratifiée | fixe · moins | Extension | fixe | — | Ordre des strates et absence de cycle négatif. |
| [E10](../../INVENTAIRE.md#famille-e) | Preuve inductive ou par invariant | preuve | Appui | terme | axiomes | Base et étape pour toute taille admise. |
| [E11](../../INVENTAIRE.md#famille-e) | Raisonnement équationnel et congruence | substitue · ferme | Extension | fixe · terme | — | Fermeture par congruence sur termes donnés. |
| [E12](../../INVENTAIRE.md#famille-e) | Raisonnement hypothétique et décharge | branche · preuve | Appui | terme · trace | axiomes | Aucun fait local ne s’échappe sans décharge. |

## F · Révision des croyances et justification

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [F01](../../INVENTAIRE.md#famille-f) | Provenance des faits | origine | Extension | fixe · trace | — | Identifier les feuilles de la justification. |
| [F02](../../INVENTAIRE.md#famille-f) | Réfuter une explication par son retour | revise · contraste · compatible | Extension | fixe · trace | — | Ne retirer une explication qu’en présence d’une prédiction contredite. |
| [F03](../../INVENTAIRE.md#famille-f) | Révision limitée à un sujet et un épisode | filtre · revise | Extension | fixe · trace | — | Limiter l’invalidation aux faits visés. |
| [F04](../../INVENTAIRE.md#famille-f) | Défaut avec exception apprise | apprend · moins | Extension | liste · terme | — | Retirer les cas où une exception est établie. |
| [F05](../../INVENTAIRE.md#famille-f) | Justifications multiples et rétraction sélective | origine · revise | Extension | fixe · trace | — | Conserver toute autre dérivation indépendante. |
| [F06](../../INVENTAIRE.md#famille-f) | Ensembles minimaux incompatibles | sous · contre | Extension | liste | — | Conflit minimal par inclusion. |
| [F07](../../INVENTAIRE.md#famille-f) | Raisonnement non monotone et priorités | ordre · revise | Extension | fixe · trace | — | Règle de priorité fournie sur les arguments. |
| [F08](../../INVENTAIRE.md#famille-f) | Paraconsistance locale | ouvert · filtre | Relation | — | — | Restreindre les règles à la propagation des soutiens explicites. La paire de bits seule ne fixe pas la logique. |
| [F09](../../INVENTAIRE.md#famille-f) | Révision minimale et retour à une ancienne théorie | diagnostic · archive · optimise | Appui | liste · pli · trace | mesure | Distance de changement et versions réversibles. |

## G · Ensembles, nombres et structures

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [G01](../../INVENTAIRE.md#famille-g) | Comptage, ordre et extrema | calcule · ordre | Appui | pli | mesure | Compter par groupe et conserver les égalités. |
| [G02](../../INVENTAIRE.md#famille-g) | Sélection, projection et regroupement | filtre · existe · temoins | Extension | liste | — | Conserver les clés de groupe après projection. |
| [G03](../../INVENTAIRE.md#famille-g) | Différence et intersection de descriptions | moins · et | Relation | — | — | Différence et intersection à schéma égal. |
| [G04](../../INVENTAIRE.md#famille-g) | Ensembles, multisets et multiplicité | joint · poids | Appui | pli | mesure | Compter les occurrences avant projection. |
| [G05](../../INVENTAIRE.md#famille-g) | Arithmétique entière, rationnelle et intervalles | calcule · borne | Appui | pli | axiomes · mesure | Préciser domaine numérique et arrondi. |
| [G06](../../INVENTAIRE.md#famille-g) | Congruences, parité et périodicité | calcule · quotient | Appui | pli | mesure | Opération compatible avec les classes de restes. |
| [G07](../../INVENTAIRE.md#famille-g) | Algèbre linéaire et corps finis | calcule · preuve | Appui | pli · terme | axiomes · mesure | Corps, pivots et certificat de solution. |
| [G08](../../INVENTAIRE.md#famille-g) | Conservation, bornes et monotonie | calcule · preuve | Appui | pli · terme | axiomes · mesure | Vérifier les invariants et bornes pour les transitions. |
| [G09](../../INVENTAIRE.md#famille-g) | Suites, récurrences et fonctions par morceaux | terme · calcule | Appui | pli · terme | mesure | Cas de base, récurrence et séparation des gardes. |
| [G10](../../INVENTAIRE.md#famille-g) | Calcul combinatoire et dénombrement | liste · calcule | Appui | liste · pli | mesure | Compter les objets distincts après contraintes. |

## H · Espace, topologie et symétries

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [H01](../../INVENTAIRE.md#famille-h) | Voisinage, alignement et connexité | joint · ferme · egal | Extension | fixe | — | Chemins dans le voisinage choisi. |
| [H02](../../INVENTAIRE.md#famille-h) | Passage critique et composantes | coupe | Extension | fixe · liste | — | Tester le retrait des sommets ou arêtes. |
| [H03](../../INVENTAIRE.md#famille-h) | Chemins avec obstacles mobiles | plan | Extension | liste | — | Actualiser les obstacles à chaque transition. |
| [H04](../../INVENTAIRE.md#famille-h) | Orientation et réflexion | aligne · calcule | Appui | liste · pli | mesure | Repère et transformations autorisées. |
| [H05](../../INVENTAIRE.md#famille-h) | Contacts et positions relatives | joint · filtre | Relation | — | — | Coordonnées relatives et convention de contact. |
| [H06](../../INVENTAIRE.md#famille-h) | Repères locaux et changement de référentiel | compose · calcule | Appui | pli | mesure | Transformer les coordonnées entre repères. |
| [H07](../../INVENTAIRE.md#famille-h) | Inclusion, chevauchement et frontières | moins · inclut · joint | Relation | — | — | Déclarer le traitement de la frontière. |
| [H08](../../INVENTAIRE.md#famille-h) | Action de groupe et réduction par symétrie | aligne · quotient | Extension | liste | — | Préserver buts et transitions sous l’action du groupe. |
| [H09](../../INVENTAIRE.md#famille-h) | Isomorphisme et motifs de graphes | aligne | Extension | liste | — | Bijection et préservation dans les deux sens. |
| [H10](../../INVENTAIRE.md#famille-h) | Géométrie métrique et visibilité | calcule · filtre | Appui | pli | mesure | Métrique, rayon et obstruction. |
| [H11](../../INVENTAIRE.md#famille-h) | Réduction d’un problème à un autre | substitue · preuve | Appui | terme | axiomes | Traduction, retour et préservation du verdict. |

## I · Temps et dynamique des événements

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [I01](../../INVENTAIRE.md#famille-i) | Ordre et antériorité | ordre · joint | Relation | — | — | Passé et relation de précédence déjà représentés. |
| [I02](../../INVENTAIRE.md#famille-i) | Contexte temporel construit | archive · filtre | Extension | trace | — | Fenêtres temporelles sur l’historique. |
| [I03](../../INVENTAIRE.md#famille-i) | Estimation de phase et période | apprend · calcule | Appui | liste · pli · terme | mesure | Séparer phase, période et effet d’une commande. |
| [I04](../../INVENTAIRE.md#famille-i) | Durées et intervalles qualitatifs | joint · ou | Relation | — | — | Comparer les extrémités selon l’ordre fourni. |
| [I05](../../INVENTAIRE.md#famille-i) | Effets différés et attribution temporelle | rappel · cause | Appui | trace | loi | Distinguer retard et nouvelle cause. |
| [I06](../../INVENTAIRE.md#famille-i) | Horloges multiples et synchronisation | calcule · compatible | Appui | pli | mesure | Intersecter les fenêtres, tester les décalages. |
| [I07](../../INVENTAIRE.md#famille-i) | Ordre partiel et indépendance d’événements | compose · equiv | Relation | — | — | Comparer les deux ordres et toute sortie pertinente encodée dans les états. |
| [I08](../../INVENTAIRE.md#famille-i) | Automates et mémoire minimale du passé | quotient · stable | Extension | fixe | — | Raffiner selon les continuations observables. |
| [I09](../../INVENTAIRE.md#famille-i) | Sémantique temporelle des buts | atteint · stable | Extension | fixe | — | Sémantique temporelle sur graphe fini. |

## J · Causalité et physique qualitative

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [J01](../../INVENTAIRE.md#famille-j) | Contribution à un critère observé | contraste · calcule | Appui | pli | mesure | Retour à même budget, même point de départ. |
| [J02](../../INVENTAIRE.md#famille-j) | Préconditions, effets et préservation | apprend · image · moins | Extension | liste · terme | — | Induire les gardes à partir des transitions observées. |
| [J03](../../INVENTAIRE.md#famille-j) | Effets dépendants du rôle | joint · image | Relation | — | — | Conserver les rôles avant le changement. |
| [J04](../../INVENTAIRE.md#famille-j) | Causes concurrentes d’un changement | diagnostic · cause | Appui | liste | loi | Distinguer cause directe et mécanisme intermédiaire. |
| [J05](../../INVENTAIRE.md#famille-j) | Causalité structurelle et intervention | cause · contraste | Appui | — | loi | Remplacer un mécanisme au lieu de filtrer ses effets. |
| [J06](../../INVENTAIRE.md#famille-j) | Contrefactuel individuel | compatible · cause | Appui | — | loi | Conserver la même cause latente dans les deux scénarios. |
| [J07](../../INVENTAIRE.md#famille-j) | Causes conjointes et causes redondantes | sous · cause | Appui | liste | loi | Distinguer causes substituables et conjointes. |
| [J08](../../INVENTAIRE.md#famille-j) | Inertie et effets indirects en cascade | fixe · moins | Extension | fixe | — | Préservation par défaut puis propagation monotone. |
| [J09](../../INVENTAIRE.md#famille-j) | Dynamique autonome, équilibre et saturation | simule · borne | Appui | liste | axiomes · mesure | Évolution sans commande et régime limite. |
| [J10](../../INVENTAIRE.md#famille-j) | Lois quantitatives et dépendances qualitatives | apprend · calcule | Appui | liste · pli · terme | mesure | Sens et amplitude des variations dans les mêmes unités. |
| [J11](../../INVENTAIRE.md#famille-j) | Séparer action, attente et réaction du monde | essai · contraste | Appui | trace | agir · lire | Comparer attente, geste et réaction spontanée. |

## K · Incertitude et états invisibles

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [K01](../../INVENTAIRE.md#famille-k) | Ensemble de mondes compatibles | compatible | Relation | — | — | Restreindre une relation de mondes candidats fournie, sans en fabriquer de nouveaux. |
| [K02](../../INVENTAIRE.md#famille-k) | Prévision manquante | ouvert | Relation | — | — | Séparer inconnu, réfuté et non modélisé. |
| [K03](../../INVENTAIRE.md#famille-k) | Action commune à plusieurs mondes | commun | Relation | — | — | Domaine de mondes non vide et résultats admissibles. |
| [K04](../../INVENTAIRE.md#famille-k) | Décision conditionnelle au résultat | politique | Extension | liste | — | Brancher seulement sur les réponses accessibles. |
| [K05](../../INVENTAIRE.md#famille-k) | Modèle de bruit et d’erreur de lecture | observe · bayes | Appui | pli · trace | lire · mesure | Vraisemblance des erreurs à étalonner. |
| [K06](../../INVENTAIRE.md#famille-k) | Probabilités et mise à jour bayésienne | bayes | Appui | pli | mesure | Normalisation de poids non négatifs. |
| [K07](../../INVENTAIRE.md#famille-k) | Incertitude imprécise et décision robuste | optimise · borne | Appui | pli | axiomes · mesure | Borner le pire cas sur les scénarios admissibles. |
| [K08](../../INVENTAIRE.md#famille-k) | Identifiabilité et équivalence observationnelle | separe · preuve | Appui | terme | axiomes | Prouver la portée de l’absence de test discriminant. |
| [K09](../../INVENTAIRE.md#famille-k) | Monde hors modèle | invente · diagnostic | Extension | liste · terme | — | Autoriser une extension du vocabulaire des causes. |

## L · Abduction, explication et diagnostic

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [L01](../../INVENTAIRE.md#famille-l) | Comparer des explications proposées | compatible · ordre | Relation | — | — | Ordre de préférence donné sur les explications fournies. |
| [L02](../../INVENTAIRE.md#famille-l) | Réexaminer une hypothèse après blocage | revise · branche | Extension | fixe · trace | — | Réouvrir l’alternative à la première contradiction. |
| [L03](../../INVENTAIRE.md#famille-l) | Abduction de prémisses manquantes | diagnostic | Extension | liste | — | Ajouter des prémisses autorisées sans conclure à leur vérité. |
| [L04](../../INVENTAIRE.md#famille-l) | Génération de causes latentes | invente · simule | Extension | liste · terme | — | Variable latente et prédiction nouvelle. |
| [L05](../../INVENTAIRE.md#famille-l) | Diagnostic par ensembles minimaux de défauts | diagnostic | Extension | liste | — | Trouver les retraits expliquant plusieurs anomalies. |
| [L06](../../INVENTAIRE.md#famille-l) | Explication contrastive | contraste · origine | Extension | fixe · trace | — | Localiser la différence de justification. |
| [L07](../../INVENTAIRE.md#famille-l) | Parcimonie et longueur de description | optimise · terme | Appui | pli · terme | mesure | Fixer le codage pour comparer les descriptions. |
| [L08](../../INVENTAIRE.md#famille-l) | Prédictions nouvelles d’une explication | contre · simule | Extension | liste | — | Prédiction discriminante avant consultation du retour. |

## M · Induction et apprentissage de règles

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [M01](../../INVENTAIRE.md#famille-m) | Déterminants et conditions suffisantes observées | liste · compatible · contre | Extension | liste | — | Énumérer les déterminants dans les attributs admis. |
| [M02](../../INVENTAIRE.md#famille-m) | Exemples positifs et contre-exemples | contraste | Relation | — | — | Paires d’exemples positifs et négatifs fournies. |
| [M03](../../INVENTAIRE.md#famille-m) | Découverte expérimentale de lois | sonde · essai · apprend | Appui | liste · terme · trace | agir · lire | Choisir le cas qui sépare les règles. |
| [M04](../../INVENTAIRE.md#famille-m) | Domaine de validité | filtre · contre | Relation | — | — | Déclarer le domaine couvert et les exceptions. |
| [M05](../../INVENTAIRE.md#famille-m) | Exceptions et sélection de procédures | apprend · ordre | Extension | liste · terme | — | Vérifier la stabilité des exceptions. |
| [M06](../../INVENTAIRE.md#famille-m) | Anti-unification et généralisation structurelle | terme · substitue | Extension | terme | — | Généraliser les désaccords avec partage des variables. |
| [M07](../../INVENTAIRE.md#famille-m) | Induction logique relationnelle récursive | cherche · fixe | Extension | fixe · liste · terme | — | Tester chaque règle récursive par clôture. |
| [M08](../../INVENTAIRE.md#famille-m) | Apprentissage incrémental et dérive de loi | revise · apprend | Extension | fixe · liste · terme · trace | — | Distinguer nouvelle période et ancienne erreur. |
| [M09](../../INVENTAIRE.md#famille-m) | Apprentissage à partir d’une démonstration expliquée | origine · substitue | Extension | fixe · terme · trace | — | Généraliser les prémisses réellement utilisées. |
| [M10](../../INVENTAIRE.md#famille-m) | Apprentissage de modèles d’action | apprend · image | Extension | liste · terme | — | Séparer condition d’action et effet conditionnel. |

## N · Invention de concepts et de représentations

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [N01](../../INVENTAIRE.md#famille-n) | Inventer un critère entre parties | invente · joint | Extension | liste · terme | — | Critère relationnel entre parties. |
| [N02](../../INVENTAIRE.md#famille-n) | Construire une propriété historique | invente · archive | Extension | liste · terme · trace | — | Créer une propriété de l’historique disponible. |
| [N03](../../INVENTAIRE.md#famille-n) | Conjonction, abstraction et prédicat intermédiaire | terme · et | Extension | terme | — | Nommer une conjonction et contrôler ses variables libres. |
| [N04](../../INVENTAIRE.md#famille-n) | Division et fusion de catégories | liste · quotient · contre | Extension | liste | — | Explorer les partitions d’un ensemble fini et isoler les séparations utiles. |
| [N05](../../INVENTAIRE.md#famille-n) | Catégorie fonctionnelle indépendante de la forme | quotient · simule | Extension | liste | — | Conserver l’équivalence des effets. |
| [N06](../../INVENTAIRE.md#famille-n) | Invention d’une relation de dépendance | invente · cause | Appui | liste · terme | loi | Construire et tester la relation explicative. |
| [N07](../../INVENTAIRE.md#famille-n) | Invention d’une variable d’état ou d’un compteur | invente · archive · calcule | Appui | liste · pli · terme · trace | mesure | Mémoire auxiliaire et effet sur la prévision. |
| [N08](../../INVENTAIRE.md#famille-n) | Abstraction par équivalence de comportement | stable · quotient | Extension | fixe | — | Bisimulation sous observations pertinentes. |
| [N09](../../INVENTAIRE.md#famille-n) | Changement de langage de description | terme · preuve | Appui | terme | axiomes | Justifier la traduction dans le nouveau langage. |

## O · Analogie, transfert et généralisation

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [O01](../../INVENTAIRE.md#famille-o) | Rejouer une relation sur de nouveaux sites | substitue · compatible | Extension | terme | — | Respecter les variables répétées. |
| [O02](../../INVENTAIRE.md#famille-o) | Rappel d’un rôle fonctionnel | rappel · aligne | Extension | liste · trace | — | Aligner la fonction plutôt que l’apparence. |
| [O03](../../INVENTAIRE.md#famille-o) | Réinstancier un rôle connu | aligne · compatible | Extension | liste | — | Valider les nouveaux témoins locaux. |
| [O04](../../INVENTAIRE.md#famille-o) | Transmettre une commande sous conditions | transfert · simule | Extension | liste · trace | — | Prévoir les effets avant poursuite. |
| [O05](../../INVENTAIRE.md#famille-o) | Aligner des structures de tailles différentes | aligne · moins | Extension | liste | — | Tester les obligations des éléments laissés libres. |
| [O06](../../INVENTAIRE.md#famille-o) | Analogie de structures relationnelles | aligne | Extension | liste | — | Préserver relations et relations d’ordre supérieur pertinentes. |
| [O07](../../INVENTAIRE.md#famille-o) | Transfert intermodal | interprete · aligne | Appui | liste · terme | langue | Deux codages et une sémantique commune. |
| [O08](../../INVENTAIRE.md#famille-o) | Adaptation d’un cas mémorisé | transfert · plan | Extension | liste · trace | — | Réparer le cas dans le modèle de destination. |
| [O09](../../INVENTAIRE.md#famille-o) | Détection du transfert négatif | transfert · audit | Extension | liste · trace | — | Comparer avec et sans souvenir. |
| [O10](../../INVENTAIRE.md#famille-o) | Généralisation systématique | transfert · contre | Extension | liste · trace | — | Tester des combinaisons absentes des exemples. |

## P · Découverte et formulation des objectifs

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [P01](../../INVENTAIRE.md#famille-p) | Déclencher une cohérence sur des faits reliés | joint · affecte | Extension | liste | — | Une égalité d’effectifs ne garantit pas le couplage. |
| [P02](../../INVENTAIRE.md#famille-p) | Composer un objectif et sa mesure | et · calcule | Appui | pli | mesure | Conserver l’identité du candidat évalué. |
| [P03](../../INVENTAIRE.md#famille-p) | Créer des sous-buts nécessaires | avant · tous · si | Relation | — | — | Préimage puis vérification d’une condition commune à tous les producteurs admis. |
| [P04](../../INVENTAIRE.md#famille-p) | Préserver une continuation après une action | image · atteint | Extension | fixe | — | Conserver une continuation après le préfixe. |
| [P05](../../INVENTAIRE.md#famille-p) | Inférer la règle de victoire parmi plusieurs | cherche · separe | Extension | liste · terme | — | Départager les critères par permutation. |
| [P06](../../INVENTAIRE.md#famille-p) | Apprendre depuis des quasi-succès | contraste · apprend | Extension | liste · terme | — | Critère manquant à succès comparable. |
| [P07](../../INVENTAIRE.md#famille-p) | Contraintes dures, objectifs souples et priorités | arbitre · optimise | Appui | pli | controle · mesure | Contraintes impératives avant préférences. |
| [P08](../../INVENTAIRE.md#famille-p) | Objectifs de maintien, d’évitement et de connaissance | stable · inclut | Extension | fixe | — | Préserver, éviter ou connaître sur une durée donnée. |
| [P09](../../INVENTAIRE.md#famille-p) | Détecter un objectif de substitution trompeur | contre · plan | Extension | liste | — | Construire les plans témoins puis comparer score et verdict. |

## Q · Contraintes et résolution combinatoire

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [Q01](../../INVENTAIRE.md#famille-q) | Unifier des valeurs liées | egal · joint | Relation | — | — | Égalités imposées entre valeurs déjà liées. |
| [Q02](../../INVENTAIRE.md#famille-q) | Affecter des acteurs à des cibles | affecte | Extension | liste | — | Injection ou bijection selon l’obligation. |
| [Q03](../../INVENTAIRE.md#famille-q) | Affecter des symboles sous règles | affecte · substitue | Extension | liste · terme | — | Conserver les substitutions compatibles avec tous les exemples. |
| [Q04](../../INVENTAIRE.md#famille-q) | Domaines et propagation de contraintes | fixe · compatible | Extension | fixe | — | Propager les exclusions sur les domaines finis. |
| [Q05](../../INVENTAIRE.md#famille-q) | Contraintes globales et couplage maximal | affecte · optimise | Appui | liste · pli | mesure | Taille du couplage et témoin d’insuffisance. |
| [Q06](../../INVENTAIRE.md#famille-q) | Satisfaction booléenne et apprentissage de conflits | liste · sous · compatible | Extension | liste | — | Conserver le conflit comme restriction des prochains essais. |
| [Q07](../../INVENTAIRE.md#famille-q) | Théories combinées et contraintes numériques | unifie · calcule · preuve | Appui | pli · terme | axiomes · mesure | Partager les égalités et respecter les sortes des théories. |
| [Q08](../../INVENTAIRE.md#famille-q) | Optimisation discrète et flot à coût minimum | affecte · optimise | Appui | liste · pli | mesure | Coûts et capacités sur un domaine discret. |
| [Q09](../../INVENTAIRE.md#famille-q) | Noyau insatisfaisable et relaxation minimale | diagnostic · optimise | Appui | liste · pli | mesure | Comparer relaxation par inclusion et coût minimum. |

## R · Planification et allocation de ressources

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [R01](../../INVENTAIRE.md#famille-r) | Régression de buts positifs | avant | Relation | — | — | Préimage existentielle sur transition connue. Tester aussi les suppressions. |
| [R02](../../INVENTAIRE.md#famille-r) | Recherche avant sur transitions | ferme · image | Extension | fixe | — | Explorer les successeurs et retrouver les prédécesseurs témoins. |
| [R03](../../INVENTAIRE.md#famille-r) | Coordination entre acteurs dépendants | plan · joint | Extension | liste | — | Trajectoires couplées et ressources communes. |
| [R04](../../INVENTAIRE.md#famille-r) | Arbre de plans conditionnels | politique | Extension | liste | — | Une branche par réponse possible sur l’horizon. |
| [R05](../../INVENTAIRE.md#famille-r) | Planification hiérarchique et décomposition | substitue · plan | Extension | liste · terme | — | Raffiner les tâches et retrouver leur but. |
| [R06](../../INVENTAIRE.md#famille-r) | Planification partiellement ordonnée | liste · compatible | Extension | liste | — | Chercher un ordre partiel sans menace. |
| [R07](../../INVENTAIRE.md#famille-r) | Planification temporelle et ordonnancement | plan · calcule | Appui | liste · pli | mesure | Contraintes de temps et exclusion de ressources. |
| [R08](../../INVENTAIRE.md#famille-r) | Réparation locale et reprise incrémentale | plan · revise | Extension | fixe · liste · trace | — | Réutiliser le préfixe encore justifié. |
| [R09](../../INVENTAIRE.md#famille-r) | Plan robuste, politique cyclique ou sous risque | victoire · stable · poids | Appui | fixe · pli | mesure | Séparer garantie finie, équité et risque. |
| [R10](../../INVENTAIRE.md#famille-r) | Reconnaissance des impasses et irréversibilité | atteint · moins | Extension | fixe | — | États hors de toute continuation gagnante connue. |

## S · Simulation, recherche et contrôle d’exécution

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [S01](../../INVENTAIRE.md#famille-s) | Composer plusieurs effets | compose | Relation | — | — | Conserver les conditions intermédiaires nécessaires. |
| [S02](../../INVENTAIRE.md#famille-s) | Valider chaque prédiction réelle | observe · contraste | Appui | trace | lire | Vérifier avant de poursuivre. |
| [S03](../../INVENTAIRE.md#famille-s) | Exploration bornée de trajectoires | simule · arbitre | Appui | liste | controle | Signaler l’épuisement du budget. |
| [S04](../../INVENTAIRE.md#famille-s) | Changer le budget d’une recherche bloquée | audit · arbitre | Appui | trace | controle | Comparer les gains à coût contrôlé. |
| [S05](../../INVENTAIRE.md#famille-s) | Heuristiques admissibles et bornes | borne · preuve | Appui | terme | axiomes · mesure | Admissibilité de la borne pour chaque état concerné. |
| [S06](../../INVENTAIRE.md#famille-s) | Dominance et table de transpositions | archive · quotient · ordre | Extension | trace | — | Mémoriser la clé de fusion suffisante et éliminer les dominés. |
| [S07](../../INVENTAIRE.md#famille-s) | Simulation abstraite puis raffinement | quotient · simule · contre | Extension | liste | — | Chercher un chemin concret avant de raffiner. |
| [S08](../../INVENTAIRE.md#famille-s) | Planification continue et horizon glissant | plan · observe | Appui | liste · trace | lire | Recalculer à horizon glissant. |
| [S09](../../INVENTAIRE.md#famille-s) | Recherche bidirectionnelle ou réutilisation de frontière | archive · avant · image · joint | Extension | trace | — | Retrouver les frontières et leur intersection. |
| [S10](../../INVENTAIRE.md#famille-s) | Recherche locale et retour sur erreur | plan · ordre | Extension | liste | — | Voisinage et règle de sortie locale. |
| [S11](../../INVENTAIRE.md#famille-s) | Stratégie de recherche en temps limité | arbitre · plan | Appui | liste | controle | Conserver un plan valide à l’interruption. |

## T · Expérimentation autonome et information

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [T01](../../INVENTAIRE.md#famille-t) | Expérience qui change la décision | sonde · arbitre | Appui | liste | controle | Séparer les décisions utiles et pas seulement les modèles. |
| [T02](../../INVENTAIRE.md#famille-t) | Valeur de l’information | politique · bayes · optimise | Appui | liste · pli | mesure | Valeur après réponse moins coûts de mesure et de retour. |
| [T03](../../INVENTAIRE.md#famille-t) | Essai différentiel | essai · contraste | Appui | trace | agir · lire | Faire varier un facteur contrôlé. |
| [T04](../../INVENTAIRE.md#famille-t) | Enquête à plusieurs étapes | politique · essai | Appui | liste · trace | agir · lire | Préparer les conditions d’une mesure ultérieure. |
| [T05](../../INVENTAIRE.md#famille-t) | Conception active d’un capteur | invente · sonde · observe | Appui | liste · terme · trace | lire | Changer de capteur selon les hypothèses concurrentes. |
| [T06](../../INVENTAIRE.md#famille-t) | Choix minimax d’une expérience | sonde · optimise | Appui | liste · pli | mesure | Borner la taille du pire ensemble résiduel. |
| [T07](../../INVENTAIRE.md#famille-t) | Plan factoriel et effets d’interaction | liste · essai · contraste | Appui | liste · trace | agir · lire | Plan croisé pour identifier les interactions. |
| [T08](../../INVENTAIRE.md#famille-t) | Répétition avec bruit et arrêt statistique | essai · borne · calcule | Appui | pli · trace | agir · axiomes · lire · mesure | Risque statistique et politique d’arrêt. |
| [T09](../../INVENTAIRE.md#famille-t) | Expérience sûre sous budget irréversible | sonde · victoire · arbitre | Appui | fixe · liste | controle | Préserver la possibilité de conclure sous budget. |

## U · Procédures, programmes et composition

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [U01](../../INVENTAIRE.md#famille-u) | Prévoir et exécuter une procédure apprise | substitue · simule · essai | Appui | liste · terme · trace | agir · lire | Contrôle étape par étape de la procédure. |
| [U02](../../INVENTAIRE.md#famille-u) | Découvrir les arguments d’une opération | apprend · substitue | Extension | liste · terme | — | Déterminer les paramètres réutilisables. |
| [U03](../../INVENTAIRE.md#famille-u) | Préconditions et applicabilité | inclut · joint | Relation | — | — | Vérifier arguments et gardes de l’appel. |
| [U04](../../INVENTAIRE.md#famille-u) | Concurrence entre procédures | compatible · ordre | Relation | — | — | Garder les concurrents non départagés à priorité donnée. |
| [U05](../../INVENTAIRE.md#famille-u) | Synthèse de programmes depuis des exemples | cherche · simule | Extension | liste · terme | — | Grammaire, exemples et horizon de l’exécution. |
| [U06](../../INVENTAIRE.md#famille-u) | Boucles, branchements et conditions d’arrêt | terme · preuve | Appui | terme | axiomes | Sémantique du programme et justification de l’arrêt. |
| [U07](../../INVENTAIRE.md#famille-u) | Macros hiérarchiques avec effets garantis | compose · sur | Relation | — | — | Vérifier les gardes aux états intermédiaires. |
| [U08](../../INVENTAIRE.md#famille-u) | Synthèse guidée par contre-exemples | cherche · contre | Extension | liste · terme | — | Réintroduire les contre-exemples dans la recherche. |
| [U09](../../INVENTAIRE.md#famille-u) | Réécriture équationnelle et formes normales | reduire · preuve | Appui | terme | axiomes | Équivalence et conditions de normalisation. |

## V · Réorganisation du modèle du monde

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [V01](../../INVENTAIRE.md#famille-v) | Réouvrir une lecture après une impasse | revise · branche | Extension | fixe · trace | — | Rouvrir un rôle après échec. |
| [V02](../../INVENTAIRE.md#famille-v) | Comparer plusieurs modèles sur le même retour | contraste · compatible | Relation | — | — | Comparer les prédictions sur les mêmes retours. |
| [V03](../../INVENTAIRE.md#famille-v) | Réviser la structure causale | cause · revise | Appui | fixe · trace | loi | Modifier le mécanisme et réexaminer ses conséquences. |
| [V04](../../INVENTAIRE.md#famille-v) | Choisir entre changement de loi et état invisible | sonde · branche | Extension | liste · trace | — | Séparer hypothèse de mémoire et changement de loi. |
| [V05](../../INVENTAIRE.md#famille-v) | Versions, migration et retour arrière | archive · substitue | Extension | terme · trace | — | Migration réversible avec identité des versions. |
| [V06](../../INVENTAIRE.md#famille-v) | Sous-modèles locaux et traduction | morphisme · joint | Extension | liste | — | Contrôler l’interface entre sous-modèles, sans supposer une bijection. |
| [V07](../../INVENTAIRE.md#famille-v) | Détecter que toute la famille est fausse | tous · contre | Relation | — | — | Chaque candidat de la famille donnée échoue quelque part. |
| [V08](../../INVENTAIRE.md#famille-v) | Choisir la granularité utile | liste · quotient · contre | Extension | liste | — | Chercher une granularité parmi les partitions admissibles. |

## W · Métacognition et coopération

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [W01](../../INVENTAIRE.md#famille-w) | Comparer deux budgets de réflexion | audit · calcule | Appui | pli · trace | mesure | Comparer le gain marginal par coût. |
| [W02](../../INVENTAIRE.md#famille-w) | Arbitrer entre approfondir et agir | arbitre · plan | Appui | liste | controle | Préserver un budget pour agir. |
| [W03](../../INVENTAIRE.md#famille-w) | Localiser automatiquement la première rupture | origine · diagnostic | Extension | fixe · liste · trace | — | Localiser le premier prérequis perdu. |
| [W04](../../INVENTAIRE.md#famille-w) | Auto-évaluation et calibration | audit · poids | Appui | pli · trace | mesure | Comparer fréquence et confiance annoncée. |
| [W05](../../INVENTAIRE.md#famille-w) | Routage des questions entre capacités | arbitre · diagnostic | Appui | liste | controle | Router selon les prérequis manquants. |
| [W06](../../INVENTAIRE.md#famille-w) | Détection des raisonnements circulaires | ferme · origine | Extension | fixe · trace | — | Détecter un cycle sans justification externe. |
| [W07](../../INVENTAIRE.md#famille-w) | Indépendance des preuves | origine · joint | Extension | fixe · trace | — | Ne pas déduire l’indépendance de la seule absence de lien connu. |
| [W08](../../INVENTAIRE.md#famille-w) | Apprentissage du choix de stratégie | apprend · audit | Extension | liste · terme · trace | — | Comparer les méthodes sur familles réservées. |
| [W09](../../INVENTAIRE.md#famille-w) | Gestion des coûts et famine des sous-problèmes | arbitre · archive | Appui | trace | controle | Surveiller l’ancienneté des tâches délaissées. |

## X · Vérification, explication et mesure

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [X01](../../INVENTAIRE.md#famille-x) | Vérification en ligne | observe · contraste | Appui | trace | lire | Signaler la première discordance avant commande. |
| [X02](../../INVENTAIRE.md#famille-x) | Rejeu extérieur à la décision | essai · audit | Appui | trace | agir · lire | Mode et point de départ comparables. |
| [X03](../../INVENTAIRE.md#famille-x) | Retraits simples et croisés hors ligne | audit · moins | Extension | trace | — | Retraits simples et croisés à contexte constant. |
| [X04](../../INVENTAIRE.md#famille-x) | Non-régression et contrôle des préfixes | audit · inclut | Extension | trace | — | Contrôler les obligations sur chaque préfixe. |
| [X05](../../INVENTAIRE.md#famille-x) | Explication fidèle et certificat de décision | origine · preuve | Appui | fixe · terme · trace | axiomes | Certificat rejouable avec faits disponibles à la décision. |
| [X06](../../INVENTAIRE.md#famille-x) | Vérification exhaustive sur modèle fini | fixe · contre | Extension | fixe | — | Clôture des états puis recherche d’une violation. |
| [X07](../../INVENTAIRE.md#famille-x) | Contre-exemple minimal et tests métamorphiques | sous · contre | Extension | liste | — | Réduire l’entrée en préservant le défaut. |
| [X08](../../INVENTAIRE.md#famille-x) | Détection de fuite et dépendance au futur | rappel · contraste | Extension | trace | — | Modifier le futur en gardant le préfixe. |
| [X09](../../INVENTAIRE.md#famille-x) | Comparaison indépendante entre simulateur et réalité | simule · observe · audit | Appui | liste · trace | lire | Comparer par horizon sur données réservées. |

## Y · Autres agents, intentions et connaissances

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [Y01](../../INVENTAIRE.md#famille-y) | Coordonner des acteurs contrôlés par un décideur | plan · joint | Extension | liste | — | Actions compatibles sous décision commune. |
| [Y02](../../INVENTAIRE.md#famille-y) | Reconnaissance de plans et d’intentions | simule · compatible | Extension | liste | — | Inférer un but plausible depuis une trace. |
| [Y03](../../INVENTAIRE.md#famille-y) | Théorie de l’esprit et fausse croyance | branche · politique | Extension | liste · trace | — | Limiter les faits à la perspective du décideur. |
| [Y04](../../INVENTAIRE.md#famille-y) | Logique épistémique dynamique | compatible · image | Relation | — | — | Mise à jour sur des relations d’accès et événements explicitement fournis. |
| [Y05](../../INVENTAIRE.md#famille-y) | Raisonnement stratégique et jeux adversariaux | victoire · ordre | Extension | fixe | — | Gagner pour toutes les réponses adverses admises. |
| [Y06](../../INVENTAIRE.md#famille-y) | Décision collective et communication | politique · joint | Extension | liste | — | Partager seulement les informations transmissibles. |
| [Y07](../../INVENTAIRE.md#famille-y) | Équilibre, négociation et incitations | calcule · ordre | Appui | pli | mesure | Contrôler les déviations unilatérales selon les gains. |
| [Y08](../../INVENTAIRE.md#famille-y) | Normes, permissions et engagements | filtre · arbitre | Appui | — | controle | Séparer permission et possibilité. |

## Z · Extensions selon les univers visés

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [Z01](../../INVENTAIRE.md#famille-z) | Analyse syntaxique et sémantique compositionnelle | interprete | Appui | terme | langue | Du texte à des lectures structurées. |
| [Z02](../../INVENTAIRE.md#famille-z) | Référence, contexte et dialogue | interprete · rappel | Appui | terme · trace | langue | Lier les référents au contexte et clarifier. |
| [Z03](../../INVENTAIRE.md#famille-z) | Programmes sur chaînes et langages formels | apprend · terme | Extension | liste · terme | — | Grammaire et reconnaissance de mots nouveaux. |
| [Z04](../../INVENTAIRE.md#famille-z) | Preuve mathématique structurée | preuve · invente | Appui | liste · terme | axiomes | Produire et contrôler les lemmes. |
| [Z05](../../INVENTAIRE.md#famille-z) | Types dépendants et logique d’ordre supérieur | substitue · preuve | Appui | terme | axiomes | Univers de types et règles de formation. |
| [Z06](../../INVENTAIRE.md#famille-z) | Logiques de ressources et séparation | joint · moins · preuve | Appui | terme | axiomes | Comptabilité des ressources et règle de séparation. |
| [Z07](../../INVENTAIRE.md#famille-z) | Systèmes hybrides et dynamique continue | simule · borne | Appui | liste | axiomes · mesure | Détecter aussi les événements entre mesures. |
| [Z08](../../INVENTAIRE.md#famille-z) | Calcul symbolique exact | reduire · preuve | Appui | terme | axiomes | Domaine d’expression et égalités admissibles. |
| [Z09](../../INVENTAIRE.md#famille-z) | Représentation graduelle des propriétés | calcule · interprete | Appui | pli · terme | langue · mesure | Choisir la sémantique du degré. |
| [Z10](../../INVENTAIRE.md#famille-z) | Apprentissage d’une stratégie par récompense différée | apprend · poids | Appui | liste · pli · terme | mesure | Crédit différé et hypothèses sur les récompenses. |
| [Z11](../../INVENTAIRE.md#famille-z) | Raisonnement par modèles et génération de mondes | liste · compatible | Extension | liste | — | Énumérer les modèles dans une taille bornée. |
| [Z12](../../INVENTAIRE.md#famille-z) | Contraintes de sécurité et de préférence | filtre · arbitre | Appui | — | controle | Maintenir les obligations impératives. |

## AA · Mémoire de cas entre jeux

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [AA01](../../INVENTAIRE.md#famille-aa) | Archivage d’épisodes avec provenance vérifiable | archive · origine | Extension | fixe · trace | — | Relier chaque résumé à ses sources. |
| [AA02](../../INVENTAIRE.md#famille-aa) | Exclusion du jeu cible avant tout apprentissage | rappel · origine | Extension | fixe · trace | — | Exclure la cible et ses dérivés. |
| [AA03](../../INVENTAIRE.md#famille-aa) | Exclusion d’une famille entière | rappel · origine | Extension | fixe · trace | — | Étendre l’exclusion à la famille. |
| [AA04](../../INVENTAIRE.md#famille-aa) | Indexation par motifs relationnels | rappel · aligne | Extension | liste · trace | — | Chercher les motifs relationnels. |
| [AA05](../../INVENTAIRE.md#famille-aa) | Rappel de sous-épisodes pertinents | rappel · ordre | Extension | trace | — | Choisir les sous-épisodes pertinents. |
| [AA06](../../INVENTAIRE.md#famille-aa) | Alignement injectif avec rôles libres | aligne · injectif | Extension | liste | — | Autoriser les rôles libres justifiés. |
| [AA07](../../INVENTAIRE.md#famille-aa) | Projection sélective et adaptation | transfert · filtre | Extension | liste · trace | — | Ne projeter que les conditions applicables. |
| [AA08](../../INVENTAIRE.md#famille-aa) | Contre-analogie et mémoire des échecs | rappel · contraste | Extension | trace | — | Restituer aussi les cas défavorables. |
| [AA09](../../INVENTAIRE.md#famille-aa) | Composition de plusieurs souvenirs | transfert · joint | Extension | liste · trace | — | Vérifier l’interface entre souvenirs. |
| [AA10](../../INVENTAIRE.md#famille-aa) | Confirmation et rétention d’un nouveau cas | essai · revise | Appui | fixe · trace | agir · lire | Confirmer l’effet réel avant rétention. |

## AB · Mémoire de l’utilité des méthodes

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [AB01](../../INVENTAIRE.md#famille-ab) | Décrire le blocage indépendamment du jeu | diagnostic · terme | Extension | liste · terme | — | Décrire le problème sans nom de jeu. |
| [AB02](../../INVENTAIRE.md#famille-ab) | Identifier le mécanisme et sa version | archive · egal | Extension | trace | — | Méthode et version exactes. |
| [AB03](../../INVENTAIRE.md#famille-ab) | Enregistrer le coût, les prérequis et la décision changée | audit · calcule | Appui | pli · trace | mesure | Mesurer coût et effet sur le choix. |
| [AB04](../../INVENTAIRE.md#famille-ab) | Apprendre un avantage par comparaison appariée | audit · contraste | Extension | trace | — | Comparaison appariée de la méthode. |
| [AB05](../../INVENTAIRE.md#famille-ab) | Apprendre les interactions entre méthodes | audit · calcule | Appui | pli · trace | mesure | Retraits croisés et gain conjoint. |
| [AB06](../../INVENTAIRE.md#famille-ab) | Séparer fréquence et fiabilité | origine · poids | Appui | fixe · pli · trace | mesure | Pondérer les groupes indépendants. |
| [AB07](../../INVENTAIRE.md#famille-ab) | Estimer l’incertitude du rappel | borne · rappel | Appui | trace | axiomes · mesure | Estimer l’incertitude et permettre l’abstention. |
| [AB08](../../INVENTAIRE.md#famille-ab) | Exploration et correction du biais de sélection | essai · audit · poids | Appui | pli · trace | agir · lire · mesure | Contrôler le biais d’exposition. |
| [AB09](../../INVENTAIRE.md#famille-ab) | Gestion des coûts du rappel | rappel · arbitre | Appui | trace | controle | Comparer coût de rappel et gain attendu. |
| [AB10](../../INVENTAIRE.md#famille-ab) | Réévaluation après changement du moteur | revise · audit | Extension | fixe · trace | — | Réexaminer l’ancien conseil sur la nouvelle version. |

## E2 · Que peut-on représenter ?

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E2-01](../E2.md) | Satisfiabilité d’une classe | liste · compatible · existe | Extension | liste | — | Chercher une interprétation avec témoin, sous borne de taille. |
| [E2-04](../E2.md) | Accessibilité entre mondes | tous · si · joint | Relation | — | — | Restreindre la nécessité aux mondes accessibles. |
| [E2-06](../E2.md) | Temps ramifié | atteint · stable | Extension | fixe | — | Distinguer toujours possible et inévitable. |
| [E2-07](../E2.md) | Connaissance commune | ferme · inclut | Extension | fixe | — | Contrôler la clôture des accès de tous les agents. |
| [E2-08](../E2.md) | Connaissance distribuée | joint · inclut | Relation | — | — | Croiser les mondes permis par chaque vue. |
| [E2-10](../E2.md) | Dépendance et indépendance conditionnelle | poids · equiv | Appui | pli | mesure | Vérifier la factorisation conditionnelle quand définie. |
| [E2-11](../E2.md) | Niveaux de langage et citation | terme · archive | Extension | terme · trace | — | Représenter une phrase sans l’affirmer. |
| [E2-13](../E2.md) | Contraintes sur les modèles finis et infinis | injectif · preuve | Appui | terme | axiomes | Démontrer la frontière entre cardinal fini et infini. |

## E3 · Quelles opérations transforment les descriptions ?

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E3-01](../E3.md) | Oubli logique exact | substitue · ou | Extension | terme | — | Élimination propositionnelle par les deux valuations. |
| [E3-02](../E3.md) | Interpolation entre deux théories | cherche · inclut | Extension | liste · terme | — | Séparateur dans le seul vocabulaire commun. |
| [E3-03](../E3.md) | Fermeture d’un ensemble d’attributs | concept | Extension | liste | — | Intersection des attributs des témoins. |
| [E3-04](../E3.md) | Treillis de concepts formels | concept · ordre | Extension | liste | — | Organiser les concepts fermés par inclusion. |
| [E3-07](../E3.md) | Résiduation de relations | residu | Relation | — | — | Maximalité par inclusion sous la composition. |
| [E3-08](../E3.md) | Substitution sans capture | substitue | Extension | terme | — | Renommage frais avant substitution. |
| [E3-10](../E3.md) | Réécriture avec preuve de confluence | reduire · preuve | Appui | terme | axiomes | Joignabilité des branches et hypothèses de terminaison. |
| [E3-11](../E3.md) | Plus petit et plus grand points fixes | fixe · stable | Extension | fixe | — | Spécifier l’ordre et la monotonie. |

## E4 · Quelles conclusions sont justifiées ?

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E4-01](../E4.md) | Défense d’un argument attaqué | fixe · joint · tous | Extension | fixe | — | Accepter les arguments dont chaque attaque est défendue. |
| [E4-02](../E4.md) | Acceptation sceptique et crédule | liste · tous · existe | Extension | liste | — | Comparer les extensions maximales admissibles. |
| [E4-03](../E4.md) | Modèles stables avec négation cyclique | liste · fixe · equiv | Extension | fixe · liste | — | Calculer la clôture du programme réduit pour chaque candidat. |
| [E4-04](../E4.md) | Fusion symétrique sous contrainte | optimise · compatible | Appui | pli | mesure | Distance aux sources et contraintes impératives. |
| [E4-05](../E4.md) | Révision contre mise à jour du monde | compatible · image | Relation | — | — | Séparer sélection du passé et changement du monde. |
| [E4-06](../E4.md) | Coinduction par bisimulation | stable · quotient | Extension | fixe | — | Fermer les paires dont les réponses se correspondent. |
| [E4-07](../E4.md) | Préservation par homomorphisme | morphisme · preuve | Appui | liste · terme | axiomes | Les témoins peuvent être fusionnés. Écarter les conclusions reposant sur leur distinction. |
| [E4-12](../E4.md) | Preuve compositionnelle par contrats | si · inclut · preuve | Appui | terme | axiomes | Compatibilité des garanties et hypothèses. |
| [E4-13](../E4.md) | Conservativité d’une extension de théorie | tous · existe · preuve | Appui | terme | axiomes | Étendre chaque modèle ancien sans imposer un fait ancien nouveau. |

## E5 · Construction du monde, simulation et décision

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E5-01](../E5.md) | Modèle du processus de visibilité | observe · loi | Appui | trace | lire · loi | Décrire le processus qui masque le signal. |
| [E5-02](../E5.md) | Récupérabilité d’une statistique | compatible · borne | Appui | — | axiomes · mesure | Encadrer la statistique sur toutes les complétions. |
| [E5-03](../E5.md) | Biais de sélection par effet commun | poids · filtre | Appui | pli | mesure | Comparer avant et après conditionnement. |
| [E5-05](../E5.md) | Identifiabilité d’un effet causal | compatible · cause · contre | Appui | — | loi | Deux modèles observationnellement égaux, effets distincts. |
| [E5-07](../E5.md) | Incertitude du modèle et variabilité du monde | simule · poids | Appui | liste · pli | mesure | Comparer les lois conjointes des répétitions. |
| [E5-09](../E5.md) | Ordre des mises à jour simultanées | compose · equiv | Relation | — | — | Utiliser le même instant de lecture pour la variante synchrone. |
| [E5-11](../E5.md) | Synthèse et preuve d’un plan paramétrique | cherche · preuve | Appui | liste · terme | axiomes | Invariance et décroissance pour tout paramètre. |
| [E5-12](../E5.md) | Regret maximal et choix prudent | calcule · optimise | Appui | pli | mesure | Comparer chaque gain au meilleur de son scénario. |
| [E5-14](../E5.md) | Frontière des compromis | ordre | Relation | — | — | Éliminer les options strictement dominées. |
| [E5-15](../E5.md) | Observabilité et contrôlabilité | separe · atteint | Extension | fixe | — | Séparer les états lisibles des états atteignables. |

## E6 · Abstraction, analogie et transfert entre univers

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E6-02](../E6.md) | Analogie d’un objet vers un mécanisme composé | sous · aligne · cause | Appui | liste | loi | Former des rôles composites avant l’alignement. |
| [E6-04](../E6.md) | Compatibilité de composition | compose · equiv | Relation | — | — | Traduction des identités et des compositions. |
| [E6-05](../E6.md) | Compatibilité entre niveaux d’abstraction causale | quotient · cause | Appui | — | loi | Même classe et intervention, même image abstraite. |
| [E6-06](../E6.md) | Transport causal avec recomposition | cause · poids · transfert | Appui | liste · pli · trace | loi · mesure | Mécanismes stables et couverture des strates. |
| [E6-07](../E6.md) | Certificat de non-transportabilité | cause · compatible · contre | Appui | — | loi | Deux prolongements en désaccord hors support. |
| [E6-09](../E6.md) | Transfert sous observabilité réduite | transfert · commun | Extension | liste · trace | — | Filtrer la politique par l’information cible. |
| [E6-12](../E6.md) | Cohérence d’un cycle de traductions | compose · equiv | Relation | — | — | Accord des chemins sur le domaine commun. |

## E7 · Invention, réflexivité et limites

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E7-01](../E7.md) | Réification des règles de raisonnement | terme · substitue | Extension | terme | — | Distinguer syntaxe citée et application. |
| [E7-02](../E7.md) | Synthèse d’une règle dérivée avec obligations | invente · preuve | Appui | liste · terme | axiomes | Recenser les prémisses non déchargées. |
| [E7-03](../E7.md) | Vérification séparée d’une tactique inventée | preuve · origine | Appui | fixe · terme · trace | axiomes | Validation indépendante des dépendances. |
| [E7-04](../E7.md) | Validité et complétude d’une méthode | tous · si · preuve | Appui | terme | axiomes | Vérifier les deux directions de correction et complétude. |
| [E7-07](../E7.md) | Limite de décision par réduction | substitue · preuve | Appui | terme | axiomes | Réduction uniforme du problème de décision. |
| [E7-08](../E7.md) | Borne de complexité sur toute stratégie | calcule · preuve | Appui | pli · terme | axiomes · mesure | Borne sur toutes les stratégies de l’espace annoncé. |
| [E7-10](../E7.md) | Décider, énumérer ou attendre | terme · preuve | Appui | terme | axiomes | Identifier les garanties d’arrêt positives et négatives. |

## E8 · Contre-épreuves après la première passe

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E8-01](../E8.md) | Implicature annulable | interprete · revise | Appui | fixe · terme · trace | langue | Annuler l’implicature et préserver l’assertion. |
| [E8-02](../E8.md) | Obligation de réparation | filtre · archive | Extension | trace | — | Déclencher l’obligation secondaire sans effacer la faute. |
| [E8-03](../E8.md) | Cycle collectif de préférences | poids · ferme | Appui | fixe · pli | mesure | Majorité par paire, recherche de cycle. |
| [E8-05](../E8.md) | Pertinence logique d’une implication | terme · joint | Extension | terme | — | Vérifier le partage des variables, condition nécessaire seulement. |
| [E8-08](../E8.md) | Stabilité d’une affectation | affecte · contre | Extension | liste | — | Exclure une paire bloquante selon ses préférences. |
| [E8-10](../E8.md) | Cohérence dimensionnelle d’une loi inconnue | calcule · unifie | Appui | pli · terme | mesure | Résoudre les contraintes sur les exposants d’unités. |

## E11 · Géométrie et espace

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E11-02](../passe-2/E11.md) | Réalisation d’un réseau de distances | calcule · preuve | Appui | pli · terme | axiomes · mesure | Réalisation ou obstruction dans la dimension demandée. |
| [E11-03](../passe-2/E11.md) | Rigidité et degrés de liberté | calcule · preuve | Appui | pli · terme | axiomes · mesure | Compter les déformations hors isométries. |
| [E11-05](../passe-2/E11.md) | Invariants projectifs | calcule · quotient | Appui | pli | mesure | Préserver le birapport quand défini. |
| [E11-08](../passe-2/E11.md) | Subdivision par intersections | joint · calcule | Appui | pli | mesure | Construire les intersections au bon niveau. |
| [E11-09](../passe-2/E11.md) | Enveloppe convexe et hyperplan séparateur | calcule · preuve | Appui | pli · terme | axiomes · mesure | Combinaison convexe ou séparation. |
| [E11-10](../passe-2/E11.md) | Décomposition en régions de proximité | ordre · borne | Appui | — | axiomes · mesure | Certifier des régions complètes de proximité. |
| [E11-11](../passe-2/E11.md) | Espace des configurations d’un corps étendu | filtre · borne | Appui | — | axiomes · mesure | Admissibilité de la pose du corps entier. |
| [E11-13](../passe-2/E11.md) | Relèvement d’un chemin périodique | compatible · calcule | Appui | pli | mesure | Dérouler les phases avec borne sur les incréments. |
| [E11-14](../passe-2/E11.md) | Topologie selon la dimension | ferme · preuve | Appui | fixe · terme | axiomes | Certificat topologique sensible à la dimension. |

## E12 · Calcul continu, dynamique et garanties numériques

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E12-02](../passe-2/E12.md) | Arrondi vers l’extérieur et certificat numérique | borne · calcule | Appui | pli | axiomes · mesure | Arrondi dirigé préservant l’inclusion. |
| [E12-03](../passe-2/E12.md) | Existence, nombre et isolement des racines | borne · preuve | Appui | terme | axiomes · mesure | Isoler aussi les racines sans changement de signe. |
| [E12-05](../passe-2/E12.md) | Limite et valeur atteinte | borne · preuve | Appui | terme | axiomes · mesure | Distinguer limite et réalisation exacte. |
| [E12-06](../passe-2/E12.md) | Continuité et module de précision | borne · calcule | Appui | pli | axiomes · mesure | Relier précision d’entrée et erreur de sortie. |
| [E12-07](../passe-2/E12.md) | Différentiabilité et analyse locale | borne · preuve | Appui | terme | axiomes · mesure | Comparer les limites des pentes latérales. |
| [E12-08](../passe-2/E12.md) | Accumulation continue avec erreur bornée | borne · calcule | Appui | pli | axiomes · mesure | Borne d’erreur de quadrature sous régularité donnée. |
| [E12-09](../passe-2/E12.md) | Existence et unicité d’une dynamique | unique · preuve | Appui | terme | axiomes | Construction de solutions ou preuve d’unicité dans une classe. |
| [E12-10](../passe-2/E12.md) | Horizon maximal de solution | borne · preuve | Appui | terme | axiomes · mesure | Intervalle maximal d’existence et singularités. |
| [E12-11](../passe-2/E12.md) | Stabilité et attraction | borne · preuve | Appui | terme | axiomes · mesure | Stabilité et attraction à distinguer. |
| [E12-13](../passe-2/E12.md) | Enveloppe des trajectoires accessibles | image · borne | Appui | — | axiomes · mesure | Enveloppe continue et témoins d’atteinte. |
| [E12-14](../passe-2/E12.md) | Accumulation de sauts en temps fini | borne · preuve | Appui | terme | axiomes · mesure | Convergence des durées et règle de continuation. |
| [E12-15](../passe-2/E12.md) | Sensibilité et conditionnement | borne · calcule | Appui | pli | axiomes · mesure | Amplification des perturbations d’entrée. |

## E13 · Langage, contexte et interaction

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E13-03](../passe-2/E13.md) | Présupposition et projection | interprete · branche | Appui | terme · trace | langue | Projeter uniquement les présuppositions non satisfaites localement. |
| [E13-04](../passe-2/E13.md) | Réparation du contexte présupposé | interprete · revise | Appui | fixe · terme · trace | langue | Accommoder un témoin compatible ou demander une précision. |
| [E13-05](../passe-2/E13.md) | Accessibilité des référents de discours | interprete · rappel | Appui | terme · trace | langue | Garder les antécédents accessibles. |
| [E13-08](../passe-2/E13.md) | Monotonie des quantificateurs généralisés | interprete · contre | Appui | terme | langue | Tester l’inclusion dans la position pertinente. |
| [E13-09](../passe-2/E13.md) | Lecture collective et distributive | interprete · joint | Appui | terme | langue | Distinguer le groupe des prédications individuelles. |
| [E13-10](../passe-2/E13.md) | Force illocutoire et engagement | interprete · archive | Appui | terme · trace | langue | Séparer engagement et réalisation. |
| [E13-11](../passe-2/E13.md) | Résolution sémantique d’une question | interprete · compatible | Appui | terme | langue | Restituer les alternatives non éliminées. |
| [E13-12](../passe-2/E13.md) | Lecture intentionnelle et existence | interprete · branche | Appui | terme · trace | langue | Ne pas exporter un témoin seulement intentionnel. |
| [E13-14](../passe-2/E13.md) | Ellipse et reconstruction des liaisons | interprete · substitue | Appui | terme | langue | Garder les liaisons possibles dans l’ellipse. |
| [E13-16](../passe-2/E13.md) | Aspect lexical et achèvement | interprete · atteint | Appui | fixe · terme | langue | Distinguer début, activité et achèvement. |

## E14 · Systèmes distribués et savoir partagé

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E14-02](../passe-2/E14.md) | Reconstruction par horloges vectorielles | joint · calcule | Appui | pli | mesure | Comparer les vecteurs et fusionner par maximum. |
| [E14-03](../passe-2/E14.md) | Coupe globalement cohérente | inclut · moins | Relation | — | — | Deux préfixes et le lien envoi-réception fournis. Retourner aussi les messages en transit. |
| [E14-04](../passe-2/E14.md) | Terminaison répartie | joint · non | Relation | — | — | Test de passivité globale sur une coupe certifiée, sans tâches spontanées. |
| [E14-05](../passe-2/E14.md) | Linéarisabilité d’une histoire | liste · compatible · simule | Extension | liste | — | Ordre séquentiel compatible avec les temps réels. |
| [E14-07](../passe-2/E14.md) | Sécurité d’un changement de configuration | tous · joint · preuve | Appui | terme | axiomes | Intersection durant la transition et état conservé. |
| [E14-09](../passe-2/E14.md) | Consensus et hypothèses de progrès | politique · preuve | Appui | liste · terme | axiomes | Hypothèses du modèle asynchrone et condition de progrès. |
| [E14-10](../passe-2/E14.md) | Accord malgré équivoque | politique · preuve | Appui | liste · terme | axiomes | Ensemble de fautes et garanties du canal. |
| [E14-11](../passe-2/E14.md) | Convergence de répliques par fusion | compose · equiv · preuve | Appui | terme | axiomes | Lois de fusion et hypothèses de livraison. |
| [E14-12](../passe-2/E14.md) | Conservation d’un invariant après fusion | joint · contre | Relation | — | — | Graphe de fusion et invariant fournis, chercher une violation. |
| [E14-14](../passe-2/E14.md) | Sémantique d’une suppression concurrente | origine · moins | Extension | fixe · trace | — | Définir quelles occurrences la suppression a pu voir. |
| [E14-15](../passe-2/E14.md) | Impossibilité de briser une symétrie anonyme | quotient · preuve | Appui | terme | axiomes | Induction sur la symétrie de chaque tour. |

## E15 · Composition entre formes de raisonnement

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E15-02](../passe-2/E15.md) | Compatibilité des domaines de deux théories | compatible · preuve | Appui | terme | axiomes | Même cardinalité sur les sortes partagées. |
| [E15-03](../passe-2/E15.md) | Échange disjonctif entre solveurs | ou · egal · compatible · preuve | Appui | terme | axiomes | Justifier la disjonction autorisée par la théorie avant de la communiquer. |
| [E15-04](../passe-2/E15.md) | Réduction mutuelle d’abstractions | fixe · joint · equiv | Extension | fixe | — | Propager les restrictions en préservant la concrétisation. |
| [E15-07](../passe-2/E15.md) | Preuves multiples → poids probabiliste | origine · poids | Appui | fixe · pli · trace | mesure | Calculer sur les événements sources disjoints. |
| [E15-08](../passe-2/E15.md) | Probabilité → nécessité logique | poids · contre | Appui | pli | mesure | Un événement de masse nulle peut rester possible. |
| [E15-11](../passe-2/E15.md) | Hypothèses réciproques → preuve globale | origine · preuve | Appui | fixe · terme · trace | axiomes | Base non circulaire pour les garanties réciproques. |
| [E15-13](../passe-2/E15.md) | Approximation → transfert d’un verdict | inclut · contre | Relation | — | — | Distinguer approximations hautes et basses. |
| [E15-14](../passe-2/E15.md) | Séquence de transformations → budget d’erreur | borne · compose | Appui | — | axiomes · mesure | Propager l’erreur avec le gain de chaque étape. |
| [E15-15](../passe-2/E15.md) | Temps → connaissance et choix des modalités | atteint · inclut | Extension | fixe | — | Comparer les ordres entre savoir et futur. |

## E16 · Contre-épreuve des dix paires de domaines

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E16-07](../passe-2/E16.md) | CX · Permutation d’une limite et d’une intégrale | borne · preuve | Appui | terme | axiomes · mesure | Justifier l’échange limite-intégrale. |
| [E16-08](../passe-2/E16.md) | LD · Annonce qui change sa propre vérité | compatible · branche | Extension | trace | — | Réévaluer l’annonce après restriction des mondes. |
| [E16-10](../passe-2/E16.md) | DX · Complétude d’une fenêtre distribuée | inclut · archive | Extension | trace | — | Marqueurs, ordre et absence de trous dans les séquences. |

## E19 · Géométries non euclidiennes et objets déformables

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E19-01](../passe-3/E19.md) | Tester la géométrie par défaut angulaire | calcule · preuve | Appui | pli · terme | axiomes · mesure | Écart angulaire et hypothèse de courbure. |
| [E19-02](../passe-3/E19.md) | Construire une géodésique dans une carte courbe | calcule · preuve | Appui | pli · terme | axiomes · mesure | Construire la géodésique de la métrique donnée. |
| [E19-03](../passe-3/E19.md) | Transport parallèle dépendant du chemin | compose · calcule | Appui | pli | mesure | Transporter le vecteur selon chaque arc. |
| [E19-05](../passe-3/E19.md) | Obstruction à un dépliage isométrique | preuve | Appui | terme | axiomes | Comparer les invariants intrinsèques des surfaces. |
| [E19-07](../passe-3/E19.md) | Distinguer retournement local et recouvrement global | injectif · borne | Appui | — | axiomes · mesure | Contrôler aussi les collisions globales. |
| [E19-08](../passe-3/E19.md) | Étirement anisotrope et changement de repère | calcule · preuve | Appui | pli · terme | axiomes · mesure | Analyser les valeurs propres du tenseur de déformation. |
| [E19-09](../passe-3/E19.md) | Compatibilité d’un champ de déformation | preuve | Appui | terme | axiomes | Comparer les dérivées croisées sous régularité requise. |
| [E19-10](../passe-3/E19.md) | Prolonger des contraintes de déformation | optimise · preuve | Appui | pli · terme | axiomes · mesure | Contraintes d’ancrage et unicité du minimum. |

## E20 · Processus stochastiques et dynamique complexe

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E20-02](../passe-3/E20.md) | Agrégation markovienne exacte | quotient · poids | Appui | pli | mesure | Égalité des probabilités vers chaque classe. |
| [E20-03](../passe-3/E20.md) | Stationnarité, convergence et moyenne temporelle | poids · borne | Appui | pli | axiomes · mesure | Comparer loi invariante, convergence et moyenne sur trajectoire. |
| [E20-04](../passe-3/E20.md) | Premier passage et temps moyen | poids · borne | Appui | pli | axiomes · mesure | Sommer les probabilités de première arrivée et leurs délais. |
| [E20-05](../passe-3/E20.md) | Queue lourde et attente infinie | poids · borne | Appui | pli | axiomes · mesure | Somme infinie des probabilités de survie. |
| [E20-06](../passe-3/E20.md) | Dépendance à l’âge d’une attente | poids · equiv | Appui | pli | mesure | Comparer les attentes conditionnelles à âges différents. |
| [E20-07](../passe-3/E20.md) | Compétition entre événements aléatoires | poids · calcule | Appui | pli | mesure | Modèle de dépendance des horloges et premier événement. |
| [E20-08](../passe-3/E20.md) | Information licite à l’arrêt | archive · preuve | Appui | terme · trace | axiomes | Mesurabilité de l’arrêt et conditions du passage à l’espérance. |
| [E20-09](../passe-3/E20.md) | Extinction par plus petit point fixe | poids · borne · preuve | Appui | pli · terme | axiomes · mesure | Plus petite solution réelle, au-delà de l’itération sur ensembles finis. |
| [E20-10](../passe-3/E20.md) | Variation quadratique et règle de calcul | borne · preuve | Appui | terme | axiomes · mesure | Convergence stochastique des variations, convention d’intégration. |
| [E20-12](../passe-3/E20.md) | Bifurcation d’un équilibre | calcule · borne | Appui | pli | axiomes · mesure | Séparer les régimes selon le paramètre. |
| [E20-13](../passe-3/E20.md) | Cycle limite et section de retour | compose · borne | Appui | — | axiomes · mesure | Section de retour et attraction des orbites proches. |
| [E20-14](../passe-3/E20.md) | Bassins d’attraction et séparatrice | borne · preuve | Appui | terme | axiomes · mesure | Partition des conditions initiales par régime limite. |

## E21 · Raisonnement mathématique supérieur

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E21-01](../passe-3/E21.md) | Bonne définition sur un quotient | quotient | Relation | — | — | Vérifier l’indépendance du représentant. |
| [E21-02](../passe-3/E21.md) | Propriété universelle et factorisation unique | joint · unique · preuve | Appui | terme | axiomes | Factorisation pour toutes les flèches admissibles. |
| [E21-03](../passe-3/E21.md) | Naturalité entre traductions | compose · equiv · preuve | Appui | terme | axiomes | Commutation pour toute application admise. |
| [E21-04](../passe-3/E21.md) | Recollement local et unicité | compatible · unique · preuve | Appui | terme | axiomes | Accord sur les intersections et recollement global. |
| [E21-05](../passe-3/E21.md) | Exactitude et obstruction algébrique | image · equiv · preuve | Appui | terme | axiomes | Comparer noyau et image et traiter tout entier de l’exemple. |
| [E21-06](../passe-3/E21.md) | Classes de cycles modulo les bords | calcule · quotient · preuve | Appui | pli · terme | axiomes · mesure | Construire les cycles et quotienter par les bords. |
| [E21-07](../passe-3/E21.md) | Dualité et certificat d’optimalité | calcule · preuve | Appui | pli · terme | axiomes · mesure | Solution réalisable et borne duale égale. |
| [E21-08](../passe-3/E21.md) | Compacité logique et limite de finitude | preuve | Appui | terme | axiomes | Passer des fragments finis à la satisfiabilité du premier ordre. |
| [E21-09](../passe-3/E21.md) | Théorie incomplète et indépendance effective | terme · preuve | Appui | terme | axiomes | Vérifier les hypothèses de force et d’effectivité de la théorie. |
| [E21-11](../passe-3/E21.md) | Construction diagonale contre une énumération | terme · preuve | Appui | terme | axiomes | Construire l’objet diagonal et exhiber son désaccord pour tout indice. |
| [E21-12](../passe-3/E21.md) | Structure induite par un adjoint | residu · preuve | Appui | terme | axiomes | Justifier l’équivalence des deux contraintes pour toutes les entrées. |
| [E21-13](../passe-3/E21.md) | Différents modes de convergence | borne · preuve | Appui | terme | axiomes · mesure | Distinguer les quantificateurs des modes de convergence. |
| [E21-15](../passe-3/E21.md) | Construction sur un espace complet | borne · preuve | Appui | terme | axiomes · mesure | Domaine complet ou construction d’une limite manquante. |

## E22 · Pragmatique et compréhension multilingue

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E22-01](../passe-3/E22.md) | Traduire une distinction absente de la source | interprete · compatible | Appui | terme | langue | Conserver les lectures perdues en traduction. |
| [E22-02](../passe-3/E22.md) | Conserver la source de savoir à travers la traduction | interprete · origine | Appui | fixe · terme · trace | langue | Préserver la source indirecte. |
| [E22-04](../passe-3/E22.md) | Concordance négative interlinguistique | interprete · non | Appui | terme | langue | Déterminer la portée de la négation logique. |
| [E22-05](../passe-3/E22.md) | Équivalence asymétrique de traduction | interprete · inclut | Appui | terme | langue | Comparer les implications dans les deux sens. |
| [E22-07](../passe-3/E22.md) | Alternance des langues et portée locale | interprete · filtre | Appui | terme | langue | Sélectionner les conventions locales par segment. |
| [E22-09](../passe-3/E22.md) | Engagement public et terrain commun | interprete · archive | Appui | terme · trace | langue | Accord explicite ou simple mention. |
| [E22-11](../passe-3/E22.md) | Raisonnement sur le choix des mots du locuteur | interprete · bayes | Appui | pli · terme | langue · mesure | Probabilités de choix des mots sous les intentions. |
| [E22-13](../passe-3/E22.md) | Question en discussion et focalisation | interprete · compatible | Appui | terme | langue | Déterminer les alternatives exclues sous focalisation. |

## E23 · Réseaux dynamiques et intelligence collective

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E23-01](../passe-3/E23.md) | Chemin respectant les dates | joint · ferme | Extension | fixe | — | Chemins dans le graphe étendu aux instants. |
| [E23-03](../passe-3/E23.md) | Connexité conjointe et propagation répétée | simule · preuve | Appui | liste · terme | axiomes | Propagation sous hypothèses de mémoire et répétition. |
| [E23-04](../passe-3/E23.md) | Consensus et quantité conservée | poids · preuve | Appui | pli · terme | axiomes · mesure | Préservation de la somme en plus de l’accord. |
| [E23-05](../passe-3/E23.md) | Polarisation par interaction sélective | image · calcule · borne | Appui | pli | axiomes · mesure | Actualiser le voisinage en fonction des valeurs. |
| [E23-07](../passe-3/E23.md) | Agrégation sous contrainte logique | poids · compatible | Appui | pli | mesure | Vérifier la cohérence après vote par proposition. |
| [E23-08](../passe-3/E23.md) | Cascade d’information et observation des actions | bayes · politique | Appui | liste · pli | mesure | Tester ce que l’action révèle du signal privé. |
| [E23-10](../passe-3/E23.md) | Seuil de diffusion et masse critique | sous · fixe · calcule | Appui | fixe · liste · pli | mesure | Minimiser les graines et itérer le seuil. |
| [E23-12](../passe-3/E23.md) | Valeur marginale d’une coalition | liste · contraste · poids | Appui | liste · pli | mesure | Contribution marginale sur les permutations. |

## E24 · Compositions de trois raisonnements ou davantage

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E24-01](../passe-3/E24.md) | Marginales → couplage → existence d’un monde | compatible · calcule | Appui | pli | mesure | Chercher un couplage global des lois marginales. |
| [E24-02](../passe-3/E24.md) | Indépendance → agrégation → prédiction | poids · contre | Appui | pli | mesure | Vérifier la factorisation jointe complète. |
| [E24-03](../passe-3/E24.md) | Sélection → agrégation → intervention | poids · cause | Appui | pli | loi · mesure | Comparer les strates à distribution de référence constante. |
| [E24-04](../passe-3/E24.md) | Prédiction → sélection adaptative → garantie | filtre · poids | Appui | pli | mesure | Recalculer la couverture sous sélection. |
| [E24-06](../passe-3/E24.md) | Probabilités → exécution conditionnelle → budget global | poids · borne | Appui | pli | axiomes · mesure | Composer les garanties conditionnelles sur les préfixes. |

## E25 · Invention autonome de nouvelles formes de raisonnement

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E25-01](../passe-3/E25.md) | Diagnostiquer l’insuffisance du calcul disponible | engendre · moins | Extension | fixe · liste · terme | — | Fermeture de l’espace expressif puis différence avec la cible. |
| [E25-02](../passe-3/E25.md) | Inventer un opérateur en fonction d’un contrat | liste · compatible | Extension | liste | — | Filtrer les tables par un contrat algébrique. |
| [E25-03](../passe-3/E25.md) | Extraire un calcul relationnel depuis des témoins | joint · existe | Relation | — | — | Éliminer les objets intermédiaires des triplets étiquetés. |
| [E25-04](../passe-3/E25.md) | Inventer une distinction qui répare une composition | liste · quotient · ordre · contre | Extension | liste | — | Énumérer les partitions avant de retenir la moins fine admissible. |
| [E25-05](../passe-3/E25.md) | Choisir entre puissance expressive et coût de preuve | engendre · optimise | Appui | fixe · liste · pli · terme | mesure | Mesurer coût des définitions et portée des conclusions. |
| [E25-06](../passe-3/E25.md) | Distinguer admissibilité et dérivabilité | substitue · preuve | Appui | terme | axiomes | Distinguer admissibilité vacante et dérivation. |
| [E25-08](../passe-3/E25.md) | Inventer les conditions latérales d’une règle | invente · injectif · contre | Extension | liste · terme | — | Chercher la garde exacte et changer de domaine d’essai. |
| [E25-09](../passe-3/E25.md) | Préserver les preuves lors d’un changement de calcul | substitue · preuve | Appui | terme | axiomes | Expansion terminante de toute preuve utilisant l’abréviation. |
| [E25-10](../passe-3/E25.md) | Évaluer la complétude relative d’une bibliothèque | engendre · inclut | Extension | fixe · liste · terme | — | Comparer les fermetures finies à toutes les tables de l’arité choisie. |

## E26 · Les 35 croisements de trois champs

| Repère | Question | Sous-calculs | Portée | Extensions | Apports | Condition ou sortie à contrôler |
|---|---|---|---|---|---|---|
| [E26-03](../passe-3/E26.md) | GSD · Rencontres stochastiques sur un espace partagé | compatible · optimise · poids | Appui | pli | mesure | Extrêmes sur les couplages compatibles. |
| [E26-07](../passe-3/E26.md) | GMD · Reconstitution de repères modulo symétrie | quotient · compatible · calcule | Appui | pli | mesure | Choisir des relèvements compatibles sur le cycle. |
| [E26-18](../passe-3/E26.md) | SMX · Échanger arrêt aléatoire et espérance | poids · borne · preuve | Appui | pli · terme | axiomes · mesure | Contrôler les contributions rares avant un passage à la limite. |
| [E26-31](../passe-3/E26.md) | MXI · Composer des extensions conservatrices | substitue · compatible · preuve | Appui | terme | axiomes | Renommage des symboles auxiliaires et extension simultanée. |
