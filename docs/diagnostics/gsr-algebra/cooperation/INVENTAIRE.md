# Inventaire du raisonnement symbolique après C5

**267 questions de capacité en 28 familles de travail.** Elles recouvrent des opérations, des connaissances, des modes de contrôle et des moyens d’évaluation. Une même opération peut servir plusieurs questions. Cette décomposition vise un agent autonome découvrant des jeux inconnus. Elle reste ouverte aux mécanismes qui n’ont pas encore été envisagés. Les [28 cohérences attendues](../causal-01/COHERENCES.md) constituent un catalogue différent. Le nombre identique est une coïncidence.

> **Le manque le plus prometteur est la mémoire de ce qui a aidé à raisonner, dans quelles circonstances et à quel coût.** Voir [le protocole de comparaison et de réutilisation entre jeux](ANALOGIE.md). Les familles O, AA et AB séparent la mise en correspondance, la mémoire de cas et la mémoire des méthodes.

## Comment lire le relevé

État de référence [C5, a4f6dbc3c](https://github.com/yannick-fontan-1981/sra-playground/tree/a4f6dbc3c). Les liens indiquent des points d’appui précis. La dernière colonne propose une **épreuve discriminante à exiger**. Sa réussite n’est pas présumée. Audit de cadrage, sans qualification exhaustive des fonctions des 1 071 fichiers directement sous `src/sic`.

- **Appui** · 71 questions renvoient à une opération existante, parfois très spécialisée. Exemple, relier des faits ne suffit pas à prouver un théorème quelconque.
- **Labo** · 18 questions renvoient à un module de l’algèbre sans chemin statique depuis le moteur natif dans cette révision. D’autres implémentations locales peuvent servir en partie.
- **Contrôle** · 3 questions renvoient à un outil de diagnostic extérieur à la décision. Le moteur ne sait pas forcément conduire cet audit lui-même.
- **À vérifier** · 156 questions dont l’autonomie générale reste à établir. Ce nombre inclut des capacités partielles ou dispersées. Il ne mesure pas le nombre de fonctions absentes.
- **Extension** · 19 questions conditionnelles. Par exemple, une théorie des croyances d’un adversaire exige un univers où un autre décideur dispose d’informations propres.

Il serait trompeur de transformer ces nombres en pourcentage d’intelligence ou en liste de 267 chantiers à développer. Pour les preuves de performance, consulter le [pilotage](../PILOTAGE.md) et les résultats [C0 et C1](C0-C1.md), [C2](C2.md), [C3](C3.md), [C4](C4.md) et [C5](C5.md). Une victoire du système valide une composition. Attribuer le gain à une capacité nécessite un témoin.

## Ce que le moteur peut atteindre

Mesure reproduite avec `node docs/diagnostics/gsr-algebra/mesurer-imports.mjs a4f6dbc3c`. Le [script](../mesurer-imports.mjs) suit les imports depuis [V6](../../../../src/logos-engine/v6-native-runtime.ts) après effacement des types. **14 des 26 modules de l’algèbre** ont un chemin détecté. Un import ne prouve ni une exécution, ni une influence sur le choix, ni un transfert.

- 8 directs · `alternatives`, `causal-contribution`, `experiment`, `goal-continuations`, `hidden-states`, `regression`, `relational-concept`, `transitions`.
- 6 indirects · `coherence-operations`, `conditions`, `contrasts`, `episodes`, `relations`, `terms`.
- 12 sans chemin identifié · `applicability`, `contact-fields`, `context`, `contingent`, `discovery`, `event-clocks`, `exceptions`, `grid-permanence`, `grid-tracking`, `point-procedures`, `procedures`, `transition`.

## Où investir d’abord

| Symptôme | Question prioritaire | Test décisif |
|---|---|---|
| SS12 L5 rejette trois objets de deux motifs | B, N, V · faut-il diviser une catégorie ou changer de modèle ? | Garder les deux lectures et prédire un effet de contact différent avant d’agir. Les deux décodages de laboratoire ne suffisent pas au transfert. |
| Une même image donne deux suites | I, K, L · mémoire cachée, temporisation ou hasard ? | Faire varier uniquement l’histoire préalable et tenter une prédiction inédite. |
| DIMS L1 exige une matière relative à l’acteur | A, J, O · peut-on retrouver la relation sans schéma dédié ? | Cacher toute expérience DIMS et mesurer si un autre jeu inspire un test qui révèle la dépendance. C5 seul n’établit pas cette découverte. |
| Une hypothèse tombe et le reste du plan disparaît | F, V · quelles preuves dépendent réellement de cette hypothèse ? | Supprimer une justification en conservant une conclusion qui en a une seconde. |
| Le plan augmente un indicateur sans crédit | P, T · que mesure réellement le but ? | Fabriquer deux plans optimisant le même indicateur avec des conséquences finales différentes. |
| Les actions se répètent sans information nouvelle | D, W, AB · quelle méthode employer maintenant ? | Opposer au même budget le choix courant, une autre méthode et un rappel hors jeu. |
| Le système conclut trop tôt que c’est impossible | Q, R, S, X · impossibilité ou coupure ? | Produire un conflit démontré ou marquer la recherche inachevée. |
| Le modèle est plausible mais la partie est perdue | W, X · à quel endroit la décision aurait-elle pu changer ? | Rejouer le premier préfixe litigieux avec une seule substitution contrôlée. |

## Contrat de coopération proposé

1. Une observation produit des faits datés, avec entité, domaine, provenance et visibilité. Une absence de mesure garde le statut inconnu.
2. Une hypothèse déclare ses prémisses, sa portée, ses prédictions et le retour qui la fragiliserait. Les simulations, souvenirs et observations ont des origines distinctes.
3. Un objectif déclare son critère de réussite, son horizon et ce qui doit rester vrai. Les cohérences suscitent des questions. Le crédit officiel tranche.
4. Une proposition d’action explicite les mondes couverts, son coût, ses préconditions, sa réversibilité, les effets prévus et les autres hypothèses qu’elle départage.
5. L’arbitre conserve une option sans rappel, compare les plans au même budget et consigne les raisons d’abstention. Un seul canal envoie l’action. Chaque lecteur peut critiquer le retour.
6. Après un écart, recalculer les conclusions dépendantes. Les deux preuves A et B d’une même conclusion se combinent par OU, leurs prémisses internes par ET. Une copie d’un même reçu ne vaut pas deux observations indépendantes.
7. La mémoire conserve les succès, échecs, surprises et coûts. Le jeu ne peut autoriser lui-même l’usage de son historique lors d’une évaluation à froid.

**Exemple d’appariement.** Avec trois acteurs et trois cibles, l’égalité des effectifs propose une hypothèse. On construit les couples compatibles et on vérifie si un couplage de taille trois existe. Ensuite, vérifier qu’un trajet commun respecte les blocages et la chronologie. Enfin, une permutation des acteurs peut départager « remplir les trois cibles » et « affecter le bon acteur à chacune ». Les quatre verdicts sont différents.

## Sommaire des épreuves

[A · Langage et représentation](#famille-a) — [B · Perception symbolique et segmentation](#famille-b) — [C · Identité et permanence](#famille-c) — [D · Mémoire, attention et récupération](#famille-d) — [E · Déduction et calcul logique](#famille-e) — [F · Révision des croyances et justification](#famille-f) — [G · Ensembles, nombres et structures](#famille-g) — [H · Espace, topologie et symétries](#famille-h) — [I · Temps et dynamique des événements](#famille-i) — [J · Causalité et physique qualitative](#famille-j) — [K · Incertitude et états invisibles](#famille-k) — [L · Abduction, explication et diagnostic](#famille-l) — [M · Induction et apprentissage de règles](#famille-m) — [N · Invention de concepts et de représentations](#famille-n) — [O · Analogie, transfert et généralisation](#famille-o) — [P · Découverte et formulation des objectifs](#famille-p) — [Q · Contraintes et résolution combinatoire](#famille-q) — [R · Planification et allocation de ressources](#famille-r) — [S · Simulation, recherche et contrôle d’exécution](#famille-s) — [T · Expérimentation autonome et information](#famille-t) — [U · Procédures, programmes et composition](#famille-u) — [V · Réorganisation du modèle du monde](#famille-v) — [W · Métacognition et coopération](#famille-w) — [X · Vérification, explication et mesure](#famille-x) — [Y · Autres agents, intentions et connaissances](#famille-y) — [Z · Extensions selon les univers visés](#famille-z) — [AA · Mémoire de cas entre jeux](#famille-aa) — [AB · Mémoire de l’utilité des méthodes](#famille-ab)

<a id="famille-a"></a>

### A · Langage et représentation

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| A01 | Symboles, constantes, variables et types | [Appui](../../../../src/sic/algebra/terms.ts) | Distinguer le nombre 2 du nom « 2 ». |
| A02 | Substitution et unification | [Appui](../../../../src/logos-engine/kernel.ts) | Refuser R(x,x) sur deux valeurs incompatibles. |
| A03 | Prédicats à plusieurs arguments | [Appui](../../../../src/sic/algebra/relations.ts) | Distinguer pousse(A,B) de pousse(B,A). |
| A04 | Rôles relatifs au contexte | [Appui](../../../../src/sic/context-board.ts) | La même matière change de fonction selon l’acteur. |
| A05 | Origine et portée d’une assertion | [Appui](../../../../src/sic/algebra/episodes.ts) | Ne pas fusionner deux épisodes à cause d’un même nom. |
| A06 | Objets, propriétés et événements réifiés | À vérifier | Prendre une action passée comme argument d’une règle. |
| A07 | Sous-types, héritage et exceptions de type | À vérifier | Un objet mobile peut aussi être un support. |
| A08 | Niveaux de description et unités | À vérifier | Relier pixel, case et pièce sans additionner leurs distances. |
| A09 | Représentations équivalentes | À vérifier | Identifier deux formules à renommage des variables près. |

<a id="famille-b"></a>

### B · Perception symbolique et segmentation

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| B01 | Décomposer la scène en composantes | [Appui](../../../../src/logos-engine/v6-native-observer.ts) | Séparer les régions malgré une permutation des couleurs. |
| B02 | Inférer la grille et les motifs | [Appui](../../../../src/sic/visible-motion-experiments.ts) | Lire la même grille à deux échelles. |
| B03 | Lire une légende et son domaine | [Appui](../../../../src/sic/context-board.ts) | Distinguer une vignette de la pièce qu’elle décrit. |
| B04 | Confronter deux indices | [Appui](../../../../src/sic/context-board.ts) | Retirer la légende puis contredire le voisinage. |
| B05 | Comparer bord, centre et parties | [Appui](../../../../src/sic/algebra/relational-concept.ts) | Isoler la partie stable malgré un changement du centre. |
| B06 | Segmentations concurrentes | À vérifier | Conserver la lecture « une barre » et « trois cases ». |
| B07 | Séparer interface, décor et entités actives | À vérifier | Altérer un compteur sans déplacer le monde. |
| B08 | Définir un nouveau capteur symbolique | À vérifier | Produire un prédicat de contact absent du vocabulaire. |
| B09 | Regrouper par mouvement commun | À vérifier | Réunir deux fragments qui se déplacent rigidement. |

<a id="famille-c"></a>

### C · Identité et permanence

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| C01 | Associer deux observations | [Labo](../../../../src/sic/algebra/grid-tracking.ts) | Faire traverser deux pièces indiscernables. |
| C02 | Occultation et réapparition | [Labo](../../../../src/sic/algebra/grid-permanence.ts) | Retrouver une pièce derrière un obstacle. |
| C03 | Transformation et saut discontinu | [Labo](../../../../src/sic/algebra/grid-permanence.ts) | Changer l’apparence puis téléporter la pièce. |
| C04 | Ambiguïté d’identité | [Labo](../../../../src/sic/algebra/grid-tracking.ts) | Refuser une attribution arbitraire si deux restent possibles. |
| C05 | Séparer instance et rôle | [Appui](../../../../src/sic/motion-transfer.ts) | Reconnaître un rôle sur un nouveau plateau. |
| C06 | Création, destruction, fusion et scission | À vérifier | Suivre la provenance des morceaux après division. |
| C07 | Identité de groupe et relation partie-tout | À vérifier | Modifier un membre sans perdre le groupe. |
| C08 | Persistance de propriétés cachées | À vérifier | Retrouver la charge interne après échange d’apparence. |

<a id="famille-d"></a>

### D · Mémoire, attention et récupération

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| D01 | Mémoire épisodique indexée | [Appui](../../../../src/sic/algebra/episodes.ts) | Retrouver un précédent sans interroger le futur. |
| D02 | Mémoire relationnelle | [Appui](../../../../src/sic/algebra/relations.ts) | Joindre objet, action et résultat sur le bon témoin. |
| D03 | Paires de traces contrastées | [Appui](../../../../src/sic/algebra/contrasts.ts) | Rapprocher deux essais qui ne diffèrent que sur un facteur. |
| D04 | Extraire une régularité de plusieurs épisodes | [Appui](../../../../src/sic/algebra/conditions.ts) | Prédire sur un épisode retiré de l’apprentissage. |
| D05 | Rappel sous conditions | [Appui](../../../../src/sic/motion-transfer.ts) | Empêcher un transfert quand les commandes changent. |
| D06 | Attention guidée par une question | À vérifier | Chercher les seuls événements précédant une ouverture. |
| D07 | Consolidation et compression | À vérifier | Réduire cent répétitions sans perdre l’unique exception. |
| D08 | Oubli sélectif et récupération | À vérifier | Réactiver une ancienne loi quand son contexte revient. |
| D09 | Révision rétrospective des traces | À vérifier | Reclasser des épisodes anciens après invention d’un concept. |
| D10 | Mémoire prospective | À vérifier | Déclencher une intention différée quand son prérequis apparaît. |

<a id="famille-e"></a>

### E · Déduction et calcul logique

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| E01 | Conjonction et jointure avec égalités | [Appui](../../../../src/sic/algebra/coherence-operations.ts) | Exiger un même acteur pour deux prémisses liées. |
| E02 | Disjonction des moyens, conjonction des besoins | [Appui](../../../../src/sic/algebra/regression.ts) | Choisir entre deux producteurs, satisfaire tous leurs besoins. |
| E03 | Variables partagées et témoins | [Appui](../../../../src/sic/algebra/terms.ts) | Conserver la liaison du témoin dans la conclusion. |
| E04 | Quantification universelle et existentielle | À vérifier | Distinguer un bouton pour tous de chaque porte ayant son bouton. |
| E05 | Négation explicite et monde ouvert | À vérifier | Une case masquée ne prouve pas son inoccupation. |
| E06 | Implication, équivalence et nécessité | À vérifier | Ne pas déduire une cause unique de son effet. |
| E07 | Chaînage avant jusqu’au point fixe | À vérifier | Déduire toutes les conséquences d’une chaîne cyclique finie. |
| E08 | Résolution, réfutation et preuve par cas | À vérifier | Dériver un résultat commun à deux branches exhaustives. |
| E09 | Règles récursives et négation stratifiée | À vérifier | Calculer le transitif avant le complément. |
| E10 | Preuve inductive ou par invariant | À vérifier | Justifier une propriété pour toute longueur de boucle. |
| E11 | Raisonnement équationnel et congruence | À vérifier | Remplacer un terme par un égal dans les seuls contextes licites. |
| E12 | Raisonnement hypothétique et décharge | À vérifier | Supposer une porte ouverte dans une branche sans contaminer les autres. |

<a id="famille-f"></a>

### F · Révision des croyances et justification

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| F01 | Provenance des faits | [Appui](../../../../src/sic/algebra/relations.ts) | Retrouver les observations sources d’une jointure. |
| F02 | Réfuter une explication par son retour | [Appui](../../../../src/sic/algebra/alternatives.ts) | Conserver celle qui ne s’était pas prononcée. |
| F03 | Révision limitée à un sujet et un épisode | [Appui](../../../../src/sic/algebra/hidden-states.ts) | Ignorer le retour d’un autre objet. |
| F04 | Défaut avec exception apprise | [Labo](../../../../src/sic/algebra/exceptions.ts) | N’appliquer une procédure de secours que sous condition. |
| F05 | Justifications multiples et rétraction sélective | À vérifier | Retirer une prémisse tout en gardant une conclusion soutenue ailleurs. |
| F06 | Ensembles minimaux incompatibles | À vérifier | Isoler le plus petit conflit entre règles et observations. |
| F07 | Raisonnement non monotone et priorités | À vérifier | Une information spécifique doit pouvoir annuler un défaut. |
| F08 | Paraconsistance locale | À vérifier | Un conflit sur la porte ne doit rien prouver sur la caisse. |
| F09 | Révision minimale et retour à une ancienne théorie | À vérifier | Annuler une correction dont la preuve a été invalidée. |

<a id="famille-g"></a>

### G · Ensembles, nombres et structures

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| G01 | Comptage, ordre et extrema | [Appui](../../../../src/logos-engine/kernel.ts) | Conserver les ex æquo pertinents. |
| G02 | Sélection, projection et regroupement | [Appui](../../../../src/sic/algebra/relations.ts) | Grouper les cibles par compatibilité. |
| G03 | Différence et intersection de descriptions | [Appui](../../../../src/logos-engine/kernel.ts) | Extraire ce qui a changé et ce qui persiste. |
| G04 | Ensembles, multisets et multiplicité | À vérifier | Distinguer deux exemplaires identiques d’un seul. |
| G05 | Arithmétique entière, rationnelle et intervalles | À vérifier | Retrouver un coût unitaire depuis plusieurs totaux. |
| G06 | Congruences, parité et périodicité | À vérifier | Exclure une configuration de parité inaccessible. |
| G07 | Algèbre linéaire et corps finis | À vérifier | Résoudre un réseau de boutons à bascules couplées. |
| G08 | Conservation, bornes et monotonie | À vérifier | Prouver qu’il manque une ressource avant de chercher. |
| G09 | Suites, récurrences et fonctions par morceaux | À vérifier | Prédire un compteur qui sature puis repart à zéro. |
| G10 | Calcul combinatoire et dénombrement | À vérifier | Compter les affectations possibles après une exclusion. |

<a id="famille-h"></a>

### H · Espace, topologie et symétries

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| H01 | Voisinage, alignement et connexité | [Appui](../../../../src/logos-engine/v6-native-observer.ts) | Distinguer contact par côté et contact par coin. |
| H02 | Passage critique et composantes | [Appui](../../../../src/sic/motion-subjects.ts) | Trouver la case unique qui reconnecte un but. |
| H03 | Chemins avec obstacles mobiles | [Appui](../../../../src/sic/observed-relay-plan.ts) | Réévaluer le chemin après une poussée. |
| H04 | Orientation et réflexion | [Appui](../../../../src/sic/visible-reflection.ts) | Prévoir la sortie après réflexion. |
| H05 | Contacts et positions relatives | [Labo](../../../../src/sic/algebra/contact-fields.ts) | Décrire une interaction après translation de la scène. |
| H06 | Repères locaux et changement de référentiel | À vérifier | Raisonner du point de vue d’un acteur tourné. |
| H07 | Inclusion, chevauchement et frontières | À vérifier | Déterminer si une région enferme réellement une autre. |
| H08 | Action de groupe et réduction par symétrie | À vérifier | Explorer une seule branche pour des états prouvés équivalents. |
| H09 | Isomorphisme et motifs de graphes | À vérifier | Reconnaître le même réseau sous permutation de ses nœuds. |
| H10 | Géométrie métrique et visibilité | À vérifier | Tenir compte d’une ligne de vue obstruée. |
| H11 | Réduction d’un problème à un autre | À vérifier | Traduire une traversée en problème de coupe et revérifier le résultat. |

<a id="famille-i"></a>

### I · Temps et dynamique des événements

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| I01 | Ordre et antériorité | [Appui](../../../../src/sic/algebra/episodes.ts) | Retrouver le dernier contact précédent une ouverture. |
| I02 | Contexte temporel construit | [Labo](../../../../src/sic/algebra/context.ts) | Distinguer « déjà touché » de « vient de toucher ». |
| I03 | Estimation de phase et période | [Labo](../../../../src/sic/algebra/event-clocks.ts) | Prédire une impulsion sans la confondre avec un geste. |
| I04 | Durées et intervalles qualitatifs | À vérifier | Distinguer avant, pendant, chevauchement et simultanéité. |
| I05 | Effets différés et attribution temporelle | À vérifier | Rattacher une récompense tardive à une action antérieure. |
| I06 | Horloges multiples et synchronisation | À vérifier | Atteindre une fenêtre commune à deux compteurs. |
| I07 | Ordre partiel et indépendance d’événements | À vérifier | Permuter deux actions sans effet croisé. |
| I08 | Automates et mémoire minimale du passé | À vérifier | Séparer deux images identiques aux futurs différents. |
| I09 | Sémantique temporelle des buts | À vérifier | Distinguer « un jour », « toujours » et « jusqu’à ». |

<a id="famille-j"></a>

### J · Causalité et physique qualitative

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| J01 | Contribution à un critère observé | [Appui](../../../../src/sic/algebra/causal-contribution.ts) | Comparer deux suites depuis un même état et un même budget. |
| J02 | Préconditions, effets et préservation | [Appui](../../../../src/sic/algebra/transitions.ts) | Détecter un effet distant malgré un déplacement conforme. |
| J03 | Effets dépendants du rôle | [Appui](../../../../src/sic/context-board.ts) | Prévoir que pousser une pièce change le chemin d’un autre. |
| J04 | Causes concurrentes d’un changement | [Appui](../../../../src/sic/algebra/alternatives.ts) | Distinguer déclenchement local et effet indirect. |
| J05 | Causalité structurelle et intervention | À vérifier | Distinguer agir sur la cause et observer sa présence. |
| J06 | Contrefactuel individuel | À vérifier | Changer une commande en maintenant le même état caché initial. |
| J07 | Causes conjointes et causes redondantes | À vérifier | Isoler les cas où deux boutons sont nécessaires ou substituables. |
| J08 | Inertie et effets indirects en cascade | À vérifier | Fermer une vanne, propager les effets et conserver le reste. |
| J09 | Dynamique autonome, équilibre et saturation | À vérifier | Prédire ce qui évoluera sans intervention. |
| J10 | Lois quantitatives et dépendances qualitatives | À vérifier | Identifier le signe d’une variation avant de connaître son amplitude. |
| J11 | Séparer action, attente et réaction du monde | À vérifier | Différencier un objet autonome d’une conséquence de commande. |

<a id="famille-k"></a>

### K · Incertitude et états invisibles

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| K01 | Ensemble de mondes compatibles | [Appui](../../../../src/sic/algebra/hidden-states.ts) | Garder deux passés expliquant la même scène. |
| K02 | Prévision manquante | [Appui](../../../../src/sic/algebra/alternatives.ts) | Ne pas confondre inconnue et prédiction fausse. |
| K03 | Action commune à plusieurs mondes | [Appui](../../../../src/sic/motion-beliefs.ts) | Avancer sans connaître exactement la loi. |
| K04 | Décision conditionnelle au résultat | [Appui](../../../../src/sic/algebra/experiment.ts) | Changer de plan selon l’observation obtenue. |
| K05 | Modèle de bruit et d’erreur de lecture | À vérifier | Ne pas abandonner une loi sur un pixel instable. |
| K06 | Probabilités et mise à jour bayésienne | À vérifier | Réviser les poids avec des vraisemblances explicites. |
| K07 | Incertitude imprécise et décision robuste | À vérifier | Choisir avec des bornes de risque sans prior arbitraire. |
| K08 | Identifiabilité et équivalence observationnelle | À vérifier | Prouver que deux explications sont indiscernables avec les capteurs actuels. |
| K09 | Monde hors modèle | À vérifier | Autoriser une cause absente de toutes les hypothèses courantes. |

<a id="famille-l"></a>

### L · Abduction, explication et diagnostic

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| L01 | Comparer des explications proposées | [Appui](../../../../src/sic/algebra/alternatives.ts) | Écarter une hypothèse incompatible avec un effet mesuré. |
| L02 | Réexaminer une hypothèse après blocage | [Appui](../../../../src/sic/motion-review.ts) | Changer l’interprétation d’un rôle et débloquer le trajet. |
| L03 | Abduction de prémisses manquantes | À vérifier | Expliquer une ouverture par une commande cachée plausible. |
| L04 | Génération de causes latentes | À vérifier | Postuler un indicateur invisible après répétition d’un conflit. |
| L05 | Diagnostic par ensembles minimaux de défauts | À vérifier | Expliquer trois anomalies par la même hypothèse défaillante. |
| L06 | Explication contrastive | À vérifier | Expliquer pourquoi B échoue alors que A réussit. |
| L07 | Parcimonie et longueur de description | À vérifier | Préférer une règle compacte à une liste de cas à prédiction égale. |
| L08 | Prédictions nouvelles d’une explication | À vérifier | Refuser une explication qui ne fait que renommer le résultat. |

<a id="famille-m"></a>

### M · Induction et apprentissage de règles

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| M01 | Déterminants et conditions suffisantes observées | [Appui](../../../../src/sic/algebra/conditions.ts) | Écarter un candidat contredit dans les exemples. |
| M02 | Exemples positifs et contre-exemples | [Appui](../../../../src/sic/algebra/contrasts.ts) | Faire varier seulement une caractéristique. |
| M03 | Découverte expérimentale de lois | [Labo](../../../../src/sic/algebra/discovery.ts) | Prospecter une condition qui sépare les résultats. |
| M04 | Domaine de validité | [Labo](../../../../src/sic/algebra/applicability.ts) | S’abstenir hors des entrées déjà justifiées. |
| M05 | Exceptions et sélection de procédures | [Labo](../../../../src/sic/algebra/exceptions.ts) | Distinguer une exception stable d’une erreur isolée. |
| M06 | Anti-unification et généralisation structurelle | À vérifier | Remplacer deux noms concrets par la même variable de rôle. |
| M07 | Induction logique relationnelle récursive | À vérifier | Apprendre « accessible » à partir de liens élémentaires. |
| M08 | Apprentissage incrémental et dérive de loi | À vérifier | Détecter le changement de règle en cours de partie. |
| M09 | Apprentissage à partir d’une démonstration expliquée | À vérifier | Extraire l’invariant utile d’un exemple unique. |
| M10 | Apprentissage de modèles d’action | À vérifier | Identifier séparément les préconditions et les effets conditionnels. |

<a id="famille-n"></a>

### N · Invention de concepts et de représentations

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| N01 | Inventer un critère entre parties | [Appui](../../../../src/sic/algebra/relational-concept.ts) | Prédire une propriété sur des objets d’apparence inédite. |
| N02 | Construire une propriété historique | [Labo](../../../../src/sic/algebra/context.ts) | Former « dernier support visité » à partir des événements. |
| N03 | Conjonction, abstraction et prédicat intermédiaire | À vérifier | Nommer une condition réutilisée dans plusieurs lois. |
| N04 | Division et fusion de catégories | À vérifier | Séparer trois objets en deux rôles puis vérifier la partition. |
| N05 | Catégorie fonctionnelle indépendante de la forme | À vérifier | Reconnaître une clé par son effet malgré un nouveau dessin. |
| N06 | Invention d’une relation de dépendance | À vérifier | Découvrir que le sol de B est une charge pour A sans schéma fourni. |
| N07 | Invention d’une variable d’état ou d’un compteur | À vérifier | Créer une mémoire cachée qui améliore une prévision future. |
| N08 | Abstraction par équivalence de comportement | À vérifier | Fusionner des états seulement si leurs futurs pertinents concordent. |
| N09 | Changement de langage de description | À vérifier | Passer d’une grille à un réseau de relations pour simplifier une loi. |

<a id="famille-o"></a>

### O · Analogie, transfert et généralisation

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| O01 | Rejouer une relation sur de nouveaux sites | [Appui](../../../../src/sic/coherence-transfer.ts) | Retrouver la relation après renommage des objets. |
| O02 | Rappel d’un rôle fonctionnel | [Appui](../../../../src/sic/functional-memory.ts) | Réaligner une commande sur la situation observée. |
| O03 | Réinstancier un rôle connu | [Appui](../../../../src/sic/motion-transfer.ts) | Reconnaître une nouvelle instance avec des preuves locales. |
| O04 | Transmettre une commande sous conditions | [Appui](../../../../src/sic/context-route.ts) | Vérifier la nouvelle prédiction avant de poursuivre la série. |
| O05 | Aligner des structures de tailles différentes | À vérifier | Ignorer un acteur supplémentaire si sa présence ne change pas la loi. |
| O06 | Analogie de structures relationnelles | À vérifier | Associer une vanne à une clé par fonction et non par couleur. |
| O07 | Transfert intermodal | À vérifier | Retrouver une même dépendance sur une grille et dans des symboles. |
| O08 | Adaptation d’un cas mémorisé | À vérifier | Modifier un trajet ancien pour contourner un nouvel obstacle. |
| O09 | Détection du transfert négatif | À vérifier | Retirer un acquis nuisible sans effacer le reste. |
| O10 | Généralisation systématique | À vérifier | Réussir une combinaison de rôles jamais rencontrée ensemble. |

<a id="famille-p"></a>

### P · Découverte et formulation des objectifs

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| P01 | Déclencher une cohérence sur des faits reliés | [Appui](../../../../src/sic/algebra/coherence-operations.ts) | Conserver les témoins d’un appariement possible. |
| P02 | Composer un objectif et sa mesure | [Appui](../../../../src/sic/algebra/causal-contribution.ts) | Vérifier simultanément les critères du même but. |
| P03 | Créer des sous-buts nécessaires | [Appui](../../../../src/sic/algebra/regression.ts) | Chercher le producteur d’une précondition manquante. |
| P04 | Préserver une continuation après une action | [Appui](../../../../src/sic/algebra/goal-continuations.ts) | Rejeter une amélioration qui condamne la suite. |
| P05 | Inférer la règle de victoire parmi plusieurs | À vérifier | Permuter les acteurs pour départager occupation et affectation. |
| P06 | Apprendre depuis des quasi-succès | À vérifier | Identifier le seul critère qui manquait au dernier essai. |
| P07 | Contraintes dures, objectifs souples et priorités | À vérifier | Préférer la victoire à un meilleur score intermédiaire. |
| P08 | Objectifs de maintien, d’évitement et de connaissance | À vérifier | Garder une porte ouverte jusqu’à la traversée. |
| P09 | Détecter un objectif de substitution trompeur | À vérifier | Une jauge augmente sans crédit officiel. |

<a id="famille-q"></a>

### Q · Contraintes et résolution combinatoire

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| Q01 | Unifier des valeurs liées | [Appui](../../../../src/sic/algebra/coherence-operations.ts) | Écarter un appariement aux références incompatibles. |
| Q02 | Affecter des acteurs à des cibles | [Appui](../../../../src/sic/observed-actor-composition.ts) | Explorer une autre permutation lorsque la première bloque. |
| Q03 | Affecter des symboles sous règles | [Appui](../../../../src/sic/rule-synthesis.ts) | Tester plusieurs substitutions sur les mêmes exemples. |
| Q04 | Domaines et propagation de contraintes | À vérifier | Réduire les choix avant d’énumérer les solutions. |
| Q05 | Contraintes globales et couplage maximal | À vérifier | Détecter trois acteurs limités aux mêmes deux buts. |
| Q06 | Satisfaction booléenne et apprentissage de conflits | À vérifier | Mémoriser une combinaison impossible sans interdire ses sous-ensembles. |
| Q07 | Théories combinées et contraintes numériques | À vérifier | Résoudre ensemble identité, ordre et coût entier. |
| Q08 | Optimisation discrète et flot à coût minimum | À vérifier | Trouver une affectation globale sous capacité. |
| Q09 | Noyau insatisfaisable et relaxation minimale | À vérifier | Identifier quelle obligation rend un plan impossible. |

<a id="famille-r"></a>

### R · Planification et allocation de ressources

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| R01 | Régression de buts positifs | [Appui](../../../../src/sic/algebra/regression.ts) | Garder les besoins non produits et vérifier les suppressions. |
| R02 | Recherche avant sur transitions | [Appui](../../../../src/sic/observed-relay-plan.ts) | Atteindre une pose sans violer la capacité. |
| R03 | Coordination entre acteurs dépendants | [Appui](../../../../src/sic/context-board.ts) | Préparer le trajet de B avant l’arrivée de A. |
| R04 | Arbre de plans conditionnels | [Labo](../../../../src/sic/algebra/contingent.ts) | Trouver une branche viable pour chaque réponse admise. |
| R05 | Planification hiérarchique et décomposition | À vérifier | Décomposer « traverser » différemment selon le terrain. |
| R06 | Planification partiellement ordonnée | À vérifier | Résoudre une menace entre deux sous-plans. |
| R07 | Planification temporelle et ordonnancement | À vérifier | Coordonner durée, fenêtre et ressource exclusive. |
| R08 | Réparation locale et reprise incrémentale | À vérifier | Conserver un préfixe valide après un obstacle inattendu. |
| R09 | Plan robuste, politique cyclique ou sous risque | À vérifier | Distinguer garantie finie et réussite sous répétition équitable. |
| R10 | Reconnaissance des impasses et irréversibilité | À vérifier | Éviter une poussée qui condamne le dernier accès. |

<a id="famille-s"></a>

### S · Simulation, recherche et contrôle d’exécution

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| S01 | Composer plusieurs effets | [Appui](../../../../src/sic/algebra/transitions.ts) | Comparer l’état final aux contraintes intermédiaires. |
| S02 | Valider chaque prédiction réelle | [Appui](../../../../src/sic/context-route.ts) | Interrompre une série dès que le marqueur dévie. |
| S03 | Exploration bornée de trajectoires | [Appui](../../../../src/sic/observed-relay-plan.ts) | Rendre le budget consommé et distinguer l’arrêt de l’échec. |
| S04 | Changer le budget d’une recherche bloquée | [Appui](../../../../src/sic/motion-review.ts) | Comparer recherche courte et réexamen sur la même scène. |
| S05 | Heuristiques admissibles et bornes | À vérifier | Justifier la qualité d’un chemin en le comparant à une borne. |
| S06 | Dominance et table de transpositions | À vérifier | Ne pas fusionner deux états visuels aux mémoires cachées différentes. |
| S07 | Simulation abstraite puis raffinement | À vérifier | Vérifier concrètement un plan abstrait et corriger le fragment impossible. |
| S08 | Planification continue et horizon glissant | À vérifier | Réviser la trajectoire pendant l’évolution autonome du monde. |
| S09 | Recherche bidirectionnelle ou réutilisation de frontière | À vérifier | Repartir des états déjà explorés après interruption. |
| S10 | Recherche locale et retour sur erreur | À vérifier | Sortir d’un optimum local par un détour mesuré. |
| S11 | Stratégie de recherche en temps limité | À vérifier | Conserver un plan faisable pendant la recherche d’un meilleur. |

<a id="famille-t"></a>

### T · Expérimentation autonome et information

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| T01 | Expérience qui change la décision | [Appui](../../../../src/sic/algebra/experiment.ts) | Écarter un test coûteux si tous les résultats mènent au même geste. |
| T02 | Valeur de l’information | [Appui](../../../../src/sic/inner-voice-information.ts) | Inclure la préparation, le retour et le coût pour finir. |
| T03 | Essai différentiel | [Appui](../../../../src/sic/algebra/contrasts.ts) | Isoler un facteur sans modifier les autres. |
| T04 | Enquête à plusieurs étapes | [Labo](../../../../src/sic/algebra/contingent.ts) | Faire un premier geste qui rend le test suivant possible. |
| T05 | Conception active d’un capteur | À vérifier | Changer le point de vue pour lever une occultation. |
| T06 | Choix minimax d’une expérience | À vérifier | Réduire le pire ensemble résiduel d’hypothèses. |
| T07 | Plan factoriel et effets d’interaction | À vérifier | Distinguer deux causes substituables de deux causes conjointes. |
| T08 | Répétition avec bruit et arrêt statistique | À vérifier | Éviter de valider une cause fortuite. |
| T09 | Expérience sûre sous budget irréversible | À vérifier | Renoncer à une mesure informative qui empêcherait toute victoire. |

<a id="famille-u"></a>

### U · Procédures, programmes et composition

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| U01 | Prévoir et exécuter une procédure apprise | [Labo](../../../../src/sic/algebra/procedures.ts) | Vérifier l’effet à chaque étape. |
| U02 | Découvrir les arguments d’une opération | [Labo](../../../../src/sic/algebra/point-procedures.ts) | Réappliquer un changement à une position inédite. |
| U03 | Préconditions et applicabilité | [Labo](../../../../src/sic/algebra/applicability.ts) | Refuser un appel quand un argument requis manque. |
| U04 | Concurrence entre procédures | [Labo](../../../../src/sic/algebra/exceptions.ts) | Choisir selon une condition distinctive observée. |
| U05 | Synthèse de programmes depuis des exemples | À vérifier | Distinguer deux programmes par un nouvel exemple choisi. |
| U06 | Boucles, branchements et conditions d’arrêt | À vérifier | S’arrêter au premier contact quel que soit le nombre de cases. |
| U07 | Macros hiérarchiques avec effets garantis | À vérifier | Composer ouvrir, franchir et refermer sans dépendance cachée. |
| U08 | Synthèse guidée par contre-exemples | À vérifier | Réparer le programme en conservant les cas précédemment réussis. |
| U09 | Réécriture équationnelle et formes normales | À vérifier | Simplifier une suite seulement si les effets observables concordent. |

<a id="famille-v"></a>

### V · Réorganisation du modèle du monde

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| V01 | Réouvrir une lecture après une impasse | [Appui](../../../../src/sic/motion-review.ts) | Remettre en cause un rôle précédemment retenu. |
| V02 | Comparer plusieurs modèles sur le même retour | [Appui](../../../../src/sic/algebra/alternatives.ts) | Distinguer le rejet d’une prédiction et le rejet d’une famille. |
| V03 | Réviser la structure causale | À vérifier | Remplacer un lien direct par un mécanisme intermédiaire mesurable. |
| V04 | Choisir entre changement de loi et état invisible | À vérifier | Rechercher une expérience séparant ces explications. |
| V05 | Versions, migration et retour arrière | À vérifier | Rejouer les anciens faits dans un nouveau vocabulaire puis restaurer. |
| V06 | Sous-modèles locaux et traduction | À vérifier | Combiner un modèle spatial et un circuit logique partageant un objet. |
| V07 | Détecter que toute la famille est fausse | À vérifier | Ouvrir un nouveau modèle au lieu de conserver le moins mauvais. |
| V08 | Choisir la granularité utile | À vérifier | Raffiner les détails seulement là où une prévision échoue. |

<a id="famille-w"></a>

### W · Métacognition et coopération

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| W01 | Comparer deux budgets de réflexion | [Appui](../../../../src/sic/inner-voice-information.ts) | Préférer un calcul plus court si la décision est inchangée. |
| W02 | Arbitrer entre approfondir et agir | [Appui](../../../../src/sic/motion-review.ts) | Préserver assez de gestes pour conclure après le test. |
| W03 | Localiser automatiquement la première rupture | À vérifier | Séparer fait manquant, loi fausse, but erroné et budget épuisé. |
| W04 | Auto-évaluation et calibration | À vérifier | Comparer les taux de succès annoncés aux fréquences mesurées. |
| W05 | Routage des questions entre capacités | À vérifier | Une erreur de pose doit solliciter le suivi avant la planification. |
| W06 | Détection des raisonnements circulaires | À vérifier | Ne pas utiliser comme preuve un résultat issu de sa propre hypothèse. |
| W07 | Indépendance des preuves | [Appui](../../../../src/sic/algebra/contrasts.ts) | Ne pas compter deux copies d’une observation comme deux confirmations. |
| W08 | Apprentissage du choix de stratégie | À vérifier | Transférer un choix de méthode à une famille tenue à part. |
| W09 | Gestion des coûts et famine des sous-problèmes | À vérifier | Assurer qu’une hypothèse minoritaire mais décisive reste examinable. |

<a id="famille-x"></a>

### X · Vérification, explication et mesure

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| X01 | Vérification en ligne | [Appui](../../../../src/sic/context-route.ts) | Un retour discordant doit invalider la prochaine commande prévue. |
| X02 | Rejeu extérieur à la décision | [Contrôle](../../../../scripts/sic-context-roles-continuity.mjs) | Obtenir le changement de niveau sur une autre palette. |
| X03 | Retraits simples et croisés hors ligne | [Contrôle](../../../../docs/diagnostics/gsr-algebra/cooperation/observe-c5.mjs) | Distinguer gain en commandes et gain en niveaux. |
| X04 | Non-régression et contrôle des préfixes | [Contrôle](../../../../docs/diagnostics/gsr-algebra/cooperation/compare-history.mjs) | Retrouver les mêmes actions et paramètres sur les acquis. |
| X05 | Explication fidèle et certificat de décision | À vérifier | Retracer chaque assertion jusqu’à une preuve lue avant le choix. |
| X06 | Vérification exhaustive sur modèle fini | À vérifier | Tester sûreté et atteignabilité sur tous les états d’un petit univers. |
| X07 | Contre-exemple minimal et tests métamorphiques | À vérifier | Réduire un échec en conservant le facteur qui le cause. |
| X08 | Détection de fuite et dépendance au futur | À vérifier | Changer la suite cachée, exiger la même décision sur le préfixe. |
| X09 | Comparaison indépendante entre simulateur et réalité | À vérifier | Mesurer l’erreur par horizon et type d’effet sur des épisodes réservés. |

<a id="famille-y"></a>

### Y · Autres agents, intentions et connaissances

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| Y01 | Coordonner des acteurs contrôlés par un décideur | [Appui](../../../../src/sic/context-board.ts) | Faire préparer le chemin d’un autre acteur. |
| Y02 | Reconnaissance de plans et d’intentions | Extension | Inférer quel but explique le trajet observé. |
| Y03 | Théorie de l’esprit et fausse croyance | Extension | Prédire le choix d’un autre qui ignore un déplacement. |
| Y04 | Logique épistémique dynamique | Extension | Distinguer annonce publique et information privée. |
| Y05 | Raisonnement stratégique et jeux adversariaux | Extension | Prévoir un adversaire qui choisit la pire réponse. |
| Y06 | Décision collective et communication | Extension | Coordonner deux agents aux observations différentes. |
| Y07 | Équilibre, négociation et incitations | Extension | Traiter des objectifs ni identiques ni opposés. |
| Y08 | Normes, permissions et engagements | Extension | Distinguer action possible et action autorisée. |

<a id="famille-z"></a>

### Z · Extensions selon les univers visés

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| Z01 | Analyse syntaxique et sémantique compositionnelle | Extension | Traduire une consigne en objectif exécutable. |
| Z02 | Référence, contexte et dialogue | Extension | Résoudre « le précédent » ou demander la distinction utile. |
| Z03 | Programmes sur chaînes et langages formels | Extension | Induire une grammaire puis reconnaître un mot inédit. |
| Z04 | Preuve mathématique structurée | Extension | Construire un lemme, raisonner par induction, fournir un certificat. |
| Z05 | Types dépendants et logique d’ordre supérieur | Extension | Quantifier sur des propriétés ou vérifier une construction typée. |
| Z06 | Logiques de ressources et séparation | Extension | Interdire la réutilisation d’une ressource consommée. |
| Z07 | Systèmes hybrides et dynamique continue | Extension | Calculer un franchissement entre deux observations discrètes. |
| Z08 | Calcul symbolique exact | Extension | Simplifier une expression avec ses conditions de domaine. |
| Z09 | Représentation graduelle des propriétés | Extension | Distinguer degré d’appartenance et probabilité de vérité. |
| Z10 | Apprentissage d’une stratégie par récompense différée | Extension | Répartir le crédit entre décisions éloignées avec une structure symbolique. |
| Z11 | Raisonnement par modèles et génération de mondes | Extension | Construire un petit univers qui sépare deux théories. |
| Z12 | Contraintes de sécurité et de préférence | Extension | Préserver une condition impérative malgré une récompense attractive. |

<a id="famille-aa"></a>

### AA · Mémoire de cas entre jeux

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| AA01 | Archivage d’épisodes avec provenance vérifiable | À vérifier | Retrouver l’origine de chaque observation et de chaque résumé. |
| AA02 | Exclusion du jeu cible avant tout apprentissage | À vérifier | Retirer niveaux, reprises, copies et résumés dérivés du jeu. |
| AA03 | Exclusion d’une famille entière | À vérifier | Prédire sur une mécanique réservée sans consulter ses variantes. |
| AA04 | Indexation par motifs relationnels | À vérifier | Rappeler un pont à partir d’un besoin de continuité. |
| AA05 | Rappel de sous-épisodes pertinents | À vérifier | Récupérer le seul moment qui explique une transition. |
| AA06 | Alignement injectif avec rôles libres | À vérifier | Accepter un décor supplémentaire, refuser une obligation sans acteur. |
| AA07 | Projection sélective et adaptation | À vérifier | Transférer le prérequis sans copier les coordonnées ni les commandes. |
| AA08 | Contre-analogie et mémoire des échecs | À vérifier | Rappeler le cas similaire où la règle a échoué et pourquoi. |
| AA09 | Composition de plusieurs souvenirs | À vérifier | Combiner l’idée d’un passage et celle d’un maintien à distance. |
| AA10 | Confirmation et rétention d’un nouveau cas | À vérifier | N’archiver l’effet comme établi qu’après le retour de l’environnement. |

<a id="famille-ab"></a>

### AB · Mémoire de l’utilité des méthodes

| Repère | Capacité | Indice disponible | Épreuve proposée |
|---|---|---|---|
| AB01 | Décrire le blocage indépendamment du jeu | À vérifier | Indexer « loi locale juste, effet distant faux » plutôt qu’une image. |
| AB02 | Identifier le mécanisme et sa version | À vérifier | Ne pas confondre deux versions d’un simulateur. |
| AB03 | Enregistrer le coût, les prérequis et la décision changée | À vérifier | Distinguer une méthode invoquée d’une méthode utile. |
| AB04 | Apprendre un avantage par comparaison appariée | À vérifier | Comparer avec et sans méthode à départ et budget égaux. |
| AB05 | Apprendre les interactions entre méthodes | À vérifier | Rechercher un gain conjoint invisible dans les retraits simples. |
| AB06 | Séparer fréquence et fiabilité | À vérifier | Un jeu joué mille fois ne doit pas compter pour mille familles. |
| AB07 | Estimer l’incertitude du rappel | À vérifier | S’abstenir en l’absence d’exemples indépendants comparables. |
| AB08 | Exploration et correction du biais de sélection | À vérifier | Évaluer aussi une méthode rarement retenue. |
| AB09 | Gestion des coûts du rappel | À vérifier | Éviter une recherche de précédent plus chère que le problème. |
| AB10 | Réévaluation après changement du moteur | À vérifier | Recontrôler une ancienne recommandation devenue obsolète. |

## Comment rechercher les angles morts du catalogue lui-même

Croiser chaque type de contenu (objet, relation, événement, loi, action, but, connaissance, méthode) avec les opérations observer, décrire, mémoriser, rappeler, combiner, généraliser, prédire, expérimenter, réfuter, réviser, transférer et expliquer. Pour chaque croisement pertinent, varier la visibilité, le bruit, la dynamique, le nombre d’acteurs, le budget, la réversibilité et la nouveauté. Une case ne s’applique pas forcément à tous les univers. Documenter les exclusions.

Sur chaque échec réservé, noter le premier fait, la première hypothèse ou la première décision qui aurait changé le résultat. Si aucun identifiant de ce document ne la couvre, proposer une nouvelle ligne avec un exemple positif, un contre-exemple proche et un test hors famille. Garder les échecs sans explication dans une file explicite. C’est ainsi que l’inventaire peut progresser sans promettre une exhaustivité impossible à prouver.

## Références de cadrage

Les regroupements et les épreuves ci-dessus sont propres au chantier. Les références ont servi à contrôler la diversité des questions.

- Pour la couverture générale, [Russell et Norvig](https://aima.cs.berkeley.edu/contents.html) et [Poole et Mackworth](https://artint.info/3e/html/ArtInt3e.html) distinguent notamment recherche, représentation, apprentissage, incertitude et décision.
- Pour les conclusions révisables, consulter [la logique non monotone](https://plato.stanford.edu/entries/logic-nonmonotonic/) et [le maintien des justifications par hypothèses de de Kleer](https://www.sciencedirect.com/science/article/pii/0004370286900809). Pour des explications concurrentes, voir [l’abduction](https://plato.stanford.edu/archives/fall2020/entries/abduction/).
- Pour les intervalles, voir [les relations d’Allen](https://ics.uci.edu/~alspaugh/cls/shr/allen.html). Pour la dynamique qualitative, voir [Kuipers](https://www.cs.utexas.edu/ftp/qsim/papers/Kuipers-aij-86.pdf). Pour les connaissances d’autres agents, voir [la logique épistémique dynamique](https://plato.stanford.edu/archives/spr2026/entries/dynamic-epistemic/).
- Pour l’invention de prédicats et la récursion, voir [Cropper et al.](https://arxiv.org/abs/2102.10556). Pour les programmes partiellement spécifiés, voir [Solar-Lezama](https://eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-176.pdf).
- Pour les théories de contraintes, voir [SMT-LIB](https://smt-lib.org/theories.shtml). Pour la planification, voir [Ghallab, Nau et Traverso](https://www.cs.umd.edu/~nau/planning/slides/). Pour la vérification de modèles, voir [SPIN](https://spinroot.com/spin/syllabus.html).
- Pour le coût du raisonnement, voir [Russell sur la métacognition](https://people.eecs.berkeley.edu/~russell/papers/mitecs-metareasoning.pdf). Les sources propres à l’analogie figurent dans [le protocole dédié](ANALOGIE.md).
