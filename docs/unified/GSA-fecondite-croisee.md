# HID — Matrice de fécondité croisée et recherche des analogies manquantes dans l’arbre des archétypes

Mandat permanent de Yannick à « HID to SRA-Playground ». Intégration immédiate à chaque distillation et à chaque bilan stratégique. Point de départ natif U876b. Les documents d’examen comprennent la [matrice initiale](GSA-matrice-U876.csv) et le [détail des liens et des 40 départs](GSA-fecondite-U876.json).

## 1. Le sens de la mesure

L’intelligence humaine est une source légitime et recherchée de connaissances pour HID. L’investissement à évaluer comprend les concepts, les distinctions, les algorithmes, les propriétés, les filiations, les exemples, les liaisons et les critères de choix apportés par le concepteur. Un principe entièrement enseigné qui rend service à plusieurs autres problèmes a une forte valeur pour HID. La capacité du moteur à retrouver, combiner et élargir ces apports informe les travaux à entreprendre.

Les deux premières questions de chaque bilan deviennent les suivantes.

1. **En partant de ce que nous avons enrichi, où cet investissement porte-t-il ses fruits ailleurs ?** Quels besoins antérieurement mal servis reçoivent une nouvelle hypothèse, une meilleure représentation, un raccourci sûr, une décision plus juste ou une nouvelle solution ?
2. **En partant du problème qui résiste, quels repères intellectuels devrait-il pouvoir retrouver dans le patrimoine actuel ?** Où s’interrompt le chemin qui relie les faits disponibles au savoir existant, puis ce savoir à une opération réalisable ?

Conserver aussi une question de retour. Qu’est-ce que le bénéficiaire apprend au parent ou à la spécialité d’origine ? Une limite révélée par un deuxième jeu peut éviter des erreurs dans une troisième lignée.

La première priorité est l’utilité hors source. Conserver l’origine humaine ou induite des éléments, le mode d’accès et les niveaux V0–V4 dans des champs distincts. Aucun coefficient de décote pour une relation humaine. Aucun bonus automatique à une découverte spontanée. Un lien proposé par le développeur peut être pleinement efficace. L’essai sans suggestion renseigne alors sur l’accessibilité de ce lien. Un échec de rappel oriente vers l’index ou la formulation du besoin.

## 2. Définir les unités, les sources et les frontières

**Unité intellectuelle.** Un principe possède une identité stable, une version, une fonction, des rôles, un domaine, une conséquence testable, un coût, une limite et au moins une voie de vérification. Deux jeux employant le même calcul ne créent pas automatiquement deux principes. Une même victoire peut instruire plusieurs principes. Séparer la primitive, l’archétype qui en exprime la fonction, la règle qui en permet l’emploi et l’application spécialisée.

**Source.** Conserver les jeux ou expériences qui ont motivé l’apport, les versions du parent avant et après, le premier moment où la modification était disponible et les cibles déjà examinées pendant sa conception. Si plusieurs sources ont guidé le travail, enregistrer leur ensemble. Ne pas inventer une antériorité entre LS19 et LS20 lorsqu’une relation a été développée sur les deux.

**Bénéficiaire.** Décrire un jeu, un niveau, une demande et une décision localisée. Pour N3, décrire une opération intellectuelle, son consommateur et sa conséquence. Distinguer quatre périmètres de résultat.

- Dans le jeu initial, sur un autre niveau ou après une reprise.
- Dans un autre jeu de la même famille, y compris un jeu ayant guidé le développement.
- Dans une autre famille. Marquer séparément une cible exposée, une cible tenue hors conception et une structure synthétique.
- Dans le fonctionnement intellectuel du moteur, avec mesure d’une conséquence interne et, si elle existe, de la conséquence ultérieure sur une tâche.

Un nouveau jeu de développement travaillé par le concepteur reste un bénéficiaire légitime. Le qualifier « réemploi sur cible travaillée ». Réserver « transfert hors conception » aux épreuves effectivement séparées avant le gel. Les jumeaux, rendus, budgets et répétitions d’une base restent liés à cette base.

**Unité de preuve.** Une occasion est définie par un besoin formulable à partir d’un préfixe autorisé, les conditions en vigueur et une conséquence observable. Les répétitions d’une même décision donnent sa fréquence d’usage. Les compter à part du nombre de bénéficiaires distincts. La même preuve peut documenter plusieurs vues. Lui donner un identifiant unique.

## 3. Construire une matrice orientée et ses vues complémentaires

Utiliser un registre détaillé d’observations dont on dérive les matrices. Une cellule résume plusieurs relations possibles. Le détail conserve les effets de signes opposés, les versions, les contextes et les désaccords. Les lignes désignent les sources. Les colonnes désignent les bénéficiaires. Lire la ligne de HOLE pour savoir où son enseignement est utile. Lire la colonne de THER pour savoir quels héritages elle a pu employer et où chercher ses lacunes.

| Vue | Lignes | Colonnes | Question principale |
|---|---|---|---|
| Jeu vers jeu | Source ou ensemble de sources | Autres jeux | Quels bénéficiaires effectifs, potentiels ou négatifs ? |
| Principe vers besoin | Version de l’archétype enrichi | Besoins rencontrés dans plusieurs contextes | Quel aspect du principe fait la différence ? |
| Besoin vers arbre | Première rupture de la cible | Ancêtres, voisins, descendants, compositions | Quels liens auraient dû être envisagés et où se perdent-ils ? |
| Composition | Ensemble minimal de principes requis | Demandes auparavant sans solution | Qu’apporte la réunion et que font les éléments séparés ? |
| Réflexive | Compétences issues des jeux | Perception, rappel, enquête, composition, révision, acquisition | Quel processus intellectuel est amélioré ? |
| Retour de spécialisation | Limite ou extension découverte chez le bénéficiaire | Parent et spécialités antérieures | Quels autres emplois faut-il corriger ou réessayer ? |
| Évolution | Même lien avant et après enrichissement | Versions et cohortes constantes | A-t-on étendu la portée sans oublier les anciens cas ? |

Le tableau de départ contient 40 lignes de jeux et deux lignes conjointes, 40 colonnes natives et trois colonnes internes. Le point-virgule est le séparateur du CSV. Les codes L01 à L10 renvoient aux observations du JSON. Plusieurs preuves dans une cellule sont séparées par une barre verticale. S repère la source, y compris les membres d’une composition. NR signifie seulement que cet extrait ne renseigne pas la case. Les 1 560 paires orientées entre jeux distincts décrivent la taille du tableau. Elles ne constituent ni autant d’occasions pertinentes ni un programme de 1 560 campagnes.

### Contenu minimal d’un enregistrement évolutif

| Champ | Contenu attendu |
|---|---|
| Identité | Identifiant de preuve, versions, domaine, épisode, instant, cohorte, lien vers le rejeu hors décision |
| Apport | Sources, auteur et type d’enrichissement, ancienne limite, propriété ajoutée, parent avant et après |
| Occasion | Besoin exprimé avant le choix, indices disponibles, résultat qui permettrait de trancher, horizon |
| Chemin | Faits, rôle, archétype, relation, conversion, spécialisation, opération tentée, coût de chaque étape |
| Correspondance | Variables liées, ce qui doit rester identique, ce qui peut varier, composante ou durée visée, exception possible |
| Accès | Proposé par un humain, publié dans le répertoire, retrouvé en recherche libre, déduit, appris, perdu à la sélection |
| Conséquence | Première possibilité nouvelle, décision modifiée, prévision préalable, retour, bénéfice, perte et renoncement |
| Attribution | Expérience comparative, témoins, première divergence, effets des retraits, chemin concurrent, inconnues |
| Portée | Famille, exposition, changement de contexte, origine des hypothèses, persistance et V0–V4 |
| Suite | Première rupture à expliquer, test prioritaire, résultat qui changerait le diagnostic, descendants à recontrôler |

Les noms des jeux, identifiants de famille, historiques de H, verdicts, coûts futurs et identifiants d’essai restent chez l’examinateur. Un identifiant de preuve permet de revenir au journal depuis le rapport. Il ne doit pas devenir une clé de décision de K.

## 4. Interpréter une cellule sans confondre potentiel et bénéfice

Conserver quatre descriptions indépendantes dans chaque cellule.

**Occasion.** Non examinée, absence de besoin justifiée, occasion plausible à confirmer, occasion documentée, observation impossible ou épisode non atteint. Une absence de commande ne tranche pas l’existence d’un repère analogue. Un niveau non atteint reste inconnu quant à l’usage possible de ce principe.

**Avancement de la liaison.** Analogie proposée hors moteur, repère retrouvé, liaison des rôles établie, préconditions vérifiées, conséquence produite, conséquence transmise au choix, effet mesuré. Documenter le premier passage manquant et le dernier passage certain. Un calcul direct peut sauter des étapes. Garder sa structure réelle.

**Nature de l’apport.** Coder toutes les dimensions concernées séparément.

| Apport | Indice suffisant pour le documenter |
|---|---|
| Analogie utile | Invariant explicite et au moins une conséquence testable différente d’une simple ressemblance |
| Possibilité nouvelle | Opérateur, hypothèse, distinction ou expérience absente de la référence et constructible dans le budget |
| Raisonnement enrichi | Preuve ou composition nouvelle, contradiction localisée ou option protégée |
| Prévision améliorée | Retour prédit avant observation, zone et horizon connus, erreurs et abstentions séparées |
| Décision améliorée | Choix différent avec conséquence favorable mesurée sur la même occasion |
| Économie | Résultat équivalent et baisse d’une dépense totale identifiée, surcoûts ailleurs déclarés |
| Résolution | Niveau ou jeu additionnel en exécution libre. Séparer le premier déblocage des crédits suivants |
| Nouvelle compétence | Contrat réutilisable retrouvé sur une autre demande avec conditions de validité |
| Réflexion | Meilleur contrôle, meilleure révision ou apprentissage suivant amélioré à effort comparable |
| Protection | Faux transfert empêché, avec cas adverse montrant le dommage évité lorsque c’est vérifiable |

**Verdict.** Inconnu, candidat, réemploi constaté, effet causal local, effet répété ailleurs, effet nul dans le dispositif, effet mixte, nuisance, refus approprié ou conclusion invalidée. Une action différente sans amélioration établie reste une influence. Un rejet justifié sans dommage mesuré reste une délimitation de portée. Un gain de calcul local peut accompagner un coût global supérieur. Conserver les deux. Ne jamais réduire ces dimensions à une seule couleur ou note.

## 5. Premier relevé à instruire

L’extrait est ancré sur le [bilan U876b](U876-resultats.md) et son [archive par niveau](evidence/U876b-levels.json.gz). Les liens historiques sont des points de départ à rattacher à leurs versions exactes. Leur conservation dans la version courante doit être vérifiée si elle devient une conclusion du bilan.

| Chemin | Ce que la relation apporte déjà | Question prioritaire |
|---|---|---|
| CATL → HOLE | Le classifieur de suites s’applique aux relations contenant–contenu | Quelle propriété du classifieur reste utile quand les marques deviennent des réglages ? |
| HOLE → MIND | Une expérience préparée départage des retours de quantité et de position | Isoler la valeur de la préparation et celle du classement des expériences |
| MIND → THER | Le répartiteur accepte plusieurs contributions par valeur | Tester la partie réutilisée séparément de la nouvelle lecture des chemins |
| HOLE → THER | Une action productive peut départager plusieurs lois | Quelle part relève d’un principe commun et quelle part d’un nouveau raccordement ? |
| LS19 → LS20 | Le groupe subsiste à une autre échelle | Distinguer le groupe nécessaire de la tolérance au contour sans effet ici |
| LS20 → LS19 | Réexamen des refus et rejet d’une permutation incompatible | Trouver un moyen qui accepte une variation de population |
| CATL × HOLE → réflexion | Préparer une observation pour choisir entre des méthodes | Localiser les conditions où l’enquête paie assez tôt |
| LS19 × LS20 → réflexion | Réutiliser les preuves valides et rouvrir les refus caducs | Détecter les ruptures de correspondance et les limites de confiance |

Le chemin CATL → HOLE → MIND → THER ne prouve pas à lui seul que CATL a un effet sur THER. Tester la présence de la même propriété à chaque étape. Un héritage transitif demande de neutraliser la contribution en amont tout en conservant les autres services. En cas d’impossibilité d’isoler ce maillon, garder la filiation documentée avec effet indirect indéterminé.

## 6. Recherche inverse des analogies manquantes

### 6.1 Sélectionner les occasions à fort intérêt

Commencer par la première rupture de chaque jeu inachevé, puis les jeux résolus au prix de nombreuses recherches, les demandes où un seul moyen est proposé et les réussites obtenues malgré une prévision erronée. Inclure des réussites simples comme témoins contre l’ajout de raisonnements inutiles. Ne pas limiter l’examen aux jeux perdus. Un jeu déjà maîtrisé peut acquérir une deuxième voie viable, devenir moins coûteux ou éclairer une nouvelle limite du parent.

Sur les 270 niveaux d’U876b, 171 sont crédités, 15 essayés sans crédit, un observé sans commande et 83 non atteints. La première rupture est localisée pour chacun des 16 jeux inachevés.

| Signal du journal | Premières ruptures | Première enquête |
|---|---|---|
| Aucun opérateur relié à la situation | AS66, CONN, DAME, DICO, FITE, SC25, STCK au niveau 1 et MEMO au niveau 3 | L’image publie-t-elle les objets, les rôles ou les changements à partir desquels construire une demande ? |
| Aucune différence atteignable | LS19 niveau 2, REWI niveau 1, SKBN niveau 2 | La cible est-elle bien formulée ? L’opérateur exige-t-il une condition intermédiaire encore à construire ? |
| Limite de capacité | SS06 niveau 2, SS08 niveau 4, SS09 niveau 2, SS10 niveau 4, SS18 niveau 1 | Le repère existait-il avant la coupure ? Quel travail avait déjà consommé la ressource ? |

Ces catégories proviennent du journal de l’élève. Elles ne concluent rien à elles seules sur les analogies manquantes. SS09 est le cas observé sans commande. Les 83 niveaux ultérieurs ne doivent pas être comptés comme autant de lacunes indépendantes.

### 6.2 Reconstruire le besoin avant de chercher une ressemblance

Revenir au premier état autorisé où une difficulté pouvait être reconnue. Conserver séparément la vue de K à cet instant et l’interprétation ultérieure de l’examinateur. Sur A+B, le travail de H peut suggérer après coup une question à tester. Ne pas injecter sa réponse dans l’élève libre.

1. Décrire les éléments disponibles, les différences mesurables, ce qui reste invariant, les changements et les absences d’effet. Vérifier la fenêtre temporelle. Une observation transitoire perdue peut interdire tout raccordement ultérieur.
2. Reformuler le problème à plusieurs profondeurs. Exemple pour une disparition apparente, chercher successivement quelle partie manque, quel rôle doit continuer à être assuré, si un autre porteur peut remplacer le premier, et si l’obligation subsiste après la disparition.
3. Distinguer la finalité supposée, l’obstacle, le moyen nécessaire, la preuve manquante et le risque de défaire un acquis. Si le but reste inconnu, partir d’une question dont les réponses sépareraient plusieurs buts possibles.
4. Décrire une prédiction que ferait un parent candidat et une situation proche qui la réfuterait. Une couleur commune, une silhouette proche ou le nom d’un calcul ne suffisent pas à établir un lien.
5. Si une reformulation n’apparaît qu’après examen humain, la conserver comme enrichissement explicite. Tester ensuite si GSA peut la retrouver depuis les signes de la situation et sur quel indice il s’appuie.

### 6.3 Parcourir l’arbre enrichi en recherchant un service

Commencer par les effets demandés, les conditions connues et les propriétés de validité. Examiner les relations déjà disponibles dans E et les familles M. Autoriser plusieurs parents quand les rôles le justifient, sans recopier les compétences sous plusieurs noms.

- **Remontée.** Depuis l’opération locale qui échoue, extraire le service attendu. Retirer progressivement une particularité de surface tout en conservant les invariants causaux. Passer d’une rotation à une transformation, puis au maintien ou au changement d’une propriété.
- **Déplacement latéral.** Explorer d’autres descendants du même parent et les familles qui jouent le même rôle sous une représentation différente. Une quantité, une place ou une preuve peuvent toutes être des ressources, avec des conditions de consommation différentes.
- **Redescente.** Relier les rôles au cas présent. Vérifier cardinalité, signe, repère, portée, ordre, phase, durée, conservation, possibilité de restauration et coût. Construire à la demande la conversion qui manque et comptabiliser sa dépense.
- **Recherche inverse.** Si le service manque, examiner quelles capacités peuvent en établir les prémisses. Si la liaison semble dangereuse, chercher un vérificateur ou un protecteur. Si le résultat est accessible par plusieurs voies, examiner l’option la moins risquée sous le solde courant.
- **Composition.** Relier deux contributions qui satisfont ensemble une obligation non couverte. Par exemple, identifier la transformation d’une figure et préparer le retour à un moyen d’action. Ne pas supprimer la paire au seul motif que chaque élément isolé échoue.
- **Rupture.** Si la famille présuppose une conservation démentie, suspendre cette famille dans le contexte visé. Rechercher une transformation plus générale, une observation incomplète, une disparition ou une création. Conserver au dossier ce que le rejet a permis de comprendre.

La recherche de l’examinateur peut comparer hors décision les candidats sur un domaine fini autorisé. Séparer cette dépense des possibilités réelles de K. Dans K, interrogation paresseuse des index, liaison aux variables déjà connues, développement seulement si une conséquence peut différer, partage des prémisses et détection des cycles sans progrès. Aucun produit global des 900 formes. Préserver la place de la vérification finale et du retour. Un échec par limite de calcul ne permet pas de conclure qu’aucune analogie n’existe.

### 6.4 Localiser la première rupture de la chaîne

| Dernier fait établi | Hypothèse de rupture | Test discriminant à conduire hors décision ou dans un bras assisté déclaré |
|---|---|---|
| Changement visible pour l’examinateur | Perception, segmentation ou date de lecture | Fournir uniquement le fait observable manquant à droits constants. Si ce fait était inaccessible, l’indiquer et arrêter cette comparaison |
| Faits disponibles, aucune demande | Expression du besoin | Ajouter la question abstraite sans en nommer le producteur |
| Besoin connu, aucun candidat | Index ou formulation des propriétés | Comparer requête par rôle, par effet et recherche à plat sur les mêmes contrats |
| Parent trouvé, branche utile absente | Filiation trop étroite ou propriété non héritée | Exposer seulement le lien de parenté, sans commande ni règle de décision |
| Plusieurs candidats, aucun rôle lié | Correspondance manquante | Fournir une conversion de repère contrôlable, puis inverser deux rôles |
| Candidat éliminé | Condition trop forte ou bonne exclusion | Examiner une prémisse à la fois et le cas où sa suppression serait dangereuse |
| Candidat recevable, aucun projet réalisable | Moyen auxiliaire ou ordre manquant | Développer la prémisse bloquante et comparer l’ordre inverse |
| Projet possible, jamais retenu | Priorité, certitude, coût ou concurrence | Conserver les projets et retirer uniquement la préférence ou son droit d’influence |
| Projet retenu, conséquence inattendue | Portée, délai, loi ou révision | Opposer deux prévisions signées avant le retour et vérifier ce qui était mesurable |
| Preuve correcte, aucun bénéfice | Redondance, usage trop tardif ou autre goulot | Conserver le service et modifier le moment d’accès, comparer au témoin de référence |
| Aucun service satisfaisant après examen | Lacune conceptuelle ou problème encore mal décrit | Proposer le plus petit parent ou descendant manquant, un bénéficiaire potentiel distinct et un contre-exemple |

Une aide minimale réussie établit la valeur possible de l’information ajoutée dans cette comparaison. Elle ne suffit pas pour identifier un mécanisme unique. Si deux aides sont nécessaires ensemble, conserver les quatre conditions. Ne pas imposer de nouvel archétype lorsqu’une propriété, un lien ou une meilleure représentation suffit.

## 7. De l’enquête à la réparation du patrimoine

Pour chaque lacune prioritaire, écrire une phrase testable avant programmation. Exemple de travail sur LS19. « Si le défaut vient de la conservation d’effectif implicitement exigée par la transformation, une famille de transformations modifiant le nombre de parties devrait fournir une prévision discriminante après le retour 20. » Le changement constaté n’établit pas la cause. Comparer à une occultation, une fusion et une transformation réellement non bijective. Rejeter toute réparation qui réadmet indistinctement les permutations invalides.

Choisir le plus petit enrichissement plausible parmi les actions suivantes.

1. Exposer un indice déjà mesuré mais inutilisé.
2. Ajouter au contrat d’une capacité un usage ou une limite oublié.
3. Relier un effet à un besoin, compléter une conversion de rôles ou corriger la place dans la filiation.
4. Autoriser un autre ordre, une condition de réouverture ou une composition minimale.
5. Extraire un principe plus général tout en gardant le spécialiste efficace.
6. Introduire une nouvelle capacité humaine si un service manque effectivement.

Réévaluer d’abord la source et la cible, ensuite les autres descendants concernés, puis A+B selon le protocole avant de conclure à la conservation globale. Examiner les bénéficiaires perdus et les nouvelles analogies tentantes mais nuisibles. Conserver la version précédente et les cas qui justifient le maintien d’une exception locale. Reporter la correction dans les contrats E et le registre de filiation avec son origine.

## 8. Contrôles et attribution des effets

**Réemploi explicite.** Comparer la référence antérieure, le patrimoine enrichi à liaison disponible et ce même patrimoine avec la liaison retirée. Le bras enrichi avec accès explicitement enseigné est un résultat HID à part entière. Comparer ensuite au rappel libre pour mesurer la découvrabilité. Si le rappel libre échoue mais la liaison enseignée réussit, le premier bénéfice est établi dans son périmètre et l’accès devient le chantier suivant.

**Causalité.** Au premier désaccord, vérifier le préfixe, les hypothèses, la dépense et le solde. Retirer si possible uniquement le droit d’utiliser le résultat en conservant le calcul. Séparer un changement de coût d’un changement de signification. Rejouer après divergence les parcours obtenus par chaque politique. Ne pas alimenter le moteur avec les effets du parcours concurrent.

**Composition.** Pour deux principes A et B, produire les quatre bras sans eux, A seul, B seul, les deux. Comparer S11 − S10 − S01 + S00, les occasions gagnées exclusivement par la combinaison, celles que chaque voie gagne seule, les redondances et les pertes. Une interaction positive sur des niveaux successifs peut provenir d’un seul déblocage. Garder la ligne conjointe et ne pas créditer deux fois le total.

**Portée.** Tester un contexte proche, une autre spécialité, un cas où l’analogie doit être refusée et, en C isolé, une inversion de convention. Si le changement est indétectable, distinguer le coût du pari, la prudence justifiée et l’impossibilité d’obtenir plus d’information. Enregistrer les solutions plus simples dans les contrôles. Une égalité de score ne rend pas un principe stérile si une autre capacité mesurée a progressé.

**Validation.** Figer avant confirmation les versions, sources admises, unités de comparaison, cohortes, budgets, critères de réussite et contre-épreuves. Grouper les observations liées à un même monde. Vérifier les effets favorables et défavorables, les refus, la conservation du geste et les temps sur les cas difficiles. Une campagne synthétique ne remplace pas le bilan natif.

## 9. Indicateurs du bilan stratégique

Présenter un tableau de résultats avec les dénominateurs et les cas non instruits. Les indicateurs décrivent des dimensions différentes. Aucun score agrégé ne doit masquer les pertes ou confondre une hypothèse et une réussite.

| Indicateur | Calcul sur un périmètre annoncé | Interprétation |
|---|---|---|
| Étendue de l’examen | Nombre de sources auditées, cibles examinées et occasions instruites, séparément | Une hausse peut venir d’une meilleure observation |
| Fécondité par principe | Nombre de jeux et de familles distincts hors source avec au moins un bénéfice établi, par nature de bénéfice | Distinguer une contribution localisée d’une diffusion large |
| Rendement conditionnel | Occasions bénéficiaires divisées par occasions pertinentes testées, à critères fixés avant comparaison | Publier les effets nuls, nuisibles et inconnus à côté |
| Accessibilité libre | Occasions où K retrouve le repère parmi celles où un repère pertinent existant a été établi indépendamment | Isoler les occasions où la question elle-même n’est pas produite |
| Potentiel inexploité | Cas où le lien minimal fourni rend un service absent dans la recherche ordinaire | Distinguer coût d’accès, formulation et manque de prémisse |
| Lacunes de représentation | Situations examinées sans candidat défendable après audit, sur situations où le besoin est formulé | Nommer les concepts et preuves encore manquants |
| Capacité de composition | Cas où la réunion débloque un effet hors de portée des composants seuls, à même budget | Distinguer le gain causal de la simple coactivation |
| Retour au parent | Parents enrichis ou restreints à partir d’un autre descendant, puis rééprouvés sur les anciens usages | Mesurer la préservation, les gains et les régressions |
| Protection et nuisance | Faux transferts admis, analogies sûres indûment écartées et dommages évités par contrôle | Documenter ce qui rend le renoncement juste ou excessif |
| Fécondité réflexive | Opérations intellectuelles améliorées et apprentissages suivants facilités avec observations comparables | Distinguer meilleure preuve, meilleure décision et meilleure acquisition |
| Économie nette | Dépenses ajoutées et évitées, préparation, temps total, recherches, sondes, branches, vérifications, échecs compris | Ne pas convertir une baisse d’un compteur en accélération globale |
| Effet final | Jeux et niveaux gagnés, perdus et inchangés, premiers déblocages et suites rendues possibles | Aucun cumul naïf des retraits |

Conserver les valeurs brutes quand le dénominateur est petit. Si aucune occasion recevable n’a été éprouvée, inscrire « non estimable ». Évaluer une version sur une cohorte stable et rapporter à part l’extension du périmètre. Comparer la richesse du patrimoine à deux dates sur les mêmes demandes. Publier le nombre de sources humaines, de liens enseignés ou retrouvés comme description du travail et de ses possibilités de réemploi.

## 10. Continuité avec les trois niveaux et les chantiers en cours

- **N1** conserve les résultats de spécialité, l’effet utile et les échecs. Une réussite partielle peut donner naissance à un principe fécond.
- **N2** documente la montée vers l’archétype et les usages distincts en redescente. À chaque nouvel apport humain, examiner au moins une destination plausible hors de la source ou expliquer précisément pourquoi la recherche n’en a identifié aucune. Séparer filiation proposée, retrouvée et mise à l’épreuve.
- **N3** demande quelle opération du moteur rencontre une difficulté analogue. Proposer un cas permettant de vérifier un effet sur l’acquisition, le rappel, la composition, la preuve ou la révision. Une simple évocation métaphorique demeure une piste. Le principe doit se traduire en variable disponible, alternative de calcul et conséquence observable.
- **G** reconstruit de nouvelles possibilités depuis les faits ou les manques. **M** relie les producteurs et leurs conditions de composition. **R** précise les conventions, rivales et limites de validité. **E** décrit les fiches et les liens. **HK** apporte et teste les connaissances du professeur. L’examen de fécondité décide de ce qu’il vaut la peine de généraliser, préciser ou rapprocher ensuite.

La matrice doit pouvoir accueillir les résultats négatifs de la révision des équivalences, notamment la perte de validité sur une composante après modification d’une autre dans U877. Garder ces expériences C dans une vue séparée de l’extrait natif U876. Un nouvel enrichissement qui protège une conclusion mais en efface une autre demande une analyse des deux effets.

## 11. Ordre de travail immédiat et livrables récurrents

**Dès réception.** Versionner les trois fichiers d’origine ensemble, vérifier les empreintes, rattacher par index au registre de distillation et aux mandats en cours. Garder l’extrait U876 immuable. Générer les versions ultérieures à partir des preuves propres à chaque gel. Ne pas attendre une couverture exhaustive pour poursuivre les autres distillations.

**Premier travail en parallèle.**

1. Reconstituer la chaîne CATL, HOLE, MIND, THER et les deux sens LS19, LS20. Dans chaque cas, préciser ce qui est partagé, adapté, apporté par le développeur et effectivement consommé. Confronter L01 à L10 aux rapports. Corriger toute attribution trop large dans le registre vivant.
2. Ouvrir les seize dossiers de première rupture. Commencer par un exemple de chaque origine d’arrêt et un cas de réussite où un seul raccordement était possible. Pour DICO ou REWI, vérifier d’abord l’observabilité conformément à U869. Pour LS19, contrôler la conservation de l’effectif. Pour SS09, distinguer absence de candidature et coupure avant geste.
3. Proposer une recherche de retour depuis un principe humain enrichi qui semble rester confiné à sa source. Retrouver ses occasions d’emploi éventuelles en dehors de cette source, y compris sur un jeu terminé et sur une opération intellectuelle. Un manque de données n’est pas un verdict de stérilité.
4. Mettre à l’épreuve une réparation minimale de liaison et un rapprochement nuisible. Conserver le témoin contemporain. Distinguer l’apport de la réparation du simple fait de payer le calcul plus tôt.
5. Restituer le premier cas où une spécialité bénéficiaire permet de modifier son parent au profit d’une autre spécialité, ou localiser la rupture qui empêche encore de fermer cette boucle.

**À chaque bilan de fond.** Commencer par les bénéficiaires hors source et le niveau d’effet. Montrer ensuite un problème qui reste sans repère convaincant, le meilleur analogue plausible, la raison de son échec et la réparation proposée. Donner aussi un cas où il est juste de renoncer à l’analogie. Terminer par les coûts, les pertes et la prochaine expérience discriminante. Les tableaux détaillés peuvent rester en annexe. Éviter de répéter qu’une règle fixe égale le résultat lorsque cette information n’infléchit aucune conclusion.

**Décision de priorité.** Une relation humaine déjà efficace sur plusieurs familles mérite une recherche de nouveaux bénéficiaires. Un principe riche sans occasion instruite mérite un audit ciblé. Une voie efficace uniquement sur indication mérite un travail sur son accès spontané. Un archétype souvent retrouvé mais rarement exploitable mérite une meilleure description de ses effets et conditions. Une cible sans analogie justifiée malgré plusieurs reformulations mérite une hypothèse d’extension ou de nouveau principe. Une analogie fréquemment nuisible mérite d’abord une condition de validité.

## 12. Garde-fous et limites

Respecter les plafonds et les droits de chaque protocole, dont la largeur de 32 branches lorsqu’elle s’applique. Aucune nouvelle enveloppe par archétype, aucune recherche cachée avant débit. Poursuivre en parallèle les travaux HK natifs et G, M, R, E, N1 à N3. La matrice est un instrument d’examen hors décision. Ne donner à K ni les cellules, ni les diagnostics de H, ni les futurs, ni les solutions, ni une correspondance de jeu à méthode.

A+B reste limité aux 40 départs de développement déjà admis, cinq officiels locaux et 35 créations de Yannick. Les confirmations, exclusions et le jury D restent protégés, y compris leurs identités et détails. Le 62/138 historique est un agrégat, aucune ligne de la matrice ne doit en être déduite. Aucun nouveau tirage natif ni aucune campagne réservée par ce mandat. Les essais entre parties sont limités à C isolé, sans import vers le pilote. H, U447z, spécialistes et versions gelées restent disponibles. AC reste en pause. Aucune modification du site, du défaut ou promotion automatique.

Le bilan doit permettre à Yannick de répondre à cette question pour chaque investissement humain significatif. Quel autre problème, extérieur ou intellectuel, GSA sait-il désormais mieux aborder grâce à cet apport, et que manque-t-il encore pour que les autres problèmes qui lui ressemblent puissent en bénéficier ?
