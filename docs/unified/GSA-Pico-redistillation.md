# PicoKosmos vers GSA · Redistillation du patrimoine intellectuel

**Mandat permanent de Yannick à HID to SRA-Playground · P0 à P8**  
À engager en parallèle des distillations natives, des contrôles de fécondité et de S1–S8. Le chantier vise d’abord la généralisation N2 et l’usage réflexif N3. La résolution de Pico fournit un terrain d’instruction et de vérification N1.

## P0. Question directrice, périmètre et point zéro

Qu’est-ce que le savoir d’un solveur de transport change dans la manière dont GSA résout un problème d’une autre nature, choisit un raisonnement, réserve ses moyens et se remet d’une erreur ? Pour chaque principe, produire une réponse falsifiable sur un bénéficiaire et un contre-exemple. Chercher aussi la connaissance manquante depuis les obligations que K ne sait pas satisfaire.

L’origine humaine de l’enseignement fait partie de HID. Qualifier séparément le contenu enseigné, la liaison proposée par le développeur, la liaison retrouvée depuis le besoin, la règle induite par expérience, la rétention et l’effet hors source. Un apport humain fécond reste un résultat de premier ordre.

### Témoins à conserver

- [Solveur](../../src/gsa/transport/README.md), [intégration](../../src/games/pico/verification.md), [dossiers HID](transport/README.md), [preuves de transfert](transport/transferts.md), [contrats](transport/contrats.json), [élargissement](transport/elargissement.md). Référence HT07 4c58ab4f956d02a8a93cdcd616ce78f1def8b327. Photographie documentaire à U917a 58f3e0163813f9af7a101b31284c94dda3c98b34. Conserver séparément toute version plus récente.
- Deux parcours historiques de vingt niveaux sont documentés, 7 269 gestes pour le portefeuille natif et 7 746 pour FA2. Le journal des interventions concerne FA2. Ne jamais attribuer à toutes les stratégies ce que prouve une seule trajectoire. Distinguer une décision observée, une particularité de programme, une hypothèse proposée et un principe éprouvé.
- Le journal HID rapporte 1 926 poussées dont 473 diminutions provisoires du nombre d’occupations. Dans 379 cas, la restauration du compte et celle de la place diffèrent dans le temps. Parmi 1 608 pénuries revérifiées, deux sont strictement collectives. Conserver les deux cas rares comme séparateurs, sans généraliser leur fréquence.
- Avant K actuel, les comparaisons historiques ont porté notamment sur THER (106 à 88 nœuds de contrôle), ZIPP (116 à 111 développements) et HANO (929 à 32 développements des propositions retenues). Les unités et les domaines diffèrent. Les deux éditions historiques sur 138 jeux avaient 62 jeux et 455 niveaux chacune. Aucun de ces chiffres ne mesure la filiation dans K actuel.
- [U914b](U914-resultats.md) fournit le repère natif vérifié de 34 jeux et 241 niveaux sur A+B avant les contrôles de [SKBN](U917-protocole.md). [U915](U915-resultats.md) distingue récupération improvisée et repli préparé. [U916](U916-resultats.md) éprouve l’identité et la temporalité sur des configurations construites. Archiver les résultats postérieurs comme versions séparées.

**Séparation.** A+B selon droits existants, C isolé, D et confirmations fermés. Aucun nouveau droit sur Pico, les archives masquées ou les niveaux. Utiliser les sources et preuves déjà autorisées hors décision. Aucun ajout de Pico au panel. Gels, site, pilote, H, défaut, U447z et pause AC préservés. Ne pas interrompre ni retoucher U917. Aucun import du solveur complet, de ses trajectoires, de ses configurations, de ses étiquettes de stratégie ni des annexes de l’examinateur dans K évalué. Réutiliser un calcul général identifié dans une version expérimentale distincte en déclarant sa provenance et en facturant son emploi.

## P1. Inventorier la connaissance à la granularité d’une décision

Établir deux inventaires liés. Le premier est matériel et rattache les fonctions, modules, tests, historiques, paramètres et archives à leur version. Le second regroupe les principes par sens, préconditions, conséquences et limites. Une fonction peut porter plusieurs principes. Une même règle peut traverser dix fichiers. Conserver les variantes dont les effets diffèrent et réunir les doublons prouvés.

Le tableau compagnon **GSA-Pico-matrice.csv** reprend les 32 clés des contrats historiques, douze de gestes et vingt de programmes. Chaque ligne propose une lecture N2, une lecture N3 et un séparateur. Les colonnes de verdict sont à instruire. Compléter ce socle avec les stratégies, propriétés ou ruptures découvertes dans le code, y compris les choix écartés par le professeur. Le fichier ne représente ni une limite de patrimoine ni une liste de 32 connaissances déjà assimilées.

### Procédure de filiation

1. Remonter de chaque contrat au témoin précis, au rival, à la garde et aux contrôles. Pour les gestes, retrouver les événements de decisions.json.gz depuis widening.json.gz. Pour les techniques, retrouver les modules, le point d’appel et les tests. Relier un indicateur observé à la décision qu’il a réellement pu changer.
2. Examiner le portefeuille, son ordonnancement et les services partagés. Couvrir les recherches directe et inverse, approvisionnement, groupes, macro-actions, FESS et nouveauté, jonctions, cibles intermédiaires, FA2 et événements, plongées, factorisation, détection d’impasses, vérification, mémoire et partage. Distinguer les voies de diagnostic de celles qui choisissent effectivement.
3. Chercher dans H, les facteurs partagés, l’atlas, les profils et K le consommateur qui pourrait utiliser ce résultat. Reconstituer la chronologie des versions, la chaîne d’appels exécutée et la preuve consommée. Un nom commun, une importation non exercée ou un comportement identique ne suffisent pas.
4. Attribuer une catégorie de **provenance** avec pièces. Héritage direct documenté, extraction humaine documentée, antécédent commun, convergence indépendante établie, ressemblance sans filiation établie, lacune de représentation ou indéterminé. Une ressemblance mathématique laisse ouverte la provenance.
5. Attribuer séparément le **niveau d’emploi**. Décrit, disponible, retrouvable, appelé, résultat consommé, décision modifiée, coût modifié, objectif gagné ou perdu. Annoter les cas de redondance protectrice et de nuisance. Distinguer les calculs non consultés faute de circonstance, les capacités manquantes et les budgets épuisés.
6. Si un mécanisme préexiste dans K, mesurer son utilité et les limites de sa portée avant toute réécriture. Si une compétence existe sous deux formes, rechercher le parent commun et un jumeau qui exige leur séparation. Préserver les témoins d’origine.

### Priorité des dossiers

Premier lot sur la pénurie collective, le coût résiduel, la perte provisoire et la continuation. Deuxième lot sur les frontières directe et inverse, la décomposition, la sortie et le contrôle de la jonction. Troisième lot sur nouveauté, diversification, partage des ressources, arrêt et reprise. Donner priorité à un bénéficiaire réellement bloqué, à une règle très discriminante ou à un risque de fausse analogie. La seule fréquence d’appel ne commande pas ce classement.

## P2. Extraire et enrichir les archétypes dans les cinq directions

Pour chaque leçon produire un contrat minimal sous forme de relation exécutable ou de calcul réfutable. Documenter les rôles, leurs domaines, les unités, la direction, le repère, l’intervalle, les identités partageables, les coûts, les dépendances, les exceptions, le type de conclusion autorisée et les faits qui l’invalident.

1. **Ascendante.** Retirer la géométrie et le vocabulaire de Pico seulement tant que la conclusion reste démontrable. De « deux caisses n’ont qu’un emplacement » remonter à « deux exigences simultanées et indépendantes n’ont qu’un fournisseur de capacité unitaire ».
2. **Descendante proactive.** Construire sans jeu désigné les variantes à capacité entière ou unitaire, ressources consommables ou renouvelables, simultanéité ou séquence, porteurs fixes ou échangeables, accès certain ou partiellement observé. Pour chaque spécialisation proposée, fournir une différence observable, une circonstance probable, un risque et un bénéficiaire potentiel. Ne matérialiser que les combinaisons qui changent une preuve, un choix, un coût ou un refus.
3. **Horizontale.** Transposer la restriction d’une spécialité à une sœur. Comparer le maintien personnel et le maintien par remplacement, la fermeture temporaire et l’impasse, le coût du chemin et le coût du changement de moyen.
4. **Transversale.** Chercher une opération éloignée. Par exemple, un emplacement limité devient une capacité de ligne, une position non répétable, un créneau de mesure ou une origine indépendante de preuve. Rendre explicite ce qui est conservé et ce qui ne l’est plus.
5. **Réflexive.** Reprendre la même relation sur le propre travail de GSA. Une décision doit modifier l’ordre, l’étendue, la poursuite, le partage ou la révision de ses calculs. Mesurer son impact sur une conclusion ou une demande ultérieure.

### Propriétés combinatoires exigées

Chaque parent et descendant expose l’effet fourni, les entrées liées, le sujet, l’unité, la portée, les invariants, la précision, le signe logique, les garanties, les hypothèses, les exceptions, les conditions d’expiration, les ressources consommées ou immobilisées, les possibilités de restauration, les incompatibilités, les successeurs possibles et les coûts de contrôle. Spécifier si la sortie est une borne optimiste, une preuve négative, une possibilité, une solution vérifiée ou un conseil de classement.

Depuis le besoin, retrouver des producteurs par leurs effets. Depuis la sortie, rechercher les besoins auxquels elle pourrait servir. Vérifier chaque raccord sur les rôles réels. Une estimation optimiste peut nourrir une recherche ou justifier une impossibilité sous des hypothèses précises. Elle ne peut autoriser à elle seule l’exécution d’un plan. Conserver un bras d’appel guidé, un bras sans partenaire ni méthode imposés et un bras où une fausse liaison est tentante.

Réutiliser les quatorze axes HT09 comme questions de variation, notamment composition, inversion et contrôlabilité. Consigner les axes inappliqués et leur motif. Une transformation applicable n’implique ni distinction acquise ni bénéfice sur un jeu. Ne pas multiplier mécaniquement quatorze variantes par tous les services.

## P3. N2 · Démontrer la généralisation hors du transport

### Pilote A — Insuffisance collective, réservation et accès

**Source.** Pico L2, geste 144 dans le dossier de [transferts](transport/transferts.md). Une autre poussée augmente le nombre de buts occupés mais laisse deux charges dépendantes de la même cible. Reconstituer la preuve optimiste et sa limite.

**Parent.** Définir un ensemble D de demandes, un ensemble F de fournisseurs et une relation de compatibilité qui surestime les liens réalisables. Sous obligations simultanées de coût unitaire et capacités indépendantes, si un sous-ensemble de D dépasse la capacité totale de ses voisins, l’affectation est impossible dans ce modèle. Produire le sous-ensemble témoin, les fournisseurs liés et le déficit. Utiliser un appariement ou un flot adapté dans le moteur. Réserver l’énumération exhaustive aux petites instances de contrôle.

- Si le graphe est incomplet, distinguer les liens certains et possibles. Une pénurie même sur les liens possibles est probante. Une pénurie sur les seuls liens certains appelle une observation. Une affectation abstraite réussie laisse ouverte la vérification physique.
- Pour un choix candidat, réserver sa ressource sur la bonne durée puis recalculer le résidu. Ne pas éliminer le choix si les demandes sont successives et la ressource restituable à temps. Si la même origine alimente deux offres, intégrer sa capacité commune. Si les contributions ne sont pas divisibles, vérifier la validité du calcul choisi.
- Comparer présence seule, quantités seules, accès individuels, affectation complète, réservation après choix et projection physique. Séparer coût de construction du graphe, preuve de pénurie, classement des solutions et vérification.

**Cibles d’examen.** SKBN en premier par audit passif du gel, puis THER, ZIPP et les services d’affectation disponibles sur les admissions autorisées. Examiner spécialement si le mécanisme SKBN procède de Pico, d’un parent indépendant ou d’une convergence encore indécidable. Contrôler les rôles sous changement de taille sans donner de grille ni de commande. Chercher un cas où chaque demande a une option et où l’ensemble échoue, puis son jumeau obtenu par une seule liaison. Chercher aussi un cas où le graphe reste inchangé mais où une obstruction interdit la suite.

### Pilote B — Défaire temporairement, rétablir à temps

**Source.** Pico L1, place 32 libérée au geste 5, réoccupée au 20, retour du nombre d’occupations au 336. Séparer la valeur globale, le service rendu, son identité, la date limite et le coût de restitution.

**Parent.** Une régression apparente est admissible si les engagements continus restent tenus et si les engagements interrompus disposent d’une restauration vérifiable avant l’usage. Distinguer engagement ponctuel, maintien continu, présence du même porteur, relais sans interruption et relais avec chevauchement. Un calendrier peut rendre deux services compatibles sans permettre de réutiliser immédiatement leur ressource.

**Épreuve.** Sur HANO, SS18, DIM6 ou une autre famille déjà autorisée, rechercher l’obligation encore active après le retrait. Comparer maintien absolu, relâchement systématique, plan restauré en temps utile et restauration trop tardive. Contrôler un remplacement qui conserve le compte en détruisant la fonction. Revenir ensuite sur l’exemple Pico et réexaminer les faux positifs du principe enrichi dans l’autre jeu.

### Pilote C — Raisonner depuis la fin et contrôler la jonction

Partir d’une conséquence recherchée. Déduire les antécédents compatibles, leurs moyens de réalisation et leurs coûts optimistes. Propager en avant les possibilités effectives. Une jonction exige le même état pertinent des deux côtés, y compris l’accès du contrôleur, l’orientation, les engagements, le stock et la phase. Rejouer le raccord en avant. Si l’action est irréversible ou plusieurs causes ont le même effet, conserver les antécédents concurrents.

Éprouver une rencontre sur positions identiques mais contrôle différent, une transformation de repère avec inverse valide, une perte de cardinalité qui détruit cet inverse et une jonction qui épuise la réserve de vérification. Mesurer le nombre de candidats inverses, de contacts apparents, de raccords vérifiés et de fausses jonctions. Comparer à la recherche en avant seule.

### Pilote D — Décomposer sans perdre les interactions

Définir des sous-buts par dépendances de ressources et d’effets. Localiser les interfaces, essayer les sous-projets indépendants et établir un ordre ou un entrelacement compatible. Inclure une variante où deux sous-projets réalisables isolément se condamnent dès qu’on les assemble. Vérifier la sortie du dernier acteur et la première action du suivant. Réunifier uniquement les sous-projets dont l’interface échoue. Comparer recherche monolithique, découpe naïve et assemblage contrôlé. Préciser les situations où la décomposition coûte davantage que le calcul direct.

## P4. N3 · Utiliser Pico pour organiser le propre raisonnement de GSA

L’unité d’évaluation devient une décision de calcul. Avant le choix, nommer l’incertitude, les conclusions à protéger, les méthodes admissibles, les ressources à conserver et le changement de décision attendu. Après le choix, montrer la première différence intellectuelle, les calculs réellement évités ou ajoutés et la conséquence en aval. Un commentaire qui compare une preuve à une caisse ne constitue pas une expérience réflexive.

### N3-A. Réserver les preuves et détecter une impasse intellectuelle

Traduire une destination en conclusion encore nécessaire, un porteur en origine de preuve, une position d’appui en condition de consultation et une collision en partage interdit. Établir les droits de réemploi avant de compter. Une même mesure peut confirmer plusieurs conséquences dépendantes. Elle ne vaut pas deux témoins indépendants. Une capacité de calcul réutilisable n’est pas une ressource consommée par nature.

Construire deux conclusions et deux sources dont l’une seulement peut établir la seconde. Comparer consultation gloutonne, réservation après affectation hypothétique et recherche simultanée. Ajouter des copies linguistiques d’une même source, un cas de témoignage partageable, une observation occultée et un troisième besoin. Mesurer les conclusions exactes et justifiées, les refus abusifs, les dépenses, les preuves circulaires et les doublons d’origine. L’opérateur doit demander la garantie utile, sans recevoir le nom du calcul de Pico.

### N3-B. Préserver une solution de repli pendant une enquête

Une première méthode A promet une conclusion courte. Une méthode B plus générale reste accessible sous condition. Avant A, déduire le résidu après succès, refus, silence, observation partielle et contradiction de l’ensemble des modèles. Rendre visible le coût de la réception et de la reconstruction. Réserver les ressources de B sur les branches où B est nécessaire. Ne financer qu’une fois les préfixes partagés. Imputer les simulations déjà effectuées même si la branche n’est pas retenue.

Pour chaque branche, archiver avant émission le besoin, l’état résiduel prévu, les prémisses survivantes, les ressources perdues, les restaurations, le premier calcul possible, la borne de coût et la profondeur réellement vérifiée. Après réception, contrôler si le repli reste exécutable. Distinguer reprise prévue, réparation improvisée et solution retrouvée après relecture. Si A détruit le seul témoin requis par B, vérifier une observation préalable, un autre ordre, un préfixe commun ou une abstention. Une réserve comptable ne recrée pas une prémisse détruite.

Cas d’étude sur [U914](U914-resultats.md), où une variante a perdu la capacité de vérifier la suite malgré le programme construit. Contrôler en C un jumeau où la préservation systématique empêcherait A de terminer inutilement. Le bon arbitrage dépend de la circonstance S et de la portée de la preuve.

### N3-C. Réutiliser une démonstration et faire expirer ses prémisses

Relier chaque conclusion à ses dépendances, à leur disponibilité et à leur horizon. Après une nouvelle observation, chercher la première assertion qui a perdu sa garantie. Garder les résultats indépendants, vérifier les raccords en aval et recalculer uniquement ce qui reste nécessaire. Une conclusion identique obtenue par une autre preuve doit avoir une nouvelle provenance. Si l’état visible revient à l’identique après consommation d’une ressource, interdire la reprise aveugle.

Comparer reconstruction complète, réemploi exact, réemploi sans contrôle, révision locale et révision locale avec changement d’identité. Mesurer conclusions périmées, refus maintenus à tort, redondances utiles et coût jusqu’à la nouvelle conclusion. Inclure un cas où tout recalculer est moins coûteux.

### N3-D. Choisir entre méthodes de raisonnement comme entre stratégies de recherche

Reprendre les idées d’ordonnancement du portefeuille et de FA2. Traiter comme concurrents possibles une preuve directe, une remontée depuis l’effet, une décomposition, une construction de contre-exemple ou une mesure publique. Identifier leur domaine d’autorité. Définir le progrès par une réduction des choix pertinents, une borne renforcée, une nouvelle prémisse ou une continuation garantie. Ne pas prendre le volume de calcul pour un progrès.

À chaque interruption, conserver le candidat admissible, les prémisses et le prix de reprise. Partager les exclusions dont le domaine est commun. Maintenir séparées les hypothèses de contexte. Comparer ordre fixe, rotation équitable, préférence historique, priorité au progrès mesuré, politique apprise et réexamen après stagnation. Inclure une méthode lente dont le premier résultat est tardif et décisif, une voie séduisante qui n’apporte aucune information nouvelle et deux voies qui dupliquent la même preuve. Une simulation séquentielle à coût contrôlé suffit pour étudier cette politique sans créer de parallélisme matériel.

### N3-E. Apprendre quand modifier la stratégie

En C exclusivement, former sur des historiques où les propriétés du problème sont accessibles avant le choix. Séparer la description de l’opération donnée par HID, les relations induites et la décision produite à l’usage. Vérifier en processus neuf sur une autre structure où ni le nom des opérations ni l’ordre ne désignent le bon choix. Retirer les exemples, garder le parent seul, inverser l’ordre des formations puis déplacer la convention. Réserver une série où les rôles changent silencieusement et où aucun passé observable ne permet de les départager.

Mesurer à score présent égal la qualité de la réponse suivante, le nombre de mesures, la capacité à reprendre une méthode provisoirement écartée et la perte sous inversion. Une stratégie conservée uniquement dans une partie relève du réemploi local. Une règle induite en C et réutilisée après redémarrage reste qualifiée en C. Le transfert natif fait l’objet d’une preuve distincte.

## P5. Articulation avec les chantiers en cours

| Chantier | Travail à produire dans la même fiche |
|---|---|
| H → K et N1 | Expliquer le choix source, le concurrent rejeté et le premier fait de séparation. Vérifier si les conséquences annoncées changent vraiment. |
| G | Produire des actions, preuves, transformations inverses ou contrastes que le besoin fait apparaître. Conserver un contrôle sans ordre imposé. |
| M et E | Relier les producteurs par leurs préconditions, garanties et coûts. Enregistrer les concurrents réels, le premier raccordement décisif et les abstentions. |
| R | Traiter réversibilité, indépendance, stabilité du repère et cohérence visuelle comme hypothèses à vérifier. Tester leur inversion et leur expiration. |
| S1–S3 | Reconnaître pénurie, conflit, fenêtre, équivalence de positions, nécessité de restauration ou saturation de preuve. Séparer indice, preuve et inconnue. |
| S4–S6 | Identifier les modèles dont la différence change la décision. Construire une expérience discriminante, y compris lorsque le moyen doit être préparé. |
| S7–S8 | Préserver une continuation et sa vérification, réévaluer sa faisabilité et retenir les circonstances d’utilité de la méthode. |
| Fécondité et croissance | Inscrire les deux sens du transfert et les spécialisations sans cible. Rattacher les pertes et les analogies manquantes au même parent. |

## P6. Expérimenter sans explosion combinatoire

Commencer au premier besoin réellement rencontré. Filtrer par effet, unité, horizon, identité et garantie. Calculer les bornes nécessaires avant les routes coûteuses. Regrouper les variantes qui produisent la même conséquence utile tant que leurs conditions d’expiration et leurs budgets le permettent. Réexaminer une classe quand une action distingue ses membres. Ne pas explorer toutes les stratégies de Pico pour chaque geste.

**Ressources.** Lire les plafonds du registre courant, facturer recherche, projection, comparaisons, mémoire, vérification, réception, annulation et reprise. Conserver les compteurs des tentatives rejetées. Pour les branches exclusives, réserver la pire dépense future par ressource et mesurer séparément la largeur simultanée. Ne pas réinitialiser les compteurs lors d’un changement de modèle. Un calcul interrompu n’est jamais une preuve d’impasse.

**Contrôles progressifs.**

1. État initial sans modification, puis mesure passive avec contrôle des empreintes et du surcoût. Relever les alternatives absentes avant toute correction.
2. Parent générique seul, spécialisation pertinente, spécialisation erronée, puis appel libre depuis le besoin. Comparer à l’appel guidé et au calcul direct avec les mêmes informations.
3. Retirer le droit d’utiliser la conclusion après calcul payé jusqu’au premier écart. Distinguer un effet de connaissance, un effet de réservation de budget et une perte due au seul coût de consultation.
4. Croisement N2. Activation de la circonstance × disponibilité du principe. Croisement N3. Préparation du test × garantie du repli. Pour chacun, publier les quatre bras et l’interaction 11 − 10 − 01 + 00. Séparer le premier niveau causal des crédits ouverts ensuite.
5. Retirer une prémisse structurante, inverser les priorités et introduire un voisin trompeur. Garder le contraste qui échoue. Si les mêmes décisions sont obtenues par plusieurs voies, préciser la redondance, le coût et la protection éventuelle.
6. Pour toute nouvelle intervention active, gel distinct, contrôles ciblés puis A+B à conditions communes depuis les premières images. En C, geler les sources et les familles tenues à l’écart avant le tirage. Aucun mélange de mémoire entre salles. Prévoir des vérificateurs qui n’utilisent pas la conclusion testée comme étiquette.

**Annexe hors décision.** GSA-Pico-controles.mjs confronte de petites affectations à deux calculs indépendants, distingue pénurie conjointe et attribution successive, compare identité de preuve et simple nombre de citations, et contrôle des réserves avant essai. Elle sert à vérifier les séparateurs de conception. Son succès n’attribue aucune compétence à K. Les données et les réponses restent chez l’examinateur.

## P7. Bilan de fécondité, de coût et d’apprentissage

La ligne centrale du registre suit une source, une version de principe, un archétype, une circonstance, un consommateur, une décision et son retrait. Garder l’identité des contributions conjointes. Ne pas additionner les pertes de plusieurs retraits protégeant la même décision.

| Indicateur | Mesure attendue |
|---|---|
| Capital conservé | Contrats, variantes, modules et tests retrouvés avec empreintes, puis lacunes matérielles. |
| Assimilation | Principes exécutables, retrouvés par effet, consommés et causalement utiles sur principes examinés. Afficher les inconnus. |
| Fécondité N2 | Bénéficiaires distincts hors origine, par famille, gains, pertes, gestes et calculs modifiés. Séparer transfert guidé, retrouvé et épreuve indépendante. |
| Retour vers la source | Exceptions découvertes ailleurs qui changent une preuve, une limite ou une décision en revenant à Pico ou à son analogue contrôlé. |
| Fécondité N3 | Premiers choix de calcul modifiés, justifications valides, impasses évitées, conclusions utiles après reprise et résultats de la demande suivante. |
| Repli | Engagements avec une branche certifiée avant choix, démentis couverts, replis encore exécutables, reprises abouties et coût de la précaution. |
| Croissance sémantique | Situations auparavant confondues désormais séparées, circonstances retrouvées sous transformation et substitutions dangereuses écartées. |
| Dépense | Gestes, essais, transitions, développements, pic de branches, vérifications, CPU et mémoire si mesurés. Donner les unités propres à chaque calcul. |

Un même support répété sous plusieurs rendus compte séparément dans le bilan brut et une fois dans le bilan dédupliqué selon la paire d’entrées effectivement vue. Documenter les cas sans occasion, les inapplicabilités et les dénominateurs nuls. Une perte sous changement de convention appartient au bilan de la règle. Une économie de développements ne démontre pas à elle seule une accélération globale.

### Dossier inverse obligatoire

Pour chaque première rupture native admissible, demander si un archétype de Pico pourrait rendre le service absent. Si oui, établir où la chaîne se brise entre perception, reconnaissance, formulation du besoin, compétence disponible, garantie de portée, coût, composition, sélection, réception et révision. Si aucun principe convaincant n’existe, déclarer l’absence d’analogie et conserver le cas négatif. Éviter de forcer une lecture de transport sur tout problème.

## P8. Remises et parallélisation

- **Dès réception.** Versionner les trois pièces ensemble sous docs/unified, relier le registre, les mandats de croissance, de fécondité et de circonstances. Reproduire le contrôle hors moteur. Ouvrir le point zéro des 32 clés et l’inventaire des fonctions supplémentaires. Garder une copie immuable de la matrice de départ.
- **Première remise N2.** Produire un dossier Pico → SKBN sur réservation, borne et continuation, un bénéficiaire d’une autre famille et un cas où le rapprochement serait nuisible. Pour chaque cas, donner le premier lien retrouvé, son origine, l’effet de son retrait et le premier écart. Si la filiation est indéterminée, la laisser ouverte et mesurer la convergence utile.
- **Première remise N3.** Confronter réservation de preuves et financement du repli S7 à un contrôle simple et à un cas où la précaution coûte une réponse. Exiger une preuve antérieure à l’engagement et une reprise réellement observée quand la branche est déclenchée. Distinguer la nouvelle compétence du diagnostic déjà présent dans S.
- **En continu.** Chaque distillation native recherche une analogie, un refus justifié ou une lacune dans Pico. Chaque paquet Pico cherche sa redescente, son contre-exemple et sa version réflexive. Le traitement d’un dossier ne suspend ni les autres jeux ni les expériences séparées en C. Réutiliser les exécutions et archives quand leur protocole permet la comparaison.
- **À chaque bilan.** Livrer version, empreintes, matrice enrichie, acquis établis, erreurs, cas non mesurés et prochain essai qui peut trancher. Préserver les verdicts N1, N2 et N3 séparés. Employer les conventions du [mandat N](GSA-trois-niveaux-enrichissement-intellectuel.md) si présent dans la branche et relier les dossiers par identités de principe.

**Question finale à pouvoir poser pour chaque ligne** — Si demain GSA rencontre un problème sans caisses, sans grille et sans déplacement, pourra-t-il reconnaître le même conflit, retrouver la capacité appropriée, préserver sa possibilité de se corriger et nous montrer ce que cet héritage a changé ?
