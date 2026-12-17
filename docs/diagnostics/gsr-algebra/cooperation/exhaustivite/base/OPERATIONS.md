# B2 · Dictionnaire des opérations et de leurs dépendances directes

Les noms courts sont des repères de lecture. Une dépendance est un appel dans la construction proposée, pas une preuve de nécessité. Les opérandes sont des paramètres. Par exemple, la conjonction de deux prédicats déjà construits ne dépend directement que des constructeurs logiques. Les données des deux prédicats sont à fournir par l’appelant.

| Type | Rôle |
|---|---|
| S | Syntaxe et accès aux données, supposés disponibles |
| B | Base logique compacte |
| D | Définition uniforme dans le calcul relationnel |
| E | Extensions opératoires étudiées séparément, sans prétention d’irréductibilité |
| A | Apports du domaine, du monde extérieur ou du décideur |
| M | Méthode composée. Schéma de construction à spécialiser, parfois avec obligation de preuve |

La [base logique](BASE.md) justifie la réduction des D. Les [dérivations](DERIVATIONS.md) donnent des compositions détaillées. Lire les colonnes de la [carte](CARTE.md) avec les conditions de ce dictionnaire.

| Opération | Type | Appels directs | Entrées, résultat et condition |
|---|---|---|---|
| nom | S | - | Noms, liaisons, variables fraîches et portée. Prévenir la capture. |
| fait | S | nom | Signature, domaine, affectation et tables interprétées → atome R(x…). Accès aux données. |
| egal | B | nom | Deux variables → identité des valeurs dans la sorte admise. |
| barre | B | nom | Variable et deux formules → absence de témoin commun. Les opérandes sont des paramètres. |
| non | D | barre | B sur deux copies avec un nom frais → complément relatif. |
| et | D | non barre | Nier B à variable fraîche → conjonction avec partage des colonnes. |
| ou | D | non barre | B à variable fraîche sur les compléments → disjonction. |
| si | D | barre non | B à variable fraîche sur P et non Q → implication. |
| existe | D | barre non | Nier Bₓ(P,P) → projection d’une colonne. |
| tous | D | non existe | Aucun contre-exemple → universelle. |
| unique | D | existe et tous si egal | Exiger un témoin et imposer que tout autre lui soit égal. |
| joint | D | fait et | Conjoindre des atomes sur le même environnement. Une colonne partagée fixe le même témoin. |
| filtre | D | fait et | Conserver les tuples satisfaisant une condition fournie. |
| moins | D | joint non | Conjoindre avec le complément du second prédicat au même schéma. |
| compose | D | joint existe | Projeter la colonne intermédiaire de la jointure → composition relationnelle. |
| inclut | D | tous si fait | Pour chaque tuple du premier, vérifier le second → inclusion. |
| equiv | D | inclut et | Prouver les deux inclusions sur la même signature. |
| residu | D | inclut | Pour y,z libres, tester ∀x (R(x,y) ⇒ S(x,z)) → plus grande solution de R suivi de X inclus dans S. |
| image | D | compose | Projeter les prédécesseurs de la transition jointe à l’état de départ. |
| avant | D | compose | Projeter les successeurs qui satisfont le but → préimage existentielle. |
| sur | D | avant inclut et | Exiger au moins un résultat et l’inclusion de tous les résultats dans le but. |
| commun | D | sur tous si existe | Chercher une commande valable dans tous les mondes compatibles et exiger qu’au moins un tel monde existe. |
| contre | D | existe moins | Chercher un cas P vrai, Q faux dans le domaine donné. |
| compatible | D | filtre inclut | Conserver les modèles dont les prédictions définies respectent les contraintes observées. Déclarer les lacunes de prédiction. |
| separe | D | existe joint non | Sur deux prédictions fournies, établir la non-vacuité des deux et l’absence d’issue commune. |
| injectif | D | tous si joint egal | Vérifier qu’une même image impose la même origine. Totalité et fonctionnalité sont contrôlées séparément. |
| quotient | D | joint tous si | Deux entrées dans la même classe doivent avoir des images dans la même classe cible. |
| ouvert | D | fait non et | Sur deux tables de soutien positif et négatif, rendre le couple de bits. Absence des deux = inconnu, présence des deux = conflit. |
| fixe | E | - | Support fini et transformateur monotone → plus petit point fixe par itération croissante depuis le vide. Transformer explicitement les appels récursifs en paramètre. |
| liste | E | - | Énumérer les objets d’un espace fini décrit, comme des affectations ou des sous-ensembles. Distinguer épuisement et interruption. |
| pli | E | - | Opération associative avec neutre et collection finie → agrégat. Préciser ordre ou commutativité et multiplicité. |
| terme | E | nom | Réifier, décomposer et reconstruire un arbre de syntaxe fini. L’entrée doit fournir la grammaire. |
| trace | E | - | Ajouter un événement identifié à une version et conserver ses parents. Ne pas effacer les autres versions. |
| lire | A | - | Observation ou corpus extérieur horodaté. Spécifier ce que le capteur rend observable. |
| agir | A | - | Commande et conditions autorisées → intervention et retour. Peut rester inaccessible ou irréversible. |
| mesure | A | - | Fournir le domaine de valeurs, les opérations numériques et les unités. Une table finie ne représente pas tout le continu. |
| loi | A | - | Fournir ou justifier un modèle causal ou génératif et ses hypothèses d’invariance. Les seules corrélations ne le fixent pas. |
| langue | A | - | Conventions sémantiques, contexte du locuteur et lexique considérés. Rendre visibles les lectures incertaines. |
| axiomes | A | - | Théorie spécialisée, règles admissibles et hypothèses mathématiques. Leur vérité n’est pas produite par cette dépendance. |
| controle | A | - | Politique de budget, critères de choix et droits disponibles. Distinguer intérêt, faisabilité et exécution. |
| temoins | M | liste filtre | Énumérer les tuples libres qui satisfont une formule. Fixer schéma et domaine. |
| ferme | M | fixe ou compose | Itérer X ↦ R ∪ (X suivi de R) → chemins non vides. Ajouter la diagonale pour inclure la longueur zéro. |
| atteint | M | fixe avant ou | Itérer X ↦ but ∪ avant(X) → états pouvant atteindre le but. Un chemin possible ne garantit pas le succès. |
| victoire | M | fixe sur ou existe | Itérer X ↦ but ∪ {s où une action garantit X} sous information parfaite et adversaire universel. Extraire un témoin par rang pour le plan. |
| stable | M | fixe non | Pour F monotone, complémenter le plus petit point fixe de X ↦ non F(non X) → plus grand point fixe. |
| ordre | M | filtre non existe joint | Garder les candidats sans concurrent strictement meilleur selon une relation fournie. Un optimum unique n’est pas imposé. |
| sous | M | liste ordre inclut | Énumérer les sous-ensembles admissibles et éliminer les sur-ensembles stricts. Minimal par inclusion et taille minimum diffèrent. |
| affecte | M | liste compatible unique injectif | Énumérer les graphes d’applications, garder une image par origine, contrôler injection et contraintes. |
| morphisme | M | liste inclut unique | Construire une application totale dont les images de tuples vérifient les relations ciblées, sans imposer l’injection. |
| aligne | M | affecte quotient | Conserver les affectations qui préservent les relations retenues. Un isomorphisme requiert aussi surjectivité et réflexion des relations. |
| coupe | M | sous moins ferme | Retirer des éléments et chercher une coupure minimale de la connexité demandée. |
| calcule | M | pli mesure | Combiner les grandeurs par somme, produit, min ou max dans les unités déclarées. Exiger les conditions de validité. |
| poids | M | calcule joint existe | Joindre les possibilités, multiplier les poids compatibles et sommer par groupe avant d’oublier le témoin. La projection booléenne seule perd les multiplicités. |
| bayes | M | poids compatible | Pondérer par vraisemblance et diviser par la masse de l’observation si positive. Sinon signaler une observation hors support. |
| optimise | M | ordre calcule | Classer selon une valeur calculée et garder les ex æquo. L’existence du meilleur reste à établir hors du fini. |
| borne | M | mesure axiomes | Produire et justifier des encadrements, un contrôle de précision ou une limite selon le domaine. Une suite finie d’essais n’est pas une preuve. |
| preuve | M | terme axiomes | Vérifier chaque étape d’une dérivation donnée et ses hypothèses ouvertes. Cette voie ne synthétise pas automatiquement la preuve. |
| substitue | M | terme egal | Remplacer récursivement les variables libres et renommer les variables liées qui captureraient une occurrence. |
| unifie | M | substitue joint | Décomposer deux termes libres, propager les égalités et interdire qu’une variable soit un sous-terme strict de sa valeur. |
| reduire | M | substitue compatible | Réécrire sous une garde puis vérifier les conditions préservées. Prévoir un argument de terminaison. |
| cherche | M | liste contre terme | Énumérer des expressions de grammaire et taille fixées. Rejeter celles réfutées sur les cas donnés. |
| invente | M | cherche ordre | Choisir une expression survivante selon un critère déclaré, restituer son domaine et les alternatives non départagées. |
| engendre | M | fixe liste terme | Fermer les tables finies de même arité par composition, mémoriser les expressions témoins. Comparer à une cible explicite. |
| concept | M | temoins tous si | Objets communs à des attributs puis attributs communs à ces objets → fermeture du contexte formel. |
| archive | M | trace fait | Associer assertions, dates, sources et versions sans les confondre. |
| origine | M | archive ferme | Remonter le graphe de dépendances jusqu’aux sources, en distinguant les preuves alternatives et les prémisses conjointes. |
| rappel | M | archive filtre moins | Retrouver les épisodes compatibles après exclusion des sources interdites et de leurs descendants identifiés. |
| revise | M | origine compatible moins | Retirer un support invalidé et recalculer les assertions encore justifiées depuis les bases indépendantes. |
| branche | M | archive compatible | Créer une version locale avec une hypothèse, comparer ses conséquences et isoler la portée lors du retour. |
| observe | M | lire archive | Associer une observation à l’épisode, à l’instant et au dispositif qui l’a rendue visible. |
| essai | M | agir observe | Réaliser une intervention et enregistrer le retour séparément de la prédiction. |
| cause | M | loi image | Remplacer le mécanisme visé et calculer les issues en conservant les autres mécanismes selon les hypothèses. |
| contraste | M | joint moins | Apparier sur le contexte et comparer les résultats en retirant les faits communs. |
| apprend | M | invente contraste | Produire des règles candidates et chercher des exceptions dans les exemples appariés. Garantie locale au corpus. |
| diagnostic | M | sous compatible | Chercher des ensembles minimaux de prémisses à ajouter ou à retirer pour restaurer la compatibilité demandée. |
| simule | M | liste image | Appliquer les transitions successives le long des mots d’action bornés. Une suite doit garder son contexte de départ. |
| plan | M | simule compatible ordre | Comparer les plans bornés qui satisfont le but et les contraintes intermédiaires. Une politique sur observations demande une condition d’uniformité. |
| sonde | M | separe plan | Chercher un préfixe faisable révélant une différence entre les modèles. La mesure peut manquer pour toutes les commandes. |
| transfert | M | rappel aligne compatible | Réinstancier une relation source, puis la confronter aux contraintes de la cible. Ne pas transférer implicitement le but. |
| politique | M | plan commun | Choisir une commande commune par classe d’histoires indiscernables et vérifier chaque suite de réponses possibles à horizon fixé. |
| arbitre | M | controle ordre | Sélectionner les options faisables selon les budgets et le critère explicite. Rendre les refus et égalités. |
| audit | M | archive contraste | Comparer sorties, coûts ou justifications par paires de versions, à conditions initiales documentées. |
| interprete | M | langue terme compatible | Produire les lectures autorisées par une grammaire et conserver celles compatibles avec le contexte, sans imposer un sens unique. |
